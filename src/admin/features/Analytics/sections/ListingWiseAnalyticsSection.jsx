import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  ArrowUpDown,
  Phone,
  MessageSquare,
  Navigation,
  Globe,
  Eye,
  BarChart2,
  ShieldCheck,
} from "lucide-react";
import {
  formatNumber,
  formatPercent,
  formatCompactNumber,
} from "../utils/analyticsFormatters";
import ListingDetailAnalyticsModal from "./ListingDetailAnalyticsModal";
import TimeRangePills from "../components/TimeRangePills";

export default function ListingWiseAnalyticsSection({
  listings = [],
  timeRange = "30d",
  onTimeRangeChange,
  isFetching = false,
  error = null,
  onRetry,
  defaultSortBy = "views_desc",
  hideVisitorsTab = false,
}) {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState(defaultSortBy);
  const [activeModalListing, setActiveModalListing] = useState(null);

  useEffect(() => {
    setSortBy(defaultSortBy);
  }, [defaultSortBy]);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearchTerm(q);
  }, [searchParams]);

  // Extract unique categories from listings
  const categories = useMemo(() => {
    const set = new Set();
    listings.forEach((l) => {
      if (l.category) set.add(l.category);
    });
    return ["All", ...Array.from(set)];
  }, [listings]);

  // Filter & sort listings in-memory
  const filteredListings = useMemo(() => {
    let result = [...listings];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (l) =>
          (l.name || "").toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          (l.address && l.address.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter(
        (l) => (l.category || "").toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "views_desc":
          return b.views - a.views;
        case "views_asc":
          return a.views - b.views;
        case "calls_desc":
          return b.phoneClicks - a.phoneClicks;
        case "wa_desc":
          return b.whatsappClicks - a.whatsappClicks;
        case "leads_desc":
          return b.totalLeads - a.totalLeads;
        case "conversion_desc":
          return b.conversionRate - a.conversionRate;
        default:
          return b.views - a.views;
      }
    });

    return result;
  }, [listings, searchTerm, selectedCategory, sortBy]);

  return (
    <section
      className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3.5 sm:space-y-5"
      aria-label="Listing-Wise Performance Explorer"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
              <BarChart2 size={16} />
            </div>
            <h3 className="text-sm font-bold text-slate-900 m-0">
              Listing-Wise Performance Explorer
            </h3>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-600 mt-1 m-0">
            Audit individual page views, calls, WhatsApp, directions, and conversion rates.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {filteredListings.length} of {listings.length}
            <span className="hidden sm:inline"> Listings</span>
          </span>
          {onTimeRangeChange && (
            <TimeRangePills
              value={timeRange}
              onChange={onTimeRangeChange}
              loading={isFetching}
              ariaLabel="Listing explorer date range"
            />
          )}
        </div>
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

      {/* Filter & Search Controls Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
        {/* Search by Name */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 sm:left-3.5 sm:w-[15px] sm:h-[15px]"
          />
          <input
            id="analytics-explorer-search"
            name="analytics-explorer-search"
            type="text"
            aria-label="Search business name or location"
            placeholder="Search business name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-xs text-slate-800 placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
          />
        </div>

        {/* Filter by Category */}
        <div className="relative">
          <Filter
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 sm:left-3.5 sm:w-3.5 sm:h-3.5"
          />
          <select
            id="analytics-explorer-category"
            name="analytics-explorer-category"
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer appearance-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
        </div>

        {/* Sort by Metric */}
        <div className="relative">
          <ArrowUpDown
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 sm:left-3.5 sm:w-3.5 sm:h-3.5"
          />
          <select
            id="analytics-explorer-sort"
            name="analytics-explorer-sort"
            aria-label="Sort listings by metric"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer appearance-none"
          >
            <option value="views_desc">Sort: Highest Views First</option>
            <option value="views_asc">Sort: Lowest Views First</option>
            <option value="calls_desc">Sort: Most Phone Calls</option>
            <option value="wa_desc">Sort: Most WhatsApp Chats</option>
            <option value="leads_desc">Sort: Most Total Outbound Leads</option>
            <option value="conversion_desc">Sort: Highest Conversion Rate</option>
          </select>
        </div>
      </div>

      {/* Mobile Flat List View (< md) */}
      <div className="md:hidden divide-y divide-slate-100">
        {filteredListings.length === 0 ? (
          <p className="py-6 text-center text-slate-600 text-xs m-0">
            {listings.length === 0
              ? "No listing performance data yet."
              : searchTerm.trim()
              ? `No listings found matching "${searchTerm}". Try clearing your search.`
              : "No listings match the selected category filter."}
          </p>
        ) : (
          filteredListings.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModalListing(item)}
              className="w-full text-left py-2.5 space-y-1.5 active:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-xs flex items-center gap-1 min-w-0">
                    <span className="truncate">{item.name}</span>
                    {item.isVerified && (
                      <ShieldCheck size={12} className="text-[#0f5c3e] shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-800 block mt-0.5 truncate">
                    {item.category}
                  </span>
                </div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    item.conversionRate >= 0.12
                      ? "bg-emerald-100 text-emerald-800"
                      : item.conversionRate >= 0.05
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {formatPercent(item.conversionRate)}
                </span>
              </div>

              <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
                <span>
                  <strong className="text-slate-800">{formatCompactNumber(item.views)}</strong> views
                </span>
                <span>
                  <strong className="text-emerald-700">{formatNumber(item.phoneClicks)}</strong> calls
                </span>
                <span>
                  <strong className="text-green-600">{formatNumber(item.whatsappClicks)}</strong> WA
                </span>
                <span className="ml-auto font-bold text-slate-900">
                  {formatNumber(item.totalLeads)} leads
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Desktop Listing Performance Table (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-bold uppercase tracking-wider">
              <th className="py-3 px-4">Business Listing</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3 text-right">Views</th>
              <th className="py-3 px-3 text-right">Calls</th>
              <th className="py-3 px-3 text-right">WhatsApp</th>
              <th className="py-3 px-3 text-right">Directions</th>
              <th className="py-3 px-3 text-right">Website</th>
              <th className="py-3 px-3 text-right">Total Leads</th>
              <th className="py-3 px-3 text-right">Conv. Rate</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredListings.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center text-slate-600 text-xs">
                  {listings.length === 0
                    ? "No listing performance data yet."
                    : searchTerm.trim()
                    ? `No listings found matching "${searchTerm}". Try clearing your search.`
                    : "No listings match the selected category filter."}
                </td>
              </tr>
            ) : (
              filteredListings.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition cursor-pointer"
                  onClick={() => setActiveModalListing(item)}
                >
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <span>{item.name}</span>
                      {item.isVerified && (
                        <span title="Verified Business">
                          <ShieldCheck size={12} className="text-[#0f5c3e]" />
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 truncate max-w-xs block">
                      {item.address}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800">
                      {item.category}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right font-bold text-slate-800">
                    {formatCompactNumber(item.views)}
                  </td>

                  <td className="py-3 px-3 text-right text-emerald-700 font-semibold">
                    {formatNumber(item.phoneClicks)}
                  </td>

                  <td className="py-3 px-3 text-right text-green-600 font-semibold">
                    {formatNumber(item.whatsappClicks)}
                  </td>

                  <td className="py-3 px-3 text-right text-blue-600">
                    {formatNumber(item.directionsClicks)}
                  </td>

                  <td className="py-3 px-3 text-right text-purple-600">
                    {formatNumber(item.websiteClicks)}
                  </td>

                  <td className="py-3 px-3 text-right font-extrabold text-slate-900">
                    {formatNumber(item.totalLeads)}
                  </td>

                  <td className="py-3 px-3 text-right">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        item.conversionRate >= 0.12
                          ? "bg-emerald-100 text-emerald-800"
                          : item.conversionRate >= 0.05
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatPercent(item.conversionRate)}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModalListing(item);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-[11px] shadow-2xs transition cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Drill-down modal */}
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
