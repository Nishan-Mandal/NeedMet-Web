import React from "react";
import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";
import AnalyticsHeaderSection from "../sections/AnalyticsHeaderSection";
import AnalyticsKpiCardsSection from "../sections/AnalyticsKpiCardsSection";
import SearchPerformanceSection from "../sections/SearchPerformanceSection";
import TrafficOverviewSection from "../sections/TrafficOverviewSection";
import ListingLeaderboardSection from "../sections/ListingLeaderboardSection";
import UserVisitorActivitySection from "../sections/UserVisitorActivitySection";
import ListingWiseAnalyticsSection from "../sections/ListingWiseAnalyticsSection";
import { AlertCircle, Loader2 } from "lucide-react";

export default function AnalyticsDashboard() {
  const {
    timeRange,
    setTimeRange,
    analytics,
    loading,
    refreshing,
    error,
    refresh,
  } = useAnalyticsOverview();

  if (loading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-slate-500">
        <Loader2 size={32} className="animate-spin text-[#0f5c3e]" />
        <p className="text-sm font-medium">Aggregating telemetry datasets...</p>
      </div>
    );
  }

  return (
    <div className="space-y-7 w-full pb-8">
      {/* 1. Header with Time Range & Status */}
      <AnalyticsHeaderSection
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        refresh={refresh}
        refreshing={refreshing}
        isLiveFeed={analytics?.isLiveFeed}
      />

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3 text-sm">
          <AlertCircle size={18} className="shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Top-level Overview KPIs */}
      <AnalyticsKpiCardsSection overview={analytics?.overview} />

      {/* 3. Search Telemetry (Algolia) */}
      <SearchPerformanceSection search={analytics?.search} />

      {/* 4. Traffic & Technology Acquisition (GA4) */}
      <TrafficOverviewSection traffic={analytics?.traffic} />

      {/* 5. Listing Performance & Lead Generation Leaderboard */}
      <ListingLeaderboardSection engagement={analytics?.engagement} />

      {/* 6. User-Listing Visitor Activity & Lead Contacts Explorer */}
      <UserVisitorActivitySection />

      {/* 7. Listing-Wise Detailed Explorer */}
      <ListingWiseAnalyticsSection
        listings={analytics?.engagement?.listings || []}
        timeRange={timeRange}
      />
    </div>
  );
}
