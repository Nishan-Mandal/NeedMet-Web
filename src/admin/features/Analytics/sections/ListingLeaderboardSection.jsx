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
    <div className="space-y-6">
      {/* 1. Outbound Action Cards (optional when rendered in ListingLeadsView) */}
      {showActionCards && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {leadBreakdown.map((lead, i) => {
            const Icon = getLeadIcon(lead.icon);
            return (
              <div
                key={i}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3.5"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${lead.color}15`, color: lead.color }}
                >
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                    {lead.action}
                  </span>
                  <span className="text-lg font-bold font-heading text-slate-900">
                    {formatNumber(lead.count)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Top Performing Listings vs. Low Engagement Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performers (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 mb-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Award size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 m-0">
                    Top Performing Directory Listings
                  </h3>
                  <p className="text-xs text-slate-500 m-0">
                    Ranked by lead generation & views (click a row for details)
                  </p>
                </div>
              </div>
              {onTimeRangeChange && (
                <TimeRangePills
                  value={timeRange}
                  onChange={onTimeRangeChange}
                  size="xs"
                />
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="pb-2.5 font-medium">Business Record</th>
                    <th className="pb-2.5 font-medium text-right">Views</th>
                    <th className="pb-2.5 font-medium text-right">Calls</th>
                    <th className="pb-2.5 font-medium text-right">WhatsApp</th>
                    <th className="pb-2.5 font-medium text-right">Lead Conv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topPerformers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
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

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 mt-4">
            High conversion indicates optimal profile completeness and user trust.
          </div>
        </div>

        {/* Low Engagement Listings (1 col) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <AlertTriangle size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Optimization Candidates
                </h3>
                <p className="text-xs text-slate-500 m-0">
                  Low view & inquiry records
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              These listings receive minimal traffic. Recommended actions: add higher quality photos, update operating hours, or verify ownership.
            </p>

            <div className="space-y-3">
              {lowEngagementListings.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No low-engagement candidates detected
                </div>
              ) : (
                lowEngagementListings.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setActiveModalListing(item)}
                    className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/60 transition cursor-pointer"
                  >
                    <p className="text-xs font-bold text-slate-800 m-0">
                      {item.name}
                    </p>
                    <div className="flex items-center justify-between mt-1 text-[11px]">
                      <span className="text-slate-400 font-medium">
                        {item.category}
                      </span>
                      <span className="text-slate-600 font-semibold">
                        {item.views} views · {item.calls + item.whatsapp} leads
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 mt-4">
            Identified via GA4 view_item event filtering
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
    </div>
  );
}
