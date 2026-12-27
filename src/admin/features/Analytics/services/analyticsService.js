import { getAuthHeaders } from "../../../services/apiClient";

const PROJECT_ID = import.meta.env.VITE_PROJECT_ID || "";
const ANALYTICS_API_BASE =
  import.meta.env.VITE_API_URL ||
  (PROJECT_ID ? `https://us-central1-${PROJECT_ID}.cloudfunctions.net/analyticsApi` : "");
const isAnalyticsEndpointAvailable = Boolean(ANALYTICS_API_BASE);

/**
 * Returns an empty analytics structure with zeroed metrics (no demo/mock data).
 */
function getEmptyAnalytics(timeRange = "30d") {
  return {
    timeRange,
    lastUpdated: new Date().toISOString(),
    isLiveFeed: false,
    isApiConfigured: isAnalyticsEndpointAvailable,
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
 * Supports external AbortSignal cancellation (e.g. from TanStack Query) alongside a 20s timeout.
 */
export async function fetchAnalyticsData(
  timeRange = "30d",
  { forceRefresh = false, signal } = {}
) {
  if (!isAnalyticsEndpointAvailable) {
    const empty = getEmptyAnalytics(timeRange);
    return {
      ...empty,
      engagement: enrichEngagementData(empty.engagement),
    };
  }

  const headers = await getAuthHeaders();
  const base = ANALYTICS_API_BASE.replace(/\/+$/, "");
  const query = new URLSearchParams({ timeRange });
  if (forceRefresh) {
    query.set("forceRefresh", "true");
  }
  const url = `${base}/admin/analytics?${query.toString()}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  const handleExternalAbort = () => controller.abort(signal?.reason);

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", handleExternalAbort, { once: true });
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener("abort", handleExternalAbort);
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed with status ${response.status}`);
  }

  if (!data || !data.overview) {
    throw new Error("Invalid analytics payload received from analyticsApi.");
  }

  const hasDiagnostics = Boolean(data.diagnostics);
  const ga4Ok = hasDiagnostics ? Boolean(data.diagnostics.ga4?.ok) : true;
  const algoliaOk = hasDiagnostics ? Boolean(data.diagnostics.algolia?.ok) : true;

  return {
    ...data,
    engagement: enrichEngagementData(data.engagement),
    isLiveFeed: ga4Ok || algoliaOk,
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
        (l.name || "").toLowerCase().includes(q) ||
        (l.category || "").toLowerCase().includes(q) ||
        (l.address && l.address.toLowerCase().includes(q))
    );
  }

  if (category && category !== "All") {
    filtered = filtered.filter((l) => (l.category || "").toLowerCase() === category.toLowerCase());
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
