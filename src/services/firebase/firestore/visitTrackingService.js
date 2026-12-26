import { firestore, auth } from "../../../firebase/firebaseConfig";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  arrayUnion,
  Timestamp,
} from "firebase/firestore";
import { getVisitorId } from "../../../utils/visitorIdentity";

const COLLECTION_NAME = "analytics";
const SESSION_WINDOW_MS = 30 * 60 * 1000; // 30 minutes inactivity window
const STORAGE_PREFIX = "nm_visit_";

/**
 * Normalizes Firestore Timestamps or ISO strings into native Date objects.
 */
function parseTimestamp(val) {
  if (!val) return new Date();
  if (val instanceof Timestamp) return val.toDate();
  if (typeof val.toDate === "function") return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === "number" || typeof val === "string") return new Date(val);
  return new Date();
}

/**
 * Records a listing view in Cloud Firestore with 30-minute session debouncing.
 */
export async function recordListingVisit({ listing, user = null, userData = null }) {
  if (!listing) return null;

  const listingId = String(listing.listingId || listing.id || "").trim();
  if (!listingId || listingId === "preview-listing") return null;

  const listingName = String(listing.name || "Unknown Business").trim().slice(0, 200);

  // 1. Identify visitor
  const activeUser = user || auth.currentUser;
  const userId = activeUser?.uid ? String(activeUser.uid).slice(0, 128) : null;
  const userName = (userData?.name || activeUser?.displayName || "Guest").slice(0, 100);
  const userPhone = userData?.phone || activeUser?.phoneNumber || null;
  const visitorId = getVisitorId();
  const isAuthenticated = Boolean(userId);

  // 2. Check for an active session in sessionStorage
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const cached = window.sessionStorage.getItem(STORAGE_PREFIX + listingId);
      if (cached) {
        const { viewId, expiresAt, wasAuthenticated } = JSON.parse(cached);
        const authMatches = Boolean(wasAuthenticated) === isAuthenticated;
        if (Date.now() < expiresAt && viewId && authMatches) {
          // Active session exists; refresh lastActiveAt and extend window
          const viewRef = doc(firestore, COLLECTION_NAME, viewId);
          try {
            await updateDoc(viewRef, {
              lastActiveAt: serverTimestamp(),
            });
            window.sessionStorage.setItem(
              STORAGE_PREFIX + listingId,
              JSON.stringify({
                viewId,
                wasAuthenticated: isAuthenticated,
                expiresAt: Date.now() + SESSION_WINDOW_MS,
              })
            );
            return viewId;
          } catch (updateErr) {
            console.warn("[VisitTracking] Stale session update failed, creating fresh visit:", updateErr?.code || updateErr);
            window.sessionStorage.removeItem(STORAGE_PREFIX + listingId);
          }
        }
      }
    } catch {
      // Storage parsing failure; continue to fresh log
    }
  }

  // 3. Construct Firestore document
  const viewPayload = {
    listingId,
    listingName,
    userId,
    userName,
    userPhone: userPhone ? String(userPhone).slice(0, 30) : null,
    visitorId,
    isAuthenticated,
    visitedAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
    actions: ["view"],
  };

  try {
    const colRef = collection(firestore, COLLECTION_NAME);
    const docRef = await addDoc(colRef, viewPayload);

    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.setItem(
        STORAGE_PREFIX + listingId,
        JSON.stringify({
          viewId: docRef.id,
          wasAuthenticated: isAuthenticated,
          expiresAt: Date.now() + SESSION_WINDOW_MS,
        })
      );
    }

    return docRef.id;
  } catch (err) {
    console.warn("[VisitTracking] Failed to record visit:", err);
    return null;
  }
}

/**
 * Appends an outbound interaction (phone, whatsapp, directions, website) to the active visit session.
 */
