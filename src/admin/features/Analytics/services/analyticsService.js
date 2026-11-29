import { apiRequest, isApiConfigured } from "../../../services/apiClient";

const BASELINE_LISTINGS_RAW = [
  {
    id: "l-saha-elec",
    name: "Saha Electronics & Repair",
    category: "Electronics",
    address: "Khanjanchak Market, Haldia",
    isVerified: true,
    isClaimed: true,
    baseViews: 1480,
    baseCalls: 142,
    baseWa: 68,
    baseDir: 42,
    baseWeb: 18,
    baseShares: 24,
  },
  {
    id: "l-green-nursery",
    name: "Green Garden Nursery & Landscaping",
    category: "Home & Garden",
    address: "City Centre, Haldia Township",
    isVerified: true,
    isClaimed: false,
    baseViews: 1240,
    baseCalls: 98,
    baseWa: 52,
    baseDir: 35,
    baseWeb: 12,
    baseShares: 19,
  },
  {
    id: "l-apex-clinic",
    name: "Apex Multi-Specialty Clinic",
    category: "Healthcare",
    address: "Durgachak Main Road, Haldia",
    isVerified: true,
    isClaimed: true,
    baseViews: 1090,
    baseCalls: 130,
    baseWa: 44,
    baseDir: 65,
    baseWeb: 28,
    baseShares: 31,
  },
  {
    id: "l-roy-plumbing",
    name: "Roy Quick Plumbing Services",
    category: "Home Services",
    address: "Basudevpur, Haldia",
    isVerified: true,
    isClaimed: false,
    baseViews: 920,
    baseCalls: 110,
    baseWa: 35,
    baseDir: 18,
    baseWeb: 6,
    baseShares: 14,
  },
  {
    id: "l-royal-kitchen",
    name: "The Royal Kitchen Restaurant",
    category: "Restaurants",
    address: "Ranichak Bus Stand, Haldia",
    isVerified: true,
    isClaimed: true,
    baseViews: 880,
    baseCalls: 75,
    baseWa: 48,
    baseDir: 82,
    baseWeb: 22,
    baseShares: 45,
  },
  {
    id: "l-style-salon",
    name: "Urban Style Men's Salon & Spa",
    category: "Salons",
    address: "City Centre Phase 2, Haldia",
    isVerified: false,
    isClaimed: false,
    baseViews: 710,
    baseCalls: 54,
    baseWa: 38,
    baseDir: 29,
    baseWeb: 9,
    baseShares: 12,
  },
  {
    id: "l-auto-works",
    name: "Haldia Precision Auto Works",
    category: "Automotive",
    address: "Sutahata Bypass, Haldia",
    isVerified: true,
    isClaimed: true,
    baseViews: 650,
    baseCalls: 62,
    baseWa: 25,
    baseDir: 44,
    baseWeb: 14,
    baseShares: 16,
  },
  {
    id: "l-smart-tech",
    name: "SmartTech Laptop & Mobile Care",
    category: "Electronics",
    address: "Debhog Super Market, Haldia",
    isVerified: true,
    isClaimed: false,
    baseViews: 590,
    baseCalls: 48,
    baseWa: 32,
    baseDir: 21,
    baseWeb: 15,
    baseShares: 8,
  },
  {
    id: "l-bliss-bakery",
    name: "Sweet Bliss Artisan Bakery",
    category: "Restaurants",
    address: "Chiranjibpur Crossing, Haldia",
    isVerified: true,
    isClaimed: false,
    baseViews: 430,
    baseCalls: 28,
    baseWa: 22,
    baseDir: 31,
    baseWeb: 5,
    baseShares: 22,
  },
  {
    id: "l-krishna-handloom",
    name: "Krishna Handloom Stores",
    category: "Retail",
    address: "Manjushree Market, Haldia",
    isVerified: false,
    isClaimed: false,
    baseViews: 142,
    baseCalls: 8,
    baseWa: 4,
    baseDir: 6,
    baseWeb: 0,
    baseShares: 2,
  },
  {
    id: "l-fast-track",
    name: "Fast Track Driving Academy",
    category: "Education",
    address: "Bhabanipur Road, Haldia",
    isVerified: false,
    isClaimed: false,
    baseViews: 95,
    baseCalls: 6,
    baseWa: 3,
    baseDir: 4,
    baseWeb: 0,
    baseShares: 1,
  },
  {
    id: "l-classic-tailoring",
    name: "Classic Tailoring Boutique",
    category: "Apparel",
    address: "Khanjanchak Old Colony, Haldia",
    isVerified: false,
    isClaimed: false,
    baseViews: 64,
    baseCalls: 2,
    baseWa: 1,
    baseDir: 2,
    baseWeb: 0,
    baseShares: 0,
  },
];

