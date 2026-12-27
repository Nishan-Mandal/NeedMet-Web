import { firestore } from "../../../../firebase/firebaseConfig";
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { apiRequest, isApiConfigured } from "../../../services/apiClient";

const toIsoDate = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === "function") {
    return value.toDate().toISOString();
  }
  if (typeof value === "object" && typeof value.seconds === "number") {
    return new Date(value.seconds * 1000).toISOString();
  }
  return value;
};

const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
};

const isItemActive = (item) => {
  if (!item || typeof item !== "object") return false;
  if (item.isActive !== undefined) return item.isActive !== false;
  if (item.active !== undefined) return item.active !== false;
  return true;
};

const fetchListingsMetrics = async () => {
  const listingsRef = collection(firestore, "listings");

  const [totalSnap, verifiedSnap, deletedSnap, deletedVerifiedCount, recentSnap] =
    await Promise.all([
      getCountFromServer(listingsRef),
      getCountFromServer(query(listingsRef, where("verifiedBy", ">", ""))),
      getCountFromServer(query(listingsRef, where("isDeleted", "==", true))),
      getCountFromServer(
        query(
          listingsRef,
          where("isDeleted", "==", true),
          where("verifiedBy", ">", "")
        )
      )
        .then((snap) => snap.data().count)
        .catch((err) => {
          if (err?.code === "failed-precondition") {
            return 0;
          }
          throw err;
        }),
      getDocs(query(listingsRef, orderBy("createdAt", "desc"), limit(16))).catch(
        (err) => {
          if (err?.code === "failed-precondition") {
            return getDocs(query(listingsRef, limit(24)));
          }
          throw err;
        }
      ),
    ]);

  const deletedCount = deletedSnap.data().count;

  const total = Math.max(0, totalSnap.data().count - deletedCount);
  const verified = Math.max(0, verifiedSnap.data().count - deletedVerifiedCount);
  const unverified = Math.max(0, total - verified);

  const recentListings = recentSnap.docs
    .map((d) => {
      const data = d.data() || {};
      return {
        id: d.id,
        name: data.name || "",
        category: data.category || "",
        phone: data.phone || "",
        isDeleted: data.isDeleted === true,
        isVerified: Boolean(data.verifiedBy),
        createdAt: toIsoDate(data.createdAt),
      };
    })
    .filter((item) => !item.isDeleted)
    .sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    })
    .slice(0, 8);

  return {
    listings: { total, verified, unverified },
    recentListings,
  };
};

const fetchPartnersMetrics = async () => {
  const partnersRef = collection(firestore, "partners");
  const [totalSnap, inactiveSnap] = await Promise.all([
    getCountFromServer(partnersRef),
    getCountFromServer(query(partnersRef, where("isActive", "==", false))),
  ]);
  const total = totalSnap.data().count;
  const active = Math.max(0, total - inactiveSnap.data().count);
  return { total, active };
};

const fetchReviewsMetrics = async () => {
  const reviewsRef = collection(firestore, "reviews");
  const [totalSnap, approvedSnap, pendingSnap] = await Promise.all([
    getCountFromServer(reviewsRef),
    getCountFromServer(query(reviewsRef, where("status", "==", "approved"))),
    getCountFromServer(query(reviewsRef, where("status", "==", "pending"))),
  ]);

  return {
    total: totalSnap.data().count,
    approved: approvedSnap.data().count,
    pending: pendingSnap.data().count,
  };
};

const fetchHomeMetrics = async () => {
  const homeRef = collection(firestore, "home");
  let snap = await getDocs(query(homeRef, where("active", "==", true), limit(1)));
  if (snap.empty) {
    snap = await getDocs(query(homeRef, limit(1)));
  }

  if (snap.empty) {
    return {
      banners: { total: 0, active: 0 },
      team: { total: 0, active: 0 },
    };
  }

  const data = snap.docs[0].data() || {};
  const banners = toArray(data.banners);
  const team = toArray(data.team);

  return {
    banners: {
      total: banners.length,
      active: banners.filter(isItemActive).length,
    },
    team: {
      total: team.length,
      active: team.filter(isItemActive).length,
    },
  };
};

/**
 * Fetch live overview KPIs, metrics, and recent listings directly from Firestore.
 */
export const getDashboardStats = async () => {
  if (isApiConfigured) {
    try {
      return await apiRequest("/dashboard/stats", { method: "GET" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  const [listingsRes, partnersRes, reviewsRes, homeRes] = await Promise.allSettled([
    fetchListingsMetrics(),
    fetchPartnersMetrics(),
    fetchReviewsMetrics(),
    fetchHomeMetrics(),
  ]);

  const warnings = [];

  let listings = { total: null, verified: null, unverified: null };
  let recentListings = [];
  if (listingsRes.status === "fulfilled") {
    listings = listingsRes.value.listings;
    recentListings = listingsRes.value.recentListings;
  } else {
    console.error("Dashboard listings fetch error:", listingsRes.reason);
    warnings.push("Could not load listings metrics.");
  }

  let partners = { total: null, active: null };
  if (partnersRes.status === "fulfilled") {
    partners = partnersRes.value;
  } else {
    console.error("Dashboard partners fetch error:", partnersRes.reason);
    warnings.push("Could not load partners metrics.");
  }

  let reviews = { total: null, approved: null, pending: null };
  if (reviewsRes.status === "fulfilled") {
    reviews = reviewsRes.value;
  } else {
    console.error("Dashboard reviews fetch error:", reviewsRes.reason);
    warnings.push("Could not load reviews metrics.");
  }

  let banners = { total: null, active: null };
  let team = { total: null, active: null };
  if (homeRes.status === "fulfilled") {
    banners = homeRes.value.banners;
    team = homeRes.value.team;
  } else {
    console.error("Dashboard home metrics fetch error:", homeRes.reason);
    warnings.push("Could not load home banners and team metrics.");
  }

  if (warnings.length === 4) {
    throw new Error("Failed to load dashboard metrics from Firestore.");
  }

  return {
    success: true,
    stats: {
      listings,
      partners,
      team,
      reviews,
      banners,
      recentListings,
      warnings,
      lastUpdated: new Date().toISOString(),
    },
  };
};

export default {
  getDashboardStats,
};
