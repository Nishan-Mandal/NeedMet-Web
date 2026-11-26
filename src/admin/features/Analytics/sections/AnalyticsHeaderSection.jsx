import React from "react";
import { RefreshCw, Calendar, Sparkles } from "lucide-react";

export default function AnalyticsHeaderSection({
  timeRange,
  setTimeRange,
  refresh,
  refreshing,
  isLiveFeed,
}) {
  const ranges = [
    { id: "7d", label: "7 Days" },
    { id: "30d", label: "30 Days" },
    { id: "90d", label: "90 Days" },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 tracking-tight m-0">
            Analytics & Telemetry
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isLiveFeed
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}
          >
            <Sparkles size={11} />
            <span>{isLiveFeed ? "Live Feed" : "Baseline Telemetry"}</span>
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0">
          Cross-engine performance insights powered by Algolia Search & GA4.
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-stretch sm:self-auto">
        {/* Time Range Pills */}
        <div className="flex items-center p-1 bg-slate-100/90 border border-slate-200/80 rounded-xl">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setTimeRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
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
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 transition shadow-xs disabled:opacity-50 cursor-pointer"
          title="Refresh telemetry"
        >
          <RefreshCw
            size={14}
            className={refreshing ? "animate-spin text-[#0f5c3e]" : ""}
          />
          <span className="hidden sm:inline">Sync</span>
        </button>
      </div>
    </div>
  );
}