/**
 * Builds scaled listing-wise analytics objects for any given time range
 */
export function getBaselineListings(timeRange = "30d") {
  const multiplier = timeRange === "7d" ? 0.3 : timeRange === "90d" ? 2.6 : 1.0;

  return BASELINE_LISTINGS_RAW.map((item) => {
    const views = Math.max(1, Math.round(item.baseViews * multiplier));
    const phoneClicks = Math.round(item.baseCalls * multiplier);
    const whatsappClicks = Math.round(item.baseWa * multiplier);
    const directionsClicks = Math.round(item.baseDir * multiplier);
    const websiteClicks = Math.round(item.baseWeb * multiplier);
    const shares = Math.round(item.baseShares * multiplier);
    const totalLeads = phoneClicks + whatsappClicks + directionsClicks + websiteClicks;
    const conversionRate = views > 0 ? Number((totalLeads / views).toFixed(3)) : 0;

    return {
      id: item.id,
      name: item.name,
      category: item.category,
      address: item.address,
      isVerified: item.isVerified,
      isClaimed: item.isClaimed,
      views,
      phoneClicks,
      whatsappClicks,
      directionsClicks,
      websiteClicks,
      shares,
      totalLeads,
      conversionRate,
      trafficSources: [
        { name: "Direct", percentage: 44 },
        { name: "Organic Search", percentage: 34 },
        { name: "Social Channels", percentage: 14 },
        { name: "Referrals", percentage: 8 },
      ],
      dailyTrends: [
        { day: "Mon", views: Math.round(views * 0.12), leads: Math.round(totalLeads * 0.13) },
        { day: "Tue", views: Math.round(views * 0.14), leads: Math.round(totalLeads * 0.15) },
        { day: "Wed", views: Math.round(views * 0.13), leads: Math.round(totalLeads * 0.12) },
        { day: "Thu", views: Math.round(views * 0.15), leads: Math.round(totalLeads * 0.14) },
        { day: "Fri", views: Math.round(views * 0.18), leads: Math.round(totalLeads * 0.19) },
        { day: "Sat", views: Math.round(views * 0.16), leads: Math.round(totalLeads * 0.17) },
        { day: "Sun", views: Math.round(views * 0.12), leads: Math.round(totalLeads * 0.10) },
      ],
    };
  });
}

/**
 * High-fidelity fallback / baseline telemetry dataset for development & offline environments
 */
