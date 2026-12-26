import React from "react";
import { Search, AlertCircle, BarChart2 } from "lucide-react";
import { formatNumber, formatPercent } from "../utils/analyticsFormatters";
import InteractiveBarPlot from "../components/InteractiveBarPlot";
import TimeRangePills from "../components/TimeRangePills";

export default function SearchPerformanceSection({
  search = {},
  timeRange = "30d",
  onTimeRangeChange,
  isFetching = false,
  error = null,
  onRetry,
}) {
  const topQueries = search.topQueries || [];
  const zeroResultQueries = search.zeroResultQueries || [];
  const dailyTrends = search.dailyTrends || [];

  return (
    <section className="space-y-2.5 sm:space-y-3" aria-label="Search Performance">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 m-0">
            Search Performance & Unmet Demand
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-600 m-0 truncate">
            Keywords, click-through rates, and zero-result searches
          </p>
        </div>
        {onTimeRangeChange && (
          <TimeRangePills
            value={timeRange}
            onChange={onTimeRangeChange}
            loading={isFetching}
            ariaLabel="Search performance date range"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* 1. Top Search Queries (2 columns on large screens) */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-3 sm:mb-4 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-50 text-blue-600 shrink-0">
                <Search size={15} className="sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Most Searched Keywords & CTR
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 m-0">
                  Top terms visitors searched for
                </p>
              </div>
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-slate-600">
              {topQueries.length} Keywords
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-600 font-semibold uppercase tracking-wider text-[10.5px] sm:text-xs">
                  <th className="pb-2 pr-2 font-medium">Keyword</th>
                  <th className="pb-2 px-1.5 font-medium text-right whitespace-nowrap">Searches</th>
                  <th className="pb-2 px-1.5 font-medium text-right whitespace-nowrap">Clicks</th>
                  <th className="pb-2 pl-1.5 font-medium text-right whitespace-nowrap">CTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topQueries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 sm:py-8 text-center text-xs text-slate-600">
                      No search query data available yet.
                    </td>
                  </tr>
                ) : (
                  topQueries.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition">
                      <td className="py-2 sm:py-2.5 pr-2 font-medium text-slate-800">
                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                          <span className="text-slate-400 font-mono text-[10px] sm:text-[11px] w-4 shrink-0">
                            #{idx + 1}
                          </span>
                          <span className="capitalize truncate max-w-[140px] sm:max-w-none">{item.query}</span>
                        </div>
                      </td>
                      <td className="py-2 sm:py-2.5 px-1.5 text-right font-semibold text-slate-700 whitespace-nowrap">
                        {formatNumber(item.searches)}
                      </td>
                      <td className="py-2 sm:py-2.5 px-1.5 text-right text-slate-600 whitespace-nowrap">
                        {formatNumber(item.clicks)}
                      </td>
                      <td className="py-2 sm:py-2.5 pl-1.5 text-right whitespace-nowrap">
                        <span className="inline-block px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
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
          <div className="pt-3.5 sm:pt-5 mt-3 sm:mt-4 border-t border-slate-100">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-slate-700">
              <BarChart2 size={14} className="text-slate-400" />
              <span>Query Activity Timeline</span>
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
      <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-2.5 sm:mb-3">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <AlertCircle size={15} className="sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Searches Without Results
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">
                High-intent community demand
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed mb-2.5 sm:mb-4">
            These keywords returned 0 business listings. Use these to prioritize onboarding new vendors.
          </p>

          <div className="divide-y divide-slate-100 sm:divide-y-0 sm:space-y-2.5">
            {zeroResultQueries.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-600">
                No zero-result searches recorded.
              </div>
            ) : (
              zeroResultQueries.map((item, idx) => (
                <div
                  key={idx}
                  className="py-2.5 sm:p-3 sm:rounded-xl bg-transparent sm:bg-slate-50 border-0 sm:border sm:border-slate-200/60 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 m-0 capitalize truncate">
                      {item.query}
                    </p>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] sm:text-xs font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-full">
                      {item.searches} misses
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-2 sm:mt-0">
          Searches with zero matching businesses
        </div>
      </div>
    </div>
    </section>
  );
}
