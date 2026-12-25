import React from "react";
import { RefreshCw, Sparkles, Eye, PhoneCall } from "lucide-react";

export default function AnalyticsHeaderSection({
  activeDashboard = "viewers",
  onSwitchDashboard,
  timeRange,
  setTimeRange,
  refresh,
  refreshing,
  isLiveFeed,
}) {
  const ranges = [
    { id: "7d", label: "7D" },
    { id: "30d", label: "30D" },
    { id: "90d", label: "90D" },
  ];

  const tabs = [
    {
      id: "viewers",
      label: "Viewer Analytics",
      icon: Eye,
      description: "Views, search discovery & traffic trends",
    },
    {
      id: "leads",
      label: "Listing Leads",
      icon: PhoneCall,
      description: "Conversions, lead sources & listing performance",
    },
  ];

  const isLeads = activeDashboard === "leads";

  return (
    <div className="pb-3 border-b border-slate-200/80 sm:p-5 sm:rounded-2xl sm:bg-white sm:border sm:border-slate-200/80 sm:shadow-xs space-y-3 sm:space-y-4">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 sm:gap-4">
        {/* Title & Live Status */}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base sm:text-xl font-bold font-heading text-slate-900 tracking-tight m-0">
              {isLeads ? "Listing Leads" : "Viewer Analytics"}
              <span className="hidden sm:inline"> Dashboard</span>
            </h1>
            <span
              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold ${
                isLiveFeed || isLeads
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              <Sparkles size={10} className="sm:w-[11px] sm:h-[11px]" />
              <span>
                {isLeads || isLiveFeed ? "Live" : "Awaiting API"}
                <span className="hidden sm:inline">
                  {isLeads
                    ? " · Firestore Leads"
                    : isLiveFeed
                    ? " · GA4 & Algolia"
                    : " · Backend"}
                </span>
              </span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1 m-0 leading-snug">
            {isLeads
              ? "Listing-wise visitor details, phone contacts, lead actions, and CSV export."
              : "Count-based listing views, search demand, traffic acquisition, and performance metrics."}
          </p>
        </div>

        {/* Controls: Time Range + Sync */}
        <div className="flex items-center gap-2 sm:gap-2.5 self-stretch sm:self-auto justify-between sm:justify-end">
          {/* Time Range Pills */}
          <div className="flex items-center p-0.5 sm:p-1 bg-slate-100/90 border border-slate-200/70 rounded-lg sm:rounded-xl">
            {ranges.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setTimeRange(r.id)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                  timeRange === r.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Refresh Action */}
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 transition shadow-xs disabled:opacity-50 cursor-pointer"
            title="Refresh telemetry"
          >
            <RefreshCw
              size={13}
              className={`sm:w-3.5 sm:h-3.5 ${refreshing ? "animate-spin text-[#0f5c3e]" : ""}`}
            />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Switcher (flat segmented pills on mobile, boxed bar on desktop) */}
      {onSwitchDashboard && (
        <div
          className="grid grid-cols-2 gap-2 sm:gap-1.5 sm:p-1.5 sm:bg-slate-100/80 sm:border sm:border-slate-200/70 sm:rounded-xl sm:inline-grid sm:w-auto"
          role="tablist"
          aria-label="Analytics Dashboard Sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeDashboard === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSwitchDashboard(tab.id)}
                className={`flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#0f5c3e] text-white shadow-xs"
                    : "bg-slate-100/80 sm:bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 sm:hover:bg-white/60"
                }`}
              >
                <Icon size={14} className="shrink-0 sm:w-[15px] sm:h-[15px]" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