export async function recordListingAction({ listing, actionType, targetValue = "" }) {
  if (!listing || !actionType) return;

  const listingId = String(listing.listingId || listing.id || "").trim();
  if (!listingId || listingId === "preview-listing") return;

  let activeViewId = null;

  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const cached = window.sessionStorage.getItem(STORAGE_PREFIX + listingId);
      if (cached) {
        const { viewId } = JSON.parse(cached);
        activeViewId = viewId;
      }
    } catch {
      // Ignore
    }
  }

  // If no active session was cached, create one on the fly
  if (!activeViewId) {
    activeViewId = await recordListingVisit({ listing });
  }

  if (activeViewId) {
    try {
      const viewRef = doc(firestore, COLLECTION_NAME, activeViewId);
      await updateDoc(viewRef, {
        actions: arrayUnion(actionType),
        lastActiveAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn(`[VisitTracking] Failed to append action '${actionType}':`, err);
    }
  }
}

/**
 * Formats a Firestore document snapshot into a standardized Visit object.
 */
function formatVisitDoc(docSnap) {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    viewId: docSnap.id,
    listingId: data.listingId || "",
    listingName: data.listingName || "Unknown Listing",
    userId: data.userId || null,
    userName: data.userName || "Guest",
    userPhone: data.userPhone || null,
    visitorId: data.visitorId || "",
    isAuthenticated: Boolean(data.isAuthenticated),
    visitedAt: parseTimestamp(data.visitedAt),
    lastActiveAt: parseTimestamp(data.lastActiveAt),
    actions: Array.isArray(data.actions) ? data.actions : ["view"],
  };
}

/**
 * Queries recent visits with fallback in-memory sorting for missing composite indexes.
 */
export async function getRecentVisits({ limitCount = 50, filterType = "all", throwOnError = false } = {}) {
  const colRef = collection(firestore, COLLECTION_NAME);

  try {
    let q;
    if (filterType === "authenticated") {
      q = query(
        colRef,
        where("isAuthenticated", "==", true),
        orderBy("visitedAt", "desc"),
        limit(limitCount)
      );
    } else if (filterType === "guest") {
      q = query(
        colRef,
        where("isAuthenticated", "==", false),
        orderBy("visitedAt", "desc"),
        limit(limitCount)
      );
    } else {
      q = query(colRef, orderBy("visitedAt", "desc"), limit(limitCount));
    }

    const snap = await getDocs(q);
    return snap.docs.map(formatVisitDoc);
  } catch (err) {
    // If composite index is pending, fallback to unindexed query with JS sorting
    console.warn("[VisitTracking] Query index fallback triggered:", err.message);
    try {
      let fallbackQ;
      if (filterType === "authenticated") {
        fallbackQ = query(colRef, where("isAuthenticated", "==", true), limit(limitCount * 2));
      } else if (filterType === "guest") {
        fallbackQ = query(colRef, where("isAuthenticated", "==", false), limit(limitCount * 2));
      } else {
        fallbackQ = query(colRef, limit(limitCount * 2));
      }

      const snap = await getDocs(fallbackQ);
      const items = snap.docs.map(formatVisitDoc);
      items.sort((a, b) => b.visitedAt.getTime() - a.visitedAt.getTime());
      return items.slice(0, limitCount);
    } catch (innerErr) {
      const context = {
        projectId: firestore.app.options.projectId || "unknown",
        uid: auth.currentUser?.uid || "signed-out",
        collection: COLLECTION_NAME,
      };
      console.error("[VisitTracking] Query failed:", innerErr, context);
      if (throwOnError) {
        const message = innerErr?.message || String(innerErr);
        throw new Error(
          `${message} (project: ${context.projectId}, collection: ${context.collection}, uid: ${context.uid})`
        );
      }
      return [];
    }
  }
}

/**
 * Retrieves all visitor records for a specific business listing.
 */
