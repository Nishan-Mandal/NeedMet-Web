import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import ActionHeader from "../../../Components/ActionHeader";
import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";
import ViewerAnalyticsView from "../sections/ViewerAnalyticsView";
import ListingLeadsView from "../sections/ListingLeadsView";
import { AlertCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

export default function AnalyticsDashboard({ mode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDiagnostics, setShowDiagnostics] = useState(false);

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
    analytics,
    loading,
    refreshing,
    error,
    refresh,
  } = useAnalyticsOverview({ enabled: activeDashboard === "viewers" });

  const isLeads = activeDashboard === "leads";
  const isHealthy = isLeads || analytics?.isLiveFeed;

  const handleRefresh = () => {
    if (isLeads) {
      queryClient.invalidateQueries({ queryKey: ["adminListingLeads"] });
    } else {
      refresh();
    }
  };

  if (activeDashboard === "viewers" && loading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[260px] sm:min-h-[400px] gap-3 text-slate-500">
        <Loader2 size={30} className="animate-spin text-[#0f5c3e]" />
        <p className="text-sm font-medium">Loading GA4 & Algolia analytics...</p>
      </div>
    );
  }

  if (activeDashboard === "viewers" && error && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[260px] sm:min-h-[400px] gap-4 p-2 sm:p-6">
        <div className="max-w-lg w-full p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-red-50 border border-red-200 text-red-900 space-y-3">
          <div className="flex items-center gap-2.5 font-bold text-sm">
            <AlertCircle size={18} className="shrink-0 text-red-600" />
            <span>Failed to load analytics data</span>
          </div>
          <p className="text-xs font-mono bg-white/80 p-2.5 sm:p-3 rounded-lg sm:rounded-xl border border-red-200/80 text-red-800 break-words m-0">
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
    <div className="space-y-4 sm:space-y-6 w-full pb-6 sm:pb-8">
      {/* 1. Centralized Admin ActionHeader (no duplicate title/subtitle) */}
      <ActionHeader
        filters={[
          { value: "viewers", label: "Viewer Analytics" },
          { value: "leads", label: "Listing Leads" },
        ]}
        activeFilter={activeDashboard}
        onFilterChange={handleSwitchDashboard}
        onRefresh={isLeads ? undefined : handleRefresh}
        refreshing={refreshing}
      >
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
            isHealthy
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80"
              : "bg-amber-50 text-amber-800 border border-amber-200/80"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isHealthy ? "bg-emerald-600" : "bg-amber-500"
            }`}
            aria-hidden="true"
          />
          <span>
            {isLeads ? "Live" : analytics?.isLiveFeed ? "Connected" : "Setup needed"}
            <span className="hidden sm:inline">
              {isLeads
                ? " · Visitor leads"
                : analytics?.isLiveFeed
                ? " · Traffic & Search"
                : " · Source access required"}
            </span>
          </span>
        </span>
      </ActionHeader>

      {error && activeDashboard === "viewers" && (
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm">
          <AlertCircle size={16} className="shrink-0 text-amber-600 sm:w-[18px] sm:h-[18px]" />
          <span className="break-words min-w-0">{error}</span>
        </div>
      )}

      {!error && activeDashboard === "viewers" && analytics && !analytics.isApiConfigured && (
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex items-start sm:items-center gap-2.5 sm:gap-3 text-xs sm:text-sm">
          <AlertCircle size={16} className="shrink-0 text-blue-600 mt-0.5 sm:mt-0 sm:w-[18px] sm:h-[18px]" />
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
          <div className="rounded-xl sm:rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 text-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDiagnostics((prev) => !prev)}
              aria-expanded={showDiagnostics}
              className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-3 text-left hover:bg-amber-100/50 transition cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle size={15} className="shrink-0 text-amber-700" />
                <span className="font-semibold text-xs sm:text-[13px] truncate">
                  Some live traffic reports are unavailable ({allErrors.length} configuration{" "}
                  {allErrors.length === 1 ? "issue" : "issues"})
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 whitespace-nowrap shrink-0">
                <span>{showDiagnostics ? "Hide details" : "Show details"}</span>
                {showDiagnostics ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </span>
            </button>

            {showDiagnostics && (
              <div className="px-3.5 sm:px-4 pb-3 pt-1 border-t border-amber-200/70 space-y-1.5">
                <p className="text-[11px] text-amber-900/90 m-0">
                  Grant the analytics service account access to your GA4 property and configure the Algolia analytics key in Cloud Functions to populate live charts.
                </p>
                <ul className="list-disc pl-4 sm:pl-5 space-y-1 font-mono text-[11px] text-amber-950 m-0">
                  {allErrors.map((msg, idx) => (
                    <li key={idx} className="break-words">{msg}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })()}

      {/* 2. Active Dashboard View */}
      {activeDashboard === "leads" ? (
        <ListingLeadsView />
      ) : (
        <ViewerAnalyticsView />
      )}
    </div>
  );
}
