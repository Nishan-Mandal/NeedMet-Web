import { firestore } from "../firebase/firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

const STORAGE_KEY = "needmet_db_partners_v2";
const VALID_CATEGORIES = ["strategic", "technology", "service"];

function getCachedPartners() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Could not read local partner cache:", e);
  }
  return [];
}

function setCachedPartners(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("Could not save local partner cache:", e);
  }
}

export function normalizeWebsiteUrl(url = "") {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/**
 * Safely parse a partner website URL for display and anchor rendering.
 * Rejects empty strings, malformed URLs, and non-HTTP(S) schemes (e.g. javascript:, data:).
 */
export function getSafeWebsiteInfo(rawUrl = "") {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;

  // Reject explicit non-http(s) URI schemes (e.g. javascript:, data:, mailto:, tel:)
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const normalized = normalizeWebsiteUrl(trimmed);
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return null;
    }
    return {
      href: parsed.href,
      label: parsed.hostname.replace(/^www\./i, ""),
    };
  } catch {
    return null;
  }
}

function normalizePartnerPayload(partnerData = {}, id) {
  const rawWebsite = String(partnerData.website || "").trim();
  const safeWebsite = rawWebsite ? getSafeWebsiteInfo(rawWebsite) : null;
  if (rawWebsite && !safeWebsite) {
    throw new Error("Please enter a valid website URL (e.g. https://example.com).");
  }
  const website = safeWebsite ? safeWebsite.href : "";

  const rawCategory = String(partnerData.category || "").toLowerCase().trim();
  const category = VALID_CATEGORIES.includes(rawCategory) ? rawCategory : "";

  return {
    id,
    name: String(partnerData.name || "").trim(),
    logo: String(partnerData.logo || "").trim(),
    website,
    category,
    description: String(partnerData.description || "").trim(),
    isActive: partnerData.isActive !== false,
    order: Number(partnerData.order) || 1,
    updatedAt: new Date().toISOString(),
  };
}

function notifyPartnersChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("needmet:partners_changed"));
  }
}

/**
 * Fetch all partners from Firestore database.
 * Uses localStorage strictly as an offline read fallback.
 */
export async function getPartners(statusFilter = "all") {
  try {
    const partnersRef = collection(firestore, "partners");
    let snap;
    try {
      const q = query(partnersRef, orderBy("order", "asc"));
      snap = await getDocs(q);
    } catch {
      snap = await getDocs(partnersRef);
    }

    const items = snap.docs
      .map((d) => ({
        id: d.id,
        ...d.data(),
      }))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

    setCachedPartners(items);

    if (statusFilter === "active") {
      return items.filter((p) => p.isActive !== false);
    }
    if (statusFilter === "inactive") {
      return items.filter((p) => p.isActive === false);
    }
    return items;
  } catch (error) {
    console.warn("Firestore partners fetch error:", error.message);
    const cached = getCachedPartners();
    if (statusFilter === "active") {
      return cached.filter((p) => p.isActive !== false);
    }
    if (statusFilter === "inactive") {
      return cached.filter((p) => p.isActive === false);
    }
    return cached;
  }
}

/**
 * Create a new partner record in Firestore.
 * Propagates errors so admin UI never reports fake success.
 */
export async function createPartner(partnerData) {
  const id = partnerData.id || `p_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const record = normalizePartnerPayload(partnerData, id);

  if (!record.name) throw new Error("Partner name is required.");
  if (!record.logo) throw new Error("Partner logo image is required.");

  const docRef = doc(firestore, "partners", id);
  await setDoc(docRef, {
    ...record,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const cached = getCachedPartners();
  setCachedPartners([...cached, record].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)));
  notifyPartnersChanged();

  return record;
}

/**
 * Update an existing partner record in Firestore.
 */
export async function updatePartner(id, partnerData) {
  const payload = normalizePartnerPayload(partnerData, id);

  if (!payload.name) throw new Error("Partner name is required.");
  if (!payload.logo) throw new Error("Partner logo image is required.");

  const docRef = doc(firestore, "partners", id);
  await updateDoc(docRef, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

  const cached = getCachedPartners();
  const updated = cached.map((p) => (p.id === id ? { ...p, ...payload } : p));
  setCachedPartners(updated);
  notifyPartnersChanged();

  return payload;
}

/**
 * Delete a partner from Firestore.
 */
export async function deletePartner(id) {
  const docRef = doc(firestore, "partners", id);
  await deleteDoc(docRef);

  const cached = getCachedPartners();
  setCachedPartners(cached.filter((p) => p.id !== id));
  notifyPartnersChanged();

  return { success: true, id };
}

/**
 * Toggle a partner's active state in Firestore.
 */
export async function togglePartnerStatus(id, currentStatus) {
  const nextStatus = !currentStatus;
  const docRef = doc(firestore, "partners", id);
  await updateDoc(docRef, {
    isActive: nextStatus,
    updatedAt: serverTimestamp(),
  });

  const cached = getCachedPartners();
  setCachedPartners(cached.map((p) => (p.id === id ? { ...p, isActive: nextStatus } : p)));
  notifyPartnersChanged();

  return { success: true, id, isActive: nextStatus };
}

/**
 * Reorder partners and persist updated order indices in Firestore.
 */
export async function reorderPartners(orderedList) {
  const updatedList = orderedList.map((partner, index) => ({
    ...partner,
    order: index + 1,
    updatedAt: new Date().toISOString(),
  }));

  await Promise.all(
    updatedList.map((p) => {
      const docRef = doc(firestore, "partners", p.id);
      return updateDoc(docRef, {
        order: p.order,
        updatedAt: serverTimestamp(),
      });
    })
  );

  setCachedPartners(updatedList);
  notifyPartnersChanged();

  return updatedList;
}