export async function getVisitsByListing(listingId, { limitCount = 50 } = {}) {
  if (!listingId) return [];

  const colRef = collection(firestore, COLLECTION_NAME);

  try {
    const q = query(
      colRef,
      where("listingId", "==", String(listingId)),
      orderBy("visitedAt", "desc"),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map(formatVisitDoc);
  } catch (err) {
    // Fallback if composite index (listingId + visitedAt) is pending
    try {
      const fallbackQ = query(
        colRef,
        where("listingId", "==", String(listingId)),
        limit(limitCount * 2)
      );
      const snap = await getDocs(fallbackQ);
      const items = snap.docs.map(formatVisitDoc);
      items.sort((a, b) => b.visitedAt.getTime() - a.visitedAt.getTime());
      return items.slice(0, limitCount);
    } catch (innerErr) {
      console.error("[VisitTracking] getVisitsByListing failed:", innerErr);
      return [];
    }
  }
}

/**
 * Retrieves all listings visited by a specific user (by UID, phone, or visitor token).
 */
export async function getVisitsByUser(userIdOrVisitorId, { limitCount = 50 } = {}) {
  if (!userIdOrVisitorId) return [];

  const colRef = collection(firestore, COLLECTION_NAME);
  const target = String(userIdOrVisitorId).trim();

  try {
    // Try matching by userId
    let q = query(colRef, where("userId", "==", target), limit(limitCount));
    let snap = await getDocs(q);

    // If empty, try matching by phone or visitorId
    if (snap.empty) {
      q = query(colRef, where("userPhone", "==", target), limit(limitCount));
      snap = await getDocs(q);
    }
    if (snap.empty) {
      q = query(colRef, where("visitorId", "==", target), limit(limitCount));
      snap = await getDocs(q);
    }

    const items = snap.docs.map(formatVisitDoc);
    items.sort((a, b) => b.visitedAt.getTime() - a.visitedAt.getTime());
    return items;
  } catch (err) {
    console.error("[VisitTracking] getVisitsByUser failed:", err);
    return [];
  }
}

/**
 * Cursor-paginated query for Listing Leads with optional server-side filters.
 * Fetches `limitCount + 1` docs to detect `hasMore` accurately.
 * Gracefully falls back to bounded in-memory filtering/sorting if composite indexes are missing.
 */
export async function getPaginatedVisits({
  limitCount = 50,
  lastDoc = null,
  listingId = null,
  visitorType = "all",
  startDate = null,
  endDate = null,
  throwOnError = false,
} = {}) {
  const colRef = collection(firestore, COLLECTION_NAME);
  const constraints = [];

  if (listingId && listingId !== "all") {
    constraints.push(where("listingId", "==", String(listingId)));
  }
  if (visitorType === "authenticated") {
    constraints.push(where("isAuthenticated", "==", true));
  } else if (visitorType === "guest") {
    constraints.push(where("isAuthenticated", "==", false));
  }
  if (startDate instanceof Date && !Number.isNaN(startDate.getTime())) {
    constraints.push(where("visitedAt", ">=", Timestamp.fromDate(startDate)));
  }
  if (endDate instanceof Date && !Number.isNaN(endDate.getTime())) {
    constraints.push(where("visitedAt", "<=", Timestamp.fromDate(endDate)));
  }

  constraints.push(orderBy("visitedAt", "desc"));
  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }
  constraints.push(limit(limitCount + 1));

  try {
    const q = query(colRef, ...constraints);
    const snap = await getDocs(q);
    const docs = snap.docs;
    const hasMore = docs.length > limitCount;
    const pageDocs = hasMore ? docs.slice(0, limitCount) : docs;

    return {
      visits: pageDocs.map(formatVisitDoc),
      lastDoc: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
      hasMore,
    };
  } catch (err) {
    console.warn("[VisitTracking] Paginated query index fallback triggered:", err.message);
    try {
      const fallbackConstraints = [];
      if (listingId && listingId !== "all") {
        fallbackConstraints.push(where("listingId", "==", String(listingId)));
      }
      if (visitorType === "authenticated") {
        fallbackConstraints.push(where("isAuthenticated", "==", true));
      } else if (visitorType === "guest") {
        fallbackConstraints.push(where("isAuthenticated", "==", false));
      }
      fallbackConstraints.push(limit(Math.max(limitCount * 4, 200)));

      const fallbackSnap = await getDocs(query(colRef, ...fallbackConstraints));
      let items = fallbackSnap.docs.map(formatVisitDoc);

      if (startDate instanceof Date && !Number.isNaN(startDate.getTime())) {
        const minMs = startDate.getTime();
        items = items.filter((v) => v.visitedAt.getTime() >= minMs);
      }
      if (endDate instanceof Date && !Number.isNaN(endDate.getTime())) {
        const maxMs = endDate.getTime();
        items = items.filter((v) => v.visitedAt.getTime() <= maxMs);
      }

      items.sort((a, b) => b.visitedAt.getTime() - a.visitedAt.getTime());
      const pageItems = items.slice(0, limitCount);

      return {
        visits: pageItems,
        lastDoc: null,
        hasMore: false,
      };
    } catch (innerErr) {
      console.error("[VisitTracking] getPaginatedVisits fallback failed:", innerErr);
      if (throwOnError) {
        throw new Error(innerErr?.message || String(innerErr));
      }
      return { visits: [], lastDoc: null, hasMore: false };
    }
  }
}

export default {
  recordListingVisit,
  recordListingAction,
  getRecentVisits,
  getVisitsByListing,
  getVisitsByUser,
  getPaginatedVisits,
};
