import { apiRequest, isApiConfigured } from "../../../services/apiClient";

/**
 * Returns an empty analytics structure with zeroed metrics (no demo/mock data).
 */
function getEmptyAnalytics(timeRange = "30d") {
  return {
    timeRange,
    lastUpdated: new Date().toISOString(),
    isLiveFeed: false,
    isApiConfigured,
    overview: {
      totalViews: 0,
      viewsGrowth: null,
      totalSearches: 0,
      searchesGrowth: null,
      totalLeads: 0,
      leadsGrowth: null,
      searchCtr: 0,
      ctrGrowth: null,
      avgEngagementTime: 0,
    },
    traffic: {
      sources: [],
      devices: [],
      geography: [],
    },
    search: {
      topQueries: [],
      zeroResultQueries: [],
      dailyTrends: [],
    },
    engagement: {
      leadBreakdown: [
        { action: "Direct Phone Calls", count: 0, icon: "phone", color: "#0f5c3e" },
        { action: "WhatsApp Inquiries", count: 0, icon: "message-circle", color: "#25d366" },
        { action: "Directions to Store", count: 0, icon: "map-pin", color: "#3b82f6" },
        { action: "Official Website Visits", count: 0, icon: "globe", color: "#8b5cf6" },
      ],
      listings: [],
    },
  };
}

/**
 * Normalizes engagement payload so leaderboard, optimization candidates, and daily lead trends
 * are always derived consistently from the GA4/Algolia backend response.
 */
function enrichEngagementData(engagement = {}) {
  const listings = Array.isArray(engagement.listings) ? engagement.listings : [];

  const toLeaderboardItem = (item) => ({
    ...item,
    calls: item.calls ?? item.phoneClicks ?? 0,
    whatsapp: item.whatsapp ?? item.whatsappClicks ?? 0,
  });

  const topPerformers =
    Array.isArray(engagement.topPerformers) && engagement.topPerformers.length > 0
      ? engagement.topPerformers.map(toLeaderboardItem)
      : [...listings]
          .filter((l) => (l.views || 0) > 0 || (l.totalLeads || 0) > 0)
          .sort((a, b) => (b.totalLeads || 0) - (a.totalLeads || 0) || (b.views || 0) - (a.views || 0))
          .slice(0, 5)
          .map(toLeaderboardItem);

  const lowEngagementListings =
    Array.isArray(engagement.lowEngagementListings) && engagement.lowEngagementListings.length > 0
      ? engagement.lowEngagementListings.map(toLeaderboardItem)
      : [...listings]
          .sort((a, b) => (a.views || 0) - (b.views || 0) || (a.totalLeads || 0) - (b.totalLeads || 0))
          .slice(0, 4)
          .map(toLeaderboardItem);

  let dailyLeadTrends = Array.isArray(engagement.dailyLeadTrends) ? engagement.dailyLeadTrends : [];
  if (dailyLeadTrends.length === 0 && listings.length > 0) {
    const dayMap = new Map();
    listings.forEach((listing) => {
      (listing.dailyTrends || []).forEach((pt) => {
        const key = pt.day || pt.date;
        if (!key) return;
        const prev = dayMap.get(key) || { day: key, views: 0, leads: 0 };
        prev.views += Number(pt.views) || 0;
        prev.leads += Number(pt.leads) || 0;
        dayMap.set(key, prev);
      });
    });
    dailyLeadTrends = Array.from(dayMap.values());
  }

  return {
    ...engagement,
    listings,
    topPerformers,
    lowEngagementListings,
    dailyLeadTrends,
  };
}

/**
 * Fetches Viewer Analytics (count-based GA4 & Algolia telemetry) from the backend API.
 * Does NOT query Firestore `listing_views` (which is dedicated to Listing Leads).
 */
export async function fetchAnalyticsData(timeRange = "30d") {
  if (!isApiConfigured) {
    const empty = getEmptyAnalytics(timeRange);
    return {
      ...empty,
      engagement: enrichEngagementData(empty.engagement),
    };
  }

  const data = await apiRequest(`/admin/analytics?timeRange=${timeRange}`, {
    timeoutMs: 8000,
  });

  if (!data || !data.overview) {
    throw new Error("Invalid analytics payload received from /admin/analytics.");
  }

  return {
    ...data,
    engagement: enrichEngagementData(data.engagement),
    isLiveFeed: true,
    isApiConfigured: true,
  };
}

/**
 * Fetches and filters listing-wise count performance analytics from GA4/Algolia backend.
 */
export async function fetchListingsAnalytics({
  search = "",
  category = "All",
  sortBy = "views_desc",
  timeRange = "30d",
} = {}) {
  const analyticsData = await fetchAnalyticsData(timeRange);
  let filtered = [...(analyticsData.engagement?.listings || [])];

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        (l.address && l.address.toLowerCase().includes(q))
    );
  }

  if (category && category !== "All") {
    filtered = filtered.filter((l) => l.category.toLowerCase() === category.toLowerCase());
  }

  filtered.sort((a, b) => {
    switch (sortBy) {
      case "views_desc":
        return b.views - a.views;
      case "views_asc":
        return a.views - b.views;
      case "calls_desc":
        return b.phoneClicks - a.phoneClicks;
      case "wa_desc":
        return b.whatsappClicks - a.whatsappClicks;
      case "leads_desc":
        return b.totalLeads - a.totalLeads;
      case "conversion_desc":
        return b.conversionRate - a.conversionRate;
      default:
        return b.views - a.views;
    }
  });

  return filtered;
}

export default {
  fetchAnalyticsData,
  fetchListingsAnalytics,
};
