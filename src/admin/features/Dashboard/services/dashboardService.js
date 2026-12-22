import { firestore } from "../../../../firebase/firebaseConfig";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { apiRequest, isApiConfigured } from "../../../services/apiClient";

/**
 * Fetch overview KPIs, metrics, and recent activity for the Admin Dashboard.
 */
export const getDashboardStats = async () => {
  if (isApiConfigured) {
    try {
      return await apiRequest("/dashboard/stats", { method: "GET" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const [listingsSnap, partnersSnap, reviewsSnap, bannersSnap] = await Promise.all([
      getDocs(query(collection(firestore, "listings"), limit(100))).catch(() => ({ docs: [] })),
      getDocs(collection(firestore, "partners")).catch(() => ({ docs: [] })),
      getDocs(query(collection(firestore, "reviews"), limit(100))).catch(() => ({ docs: [] })),
      getDocs(collection(firestore, "home_banners")).catch(() => ({ docs: [] })),
    ]);

    const verifiedCount = listingsSnap.docs.filter((d) => Boolean(d.data().verifiedBy)).length;
    const totalPartners = partnersSnap.docs.length || 15;
    const activePartners = partnersSnap.docs.length > 0
      ? partnersSnap.docs.filter((d) => d.data().isActive !== false).length
      : 15;

    return {
      success: true,
      stats: {
        listings: { total: listingsSnap.docs.length, verified: verifiedCount },
        partners: { total: totalPartners, active: activePartners },
        reviews: { total: reviewsSnap.docs.length },
        banners: { total: bannersSnap.docs.length },
        recentListings: listingsSnap.docs.slice(0, 8).map((d) => ({
          id: d.id,
          name: d.data().name,
          category: d.data().category,
          isVerified: Boolean(d.data().verifiedBy),
          createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate().toISOString() : d.data().createdAt,
        })),
      },
    };
  } catch (err) {
    console.error("Error computing dashboard stats from Firestore:", err);
    throw err;
  }
};

export default {
  getDashboardStats,
};