function getBaselineAnalytics(timeRange = "30d") {
  const multiplier = timeRange === "7d" ? 0.3 : timeRange === "90d" ? 2.6 : 1.0;
  const listings = getBaselineListings(timeRange);

  return {
    timeRange,
    lastUpdated: new Date().toISOString(),
    isLiveFeed: false,
    overview: {
      totalViews: Math.round(18420 * multiplier),
      viewsGrowth: 14.8,
      totalSearches: Math.round(9280 * multiplier),
      searchesGrowth: 22.4,
      totalLeads: Math.round(2140 * multiplier),
      leadsGrowth: 18.2,
      searchCtr: 0.314,
      ctrGrowth: 3.2,
      avgEngagementTime: 146,
    },
    traffic: {
      sources: [
        { name: "Direct Navigation", count: Math.round(7850 * multiplier), percentage: 42.6, color: "#0f5c3e" },
        { name: "Organic Search (Google)", count: Math.round(5920 * multiplier), percentage: 32.1, color: "#1a8a5a" },
        { name: "Social Media (FB / IG)", count: Math.round(3140 * multiplier), percentage: 17.0, color: "#3b82f6" },
        { name: "Referral & Backlinks", count: Math.round(1510 * multiplier), percentage: 8.3, color: "#f59e0b" },
      ],
      devices: [
        { type: "Mobile Smartphone", percentage: 76.4, count: Math.round(14070 * multiplier) },
        { type: "Desktop PC", percentage: 21.2, count: Math.round(3905 * multiplier) },
        { type: "Tablet Devices", percentage: 2.4, count: Math.round(445 * multiplier) },
      ],
      geography: [
        { city: "Haldia", state: "West Bengal", count: Math.round(10240 * multiplier), percentage: 55.6 },
        { city: "Kolkata", state: "West Bengal", count: Math.round(3410 * multiplier), percentage: 18.5 },
        { city: "Durgachak", state: "West Bengal", count: Math.round(2310 * multiplier), percentage: 12.5 },
        { city: "Tamluk", state: "West Bengal", count: Math.round(1420 * multiplier), percentage: 7.7 },
        { city: "Other Regions", state: "India", count: Math.round(1040 * multiplier), percentage: 5.7 },
      ],
    },
    search: {
      topQueries: [
        { query: "electrician", searches: Math.round(684 * multiplier), clicks: Math.round(238 * multiplier), ctr: 0.348 },
        { query: "auto repair garage", searches: Math.round(542 * multiplier), clicks: Math.round(184 * multiplier), ctr: 0.339 },
        { query: "salon near me", searches: Math.round(491 * multiplier), clicks: Math.round(162 * multiplier), ctr: 0.329 },
        { query: "plumber", searches: Math.round(412 * multiplier), clicks: Math.round(135 * multiplier), ctr: 0.327 },
        { query: "restaurant", searches: Math.round(380 * multiplier), clicks: Math.round(112 * multiplier), ctr: 0.294 },
        { query: "dry cleaner", searches: Math.round(320 * multiplier), clicks: Math.round(92 * multiplier), ctr: 0.287 },
      ],
      zeroResultQueries: [
        { query: "cctv technician", searches: Math.round(48 * multiplier), category: "Security" },
        { query: "pet hostel", searches: Math.round(36 * multiplier), category: "Pets" },
        { query: "swimming instructor", searches: Math.round(27 * multiplier), category: "Sports" },
        { query: "24h pharmacy durgachak", searches: Math.round(19 * multiplier), category: "Healthcare" },
      ],
      dailyTrends: [
        { date: "Day 1", searches: Math.round(280 * multiplier), clicks: Math.round(85 * multiplier) },
        { date: "Day 2", searches: Math.round(320 * multiplier), clicks: Math.round(102 * multiplier) },
        { date: "Day 3", searches: Math.round(290 * multiplier), clicks: Math.round(88 * multiplier) },
        { date: "Day 4", searches: Math.round(350 * multiplier), clicks: Math.round(114 * multiplier) },
        { date: "Day 5", searches: Math.round(410 * multiplier), clicks: Math.round(132 * multiplier) },
        { date: "Day 6", searches: Math.round(460 * multiplier), clicks: Math.round(155 * multiplier) },
        { date: "Day 7", searches: Math.round(430 * multiplier), clicks: Math.round(141 * multiplier) },
      ],
    },
    engagement: {
      leadBreakdown: [
        { action: "Direct Phone Calls", count: Math.round(1180 * multiplier), icon: "phone", color: "#0f5c3e" },
        { action: "WhatsApp Inquiries", count: Math.round(620 * multiplier), icon: "message-circle", color: "#25d366" },
        { action: "Directions to Store", count: Math.round(240 * multiplier), icon: "map-pin", color: "#3b82f6" },
        { action: "Official Website Visits", count: Math.round(100 * multiplier), icon: "globe", color: "#8b5cf6" },
      ],
      listings,
    },
  };
}

/**
 * Normalizes engagement payload so leaderboard, optimization candidates, and daily lead trends
 * are always available whether served from the live backend API or baseline telemetry.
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
 * Fetches analytics telemetry from backend API on-demand (No periodic writes)
 */
export async function fetchAnalyticsData(timeRange = "30d") {
  if (isApiConfigured) {
    try {
      const data = await apiRequest(`/admin/analytics?timeRange=${timeRange}`);
      if (data && data.overview) {
        return {
          ...data,
          engagement: enrichEngagementData(data.engagement),
          isLiveFeed: true,
        };
      }
    } catch {
      // Backend not running; fallback to baseline
    }
  }

  const baseline = getBaselineAnalytics(timeRange);
  return {
    ...baseline,
    engagement: enrichEngagementData(baseline.engagement),
  };
}

/**
 * Fetches and filters listing-wise performance analytics
 */
export async function fetchListingsAnalytics({
  search = "",
  category = "All",
  sortBy = "views_desc",
  timeRange = "30d",
} = {}) {
  const all = getBaselineListings(timeRange);

  let filtered = all;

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
  getBaselineListings,
};
