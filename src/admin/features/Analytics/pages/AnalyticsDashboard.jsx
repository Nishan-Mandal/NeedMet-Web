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
  } = useAnalyticsOverview({ enabled: activeDashboard === "viewers" });

  if (activeDashboard === "viewers" && loading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3 text-slate-500">
        <Loader2 size={32} className="animate-spin text-[#0f5c3e]" />
        <p className="text-sm font-medium">Loading GA4 & Algolia analytics...</p>
      </div>
    );
  }

  if (activeDashboard === "viewers" && error && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 p-6">
        <div className="max-w-lg w-full p-5 rounded-2xl bg-red-50 border border-red-200 text-red-900 space-y-3">
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <AlertCircle size={18} className="shrink-0 text-red-600" />
            <span>Failed to load analytics data</span>
          </div>
          <p className="text-xs font-mono bg-white/80 p-3 rounded-xl border border-red-200/80 text-red-800 break-words m-0">
            {error}
          </p>
          <button
            type="button"
            onClick={() => refresh()}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            Retry
          </button>
        </div>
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

      {!error && activeDashboard === "viewers" && analytics && !analytics.isApiConfigured && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex items-center gap-3 text-xs sm:text-sm">
          <AlertCircle size={18} className="shrink-0 text-blue-600" />
          <span>
            GA4 (<code className="font-mono">VITE_MEASUREMENT_ID</code>) and Algolia event tracking are active, but{" "}
            <code className="font-mono">VITE_PROJECT_ID</code> is missing so the <code className="font-mono">analyticsApi</code> Cloud Function URL could not be resolved.
          </span>
        </div>
      )}

      {!error && activeDashboard === "viewers" && (() => {
        const ga4Errors = analytics?.diagnostics?.ga4?.errors || [];
        const algoliaErrors = analytics?.diagnostics?.algolia?.errors || [];
        const allErrors = [...ga4Errors, ...algoliaErrors];
        if (allErrors.length === 0) return null;
        return (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle size={16} className="shrink-0 text-amber-600" />
              <span>Analytics source diagnostics ({allErrors.length} issue{allErrors.length > 1 ? "s" : ""})</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] m-0">
              {allErrors.map((msg, idx) => (
                <li key={idx} className="break-words">{msg}</li>
              ))}
            </ul>
          </div>
        );
      })()}

      {/* 2. Active Dashboard View */}
      {activeDashboard === "leads" ? (
        <ListingLeadsView timeRange={timeRange} />
      ) : (
        <ViewerAnalyticsView analytics={analytics} timeRange={timeRange} />
      )}
    </div>
  );
}
