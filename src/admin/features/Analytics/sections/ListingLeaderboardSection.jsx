import React, { useState } from "react";
import {
  Phone,
  MessageSquare,
  Navigation,
  Globe,
  Award,
  AlertTriangle,
} from "lucide-react";
import { formatNumber, formatPercent } from "../utils/analyticsFormatters";
import ListingDetailAnalyticsModal from "./ListingDetailAnalyticsModal";
import TimeRangePills from "../components/TimeRangePills";

export default function ListingLeaderboardSection({
  engagement = {},
  showActionCards = true,
  timeRange = "30d",
  onTimeRangeChange,
  isFetching = false,
  error = null,
  onRetry,
  hideVisitorsTab = false,
}) {
  const [activeModalListing, setActiveModalListing] = useState(null);
  const leadBreakdown = engagement.leadBreakdown || [];
  const topPerformers = engagement.topPerformers || [];
  const lowEngagementListings = engagement.lowEngagementListings || [];

  const getLeadIcon = (iconName) => {
    switch (iconName) {
      case "phone":
        return Phone;
      case "message-circle":
        return MessageSquare;
      case "map-pin":
        return Navigation;
      case "globe":
        return Globe;
      default:
        return Phone;
    }
  };

  return (
    <section className="space-y-3 sm:space-y-4" aria-label="Listing Leaderboard">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 m-0">
            Top Performers & Optimization Candidates
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-600 m-0 truncate">
            Highest-converting businesses alongside low-traffic listings
          </p>
        </div>
        {onTimeRangeChange && (
          <TimeRangePills
            value={timeRange}
            onChange={onTimeRangeChange}
            loading={isFetching}
            ariaLabel="Leaderboard date range"
          />
        )}
      </div>

      {error && (
        <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
          <span className="truncate">{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* 1. Outbound Action Cards (optional when rendered in ListingLeadsView) */}
      {showActionCards && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
          {leadBreakdown.map((lead, i) => {
            const Icon = getLeadIcon(lead.icon);
            return (
              <div
                key={i}
                className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-2.5 sm:gap-3.5"
              >
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${lead.color}15`, color: lead.color }}
                >
                  <Icon size={16} className="sm:w-[18px] sm:h-[18px]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                    {lead.action}
                  </span>
                  <span className="text-base sm:text-lg font-bold font-heading text-slate-900">
                    {formatNumber(lead.count)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Top Performing Listings vs. Low Engagement Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Top Performers (2 cols) */}
        <div className="lg:col-span-2 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-2 sm:mb-4 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <Award size={15} className="sm:w-4 sm:h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 m-0">
                    Top Performing Directory Listings
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 m-0">
                    Ranked by lead generation & views
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Flat List View */}
            <div className="sm:hidden divide-y divide-slate-100">
              {topPerformers.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400 m-0">
                  No listing performance data available
                </p>
              ) : (
                topPerformers.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setActiveModalListing(item)}
                    className="w-full text-left py-2.5 flex flex-col gap-1 active:bg-slate-50 transition cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 m-0 text-xs truncate">
                          {item.name}
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                          {item.category}
                        </span>
                      </div>
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100/70 text-emerald-800 shrink-0">
                        {formatPercent(item.conversionRate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-600">
                      <span>
                        <strong className="text-slate-800">{formatNumber(item.views)}</strong> views
                      </span>
                      <span>
                        <strong className="text-emerald-700">{formatNumber(item.calls)}</strong> calls
                      </span>
                      <span>
                        <strong className="text-emerald-600">{formatNumber(item.whatsapp)}</strong> WA
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider">
                    <th className="pb-2.5 font-medium">Business</th>
                    <th className="pb-2.5 font-medium text-right">Views</th>
                    <th className="pb-2.5 font-medium text-right">Calls</th>
                    <th className="pb-2.5 font-medium text-right">WhatsApp</th>
                    <th className="pb-2.5 font-medium text-right">Lead Conv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topPerformers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-600">
                        No listing performance data available
                      </td>
                    </tr>
                  ) : (
                    topPerformers.map((item, idx) => (
                      <tr
                        key={item.id || idx}
                        onClick={() => setActiveModalListing(item)}
                        className="hover:bg-slate-50/80 transition cursor-pointer"
                      >
                        <td className="py-3">
                          <p className="font-bold text-slate-900 m-0 text-xs">
                            {item.name}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 text-right font-semibold text-slate-700">
                          {formatNumber(item.views)}
                        </td>
                        <td className="py-3 text-right text-emerald-700 font-semibold">
                          {formatNumber(item.calls)}
                        </td>
                        <td className="py-3 text-right text-emerald-600 font-semibold">
                          {formatNumber(item.whatsapp)}
                        </td>
                        <td className="py-3 text-right">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100/70 text-emerald-800">
                            {formatPercent(item.conversionRate)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-2.5 sm:mt-4">
            High conversion indicates strong profile completeness and customer trust.
          </div>
        </div>

        {/* Low Engagement Listings (1 col) */}
        <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-2.5 sm:mb-4">
              <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-amber-50 text-amber-600 shrink-0">
                <AlertTriangle size={15} className="sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Optimization Candidates
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 m-0">
                  Low view & inquiry records
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-2.5 sm:mb-4">
              Minimal traffic listings. Add better photos, update hours, or verify ownership.
            </p>

            <div className="divide-y divide-slate-100 sm:divide-y-0 sm:space-y-3">
              {lowEngagementListings.length === 0 ? (
                <div className="py-5 sm:py-6 text-center text-xs text-slate-600">
                  No low-engagement candidates detected
                </div>
              ) : (
                lowEngagementListings.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setActiveModalListing(item)}
                    className="w-full text-left py-2.5 sm:p-3 sm:rounded-xl bg-transparent sm:bg-slate-50 hover:bg-slate-50 sm:hover:bg-slate-100/80 border-0 sm:border sm:border-slate-200/60 transition cursor-pointer"
                  >
                    <p className="text-xs font-bold text-slate-800 m-0 truncate">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-0.5 sm:mt-1 text-[11px]">
                      <span className="text-slate-400 font-medium truncate">
                        {item.category}
                      </span>
                      <span className="text-slate-600 font-semibold shrink-0">
                        {item.views || 0} views · {(item.calls || 0) + (item.whatsapp || 0)} leads
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-2.5 sm:mt-4">
            Based on views and inquiries
          </div>
        </div>
      </div>

      {/* Listing Detail Drill-Down Modal */}
      <ListingDetailAnalyticsModal
        listing={activeModalListing}
        isOpen={Boolean(activeModalListing)}
        onClose={() => setActiveModalListing(null)}
        timeRange={timeRange}
        hideVisitorsTab={hideVisitorsTab}
      />
    </section>
  );
}
