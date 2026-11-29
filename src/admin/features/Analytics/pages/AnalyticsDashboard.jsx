import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";
import AnalyticsHeaderSection from "../sections/AnalyticsHeaderSection";
import ViewerAnalyticsView from "../sections/ViewerAnalyticsView";
import ListingLeadsView from "../sections/ListingLeadsView";
import { AlertCircle, Loader2 } from "lucide-react";

export default function AnalyticsDashboard({ mode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeDashboard =
    mode ||
    (location.pathname.includes("/admin/analytics/leads") ? "leads" : "viewers");

  const handleSwitchDashboard = (nextMode) => {
    navigate(
      nextMode === "leads"
        ? "/admin/analytics/leads"
        : "/admin/analytics/viewers"
    );
  };

  const {
    timeRange,
    setTimeRange,
    analytics,
    loading,
    refreshing,
    error,
    refresh,
  } = useAnalyticsOverview();

  if (activeDashboard === "viewers" && loading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-slate-500">
        <Loader2 size={32} className="animate-spin text-[#0f5c3e]" />
        <p className="text-sm font-medium">Aggregating telemetry datasets...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-8">
      {/* 1. Header with Dashboard Switcher, Time Range & Status */}
      <AnalyticsHeaderSection
        activeDashboard={activeDashboard}
        onSwitchDashboard={handleSwitchDashboard}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        refresh={refresh}
        refreshing={refreshing}
        isLiveFeed={analytics?.isLiveFeed}
      />

      {error && activeDashboard === "viewers" && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3 text-sm">
          <AlertCircle size={18} className="shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Active Dashboard View */}
      {activeDashboard === "leads" ? (
        <ListingLeadsView timeRange={timeRange} />
      ) : (
        <ViewerAnalyticsView analytics={analytics} timeRange={timeRange} />
      )}
    </div>
  );
}
