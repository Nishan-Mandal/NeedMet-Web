import React from "react";
import { Search, AlertCircle, BarChart2 } from "lucide-react";
import { formatNumber, formatPercent } from "../utils/analyticsFormatters";
import InteractiveBarPlot from "../components/InteractiveBarPlot";
import TimeRangePills from "../components/TimeRangePills";

export default function SearchPerformanceSection({
  search = {},
  timeRange,
  onTimeRangeChange,
}) {
  const topQueries = search.topQueries || [];
  const zeroResultQueries = search.zeroResultQueries || [];
  const dailyTrends = search.dailyTrends || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Top Search Queries (2 columns on large screens) */}
      <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Search size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Most Searched Keywords & CTR
                </h3>
                <p className="text-xs text-slate-500 m-0">
                  Telemetry captured via Algolia Search API
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500">
                {topQueries.length} Keywords
              </span>
              {onTimeRangeChange && (
                <TimeRangePills
                  value={timeRange}
                  onChange={onTimeRangeChange}
                  size="xs"
                />
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-2.5 font-medium">Search Keyword</th>
                  <th className="pb-2.5 font-medium text-right">Searches</th>
                  <th className="pb-2.5 font-medium text-right">Clicks</th>
                  <th className="pb-2.5 font-medium text-right">CTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topQueries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      No search query telemetry available yet.
                    </td>
                  </tr>
                ) : (
                  topQueries.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition">
                      <td className="py-2.5 font-medium text-slate-800 flex items-center gap-2">
                        <span className="text-slate-400 font-mono text-[11px] w-4">
                          #{idx + 1}
                        </span>
                        <span className="capitalize">{item.query}</span>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-700">
                        {formatNumber(item.searches)}
                      </td>
                      <td className="py-2.5 text-right text-slate-600">
                        {formatNumber(item.clicks)}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {formatPercent(item.ctr)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Query Activity Timeline Plot */}
        {dailyTrends.length > 0 && (
          <div className="pt-5 mt-4 border-t border-slate-100">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-slate-700">
              <BarChart2 size={14} className="text-slate-400" />
              <span>Query Activity Timeline (Daily Trend)</span>
            </div>
            <InteractiveBarPlot
              data={dailyTrends}
              series1Key="searches"
              series1Label="Searches"
              series1Color="#3b82f6"
              series2Key="clicks"
              series2Label="Result Clicks"
              series2Color="#10b981"
              ratioLabel="CTR"
              height={175}
            />
          </div>
        )}
      </div>

      {/* 2. Zero-Result Inquiries (Unmet Demand Opportunities) */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Searches Without Results
              </h3>
              <p className="text-xs text-slate-500 m-0">
                High-intent community demand
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            These keywords were queried by visitors but returned 0 business listings. Use these to prioritize onboarding new vendors.
          </p>

          <div className="space-y-2.5">
            {zeroResultQueries.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-center text-xs text-slate-400">
                No zero-result searches recorded.
              </div>
            ) : (
              zeroResultQueries.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 m-0 capitalize">
                      {item.query}
                    </p>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      Category: {item.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-full">
                      {item.searches} misses
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400">
          Source: Algolia Analytics Engine (`/2/searches/noResults`)
        </div>
      </div>
    </div>
  );
}
