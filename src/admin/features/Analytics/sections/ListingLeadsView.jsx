import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Users,
  Phone,
  Filter,
  UserCheck,
  Download,
  Store,
  Calendar,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import ActionHeader from "../../../Components/ActionHeader";
import KpiCard from "../../../Components/KpiCard";
import MobileCardCarousel from "../components/MobileCardCarousel";
import TimeRangePills from "../components/TimeRangePills";
import { getPaginatedVisits } from "../../../../services/firebase/firestore/visitTrackingService";
import { exportLeadsToCsv } from "../utils/csvExport";

const PAGE_SIZE = 50;
const DAY_MS = 24 * 60 * 60 * 1000;
const LEAD_ACTION_SET = new Set([
  "phone",
  "whatsapp",
  "directions",
  "website",
  "share",
]);

function getRelativeTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

  return date.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDateBounds(dateWindow, customFrom, customTo) {
  const now = Date.now();
  if (dateWindow === "7d") {
    return { startDate: new Date(now - 7 * DAY_MS), endDate: null };
  }
  if (dateWindow === "30d") {
    return { startDate: new Date(now - 30 * DAY_MS), endDate: null };
  }
  if (dateWindow === "90d") {
    return { startDate: new Date(now - 90 * DAY_MS), endDate: null };
  }
  if (dateWindow === "custom") {
    const startDate = customFrom ? new Date(`${customFrom}T00:00:00`) : null;
    const endDate = customTo ? new Date(`${customTo}T23:59:59.999`) : null;
    return { startDate, endDate };
  }
  return { startDate: null, endDate: null };
}

/**
 * Listing Leads Overview (`/admin/analytics/leads`).
 * Compact listing-level summary with transparent ActionHeader.
 * Clicking "View Leads" opens the dedicated detail page `/admin/analytics/leads/:listingId`.
 */
export default function ListingLeadsView() {
  const navigate = useNavigate();

  const [dateWindow, setDateWindow] = useState("30d"); // "7d" | "30d" | "90d" | "all" | "custom"
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [visitorType, setVisitorType] = useState("all"); // "all" | "authenticated" | "guest"
  const [actionFilter, setActionFilter] = useState("all");

  const { startDate, endDate } = useMemo(
    () => getDateBounds(dateWindow, customFrom, customTo),
    [dateWindow, customFrom, customTo]
  );

  const {
    data,
    isLoading: loading,
    isFetching: refreshing,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error: visitsError,
    refetch,
  } = useInfiniteQuery({
    queryKey: [
      "adminListingLeadsOverview",
      {
        visitorType,
        dateWindow,
        customFrom: dateWindow === "custom" ? customFrom : "",
        customTo: dateWindow === "custom" ? customTo : "",
      },
    ],
    initialPageParam: null,
    queryFn: ({ pageParam }) =>
      getPaginatedVisits({
        limitCount: PAGE_SIZE,
        lastDoc: pageParam,
        visitorType,
        startDate,
        endDate,
        throwOnError: true,
      }),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? lastPage.lastDoc : undefined,
    staleTime: 2 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const visits = useMemo(
    () => (data?.pages || []).flatMap((page) => page.visits || []),
    [data]
  );

  const filteredVisits = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return visits.filter((v) => {
      const actions = Array.isArray(v.actions) ? v.actions : ["view"];
      if (actionFilter === "leads_only") {
        if (!actions.some((a) => LEAD_ACTION_SET.has(a))) return false;
      } else if (actionFilter !== "all") {
        if (!actions.includes(actionFilter)) return false;
      }

      if (q) {
        const matches =
          (v.listingName && v.listingName.toLowerCase().includes(q)) ||
          (v.listingId && v.listingId.toLowerCase().includes(q)) ||
          (v.userName && v.userName.toLowerCase().includes(q)) ||
          (v.userPhone && v.userPhone.includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [visits, actionFilter, searchQuery]);

  const groupedListings = useMemo(() => {
    const groups = new Map();

    filteredVisits.forEach((v) => {
      const key = v.listingId || "unknown";
      if (!groups.has(key)) {
        groups.set(key, {
          listingId: key,
          listingName: v.listingName || "Unknown Listing",
          totalVisits: 0,
          uniqueVisitorKeys: new Set(),
          phoneClicks: 0,
          leadActionCount: 0,
          contactableCount: 0,
          latestVisit: v.visitedAt,
        });
      }

      const g = groups.get(key);
      const actions = Array.isArray(v.actions) ? v.actions : [];
      g.totalVisits += 1;
      g.uniqueVisitorKeys.add(v.userId || v.visitorId || v.id);
      if (actions.includes("phone")) g.phoneClicks += 1;
      if (actions.some((a) => LEAD_ACTION_SET.has(a))) g.leadActionCount += 1;
      if (v.userPhone) g.contactableCount += 1;
      if (v.visitedAt && (!g.latestVisit || v.visitedAt > g.latestVisit)) {
        g.latestVisit = v.visitedAt;
      }
    });

    return Array.from(groups.values())
      .map((g) => ({
        ...g,
        uniqueVisitors: g.uniqueVisitorKeys.size,
      }))
      .sort((a, b) => b.totalVisits - a.totalVisits);
  }, [filteredVisits]);

  const summaryStats = useMemo(() => {
    const uniqueVisitors = new Set();
    let phoneClicks = 0;
    let withLeadActions = 0;
    let contactable = 0;

    filteredVisits.forEach((v) => {
      const actions = Array.isArray(v.actions) ? v.actions : [];
      uniqueVisitors.add(v.userId || v.visitorId || v.id);
      if (actions.includes("phone")) phoneClicks += 1;
      if (actions.some((a) => LEAD_ACTION_SET.has(a))) withLeadActions += 1;
      if (v.userPhone) contactable += 1;
    });

    return {
      totalRecords: filteredVisits.length,
      uniqueVisitors: uniqueVisitors.size,
      listingsCount: groupedListings.length,
      phoneClicks,
      withLeadActions,
      contactable,
    };
  }, [filteredVisits, groupedListings.length]);

  const handleOpenListingDetail = (listing) => {
    navigate(`/admin/analytics/leads/${listing.listingId}`, {
      state: { listingName: listing.listingName },
    });
  };

  const handleExportCsv = () => {
    exportLeadsToCsv(filteredVisits, "needmet-leads-all-listings");
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {visitsError && (
        <div className="p-3 sm:p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2.5 text-xs">
          <AlertCircle size={16} className="shrink-0 text-red-600 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-bold text-xs sm:text-sm m-0">
              Failed to load Listing Leads from Firestore
            </p>
            <p className="font-mono break-words m-0">{visitsError.message}</p>
          </div>
        </div>
      )}

      {/* 1. Summary KPIs */}
      <MobileCardCarousel
        breakpoint="sm"
        desktopGridClassName="sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-4"
        ariaLabel="Listing leads summary metrics"
      >
        {[
          {
            title: "Total Visits",
            value: summaryStats.totalRecords,
            icon: Users,
            variant: "primary",
            badgeText: hasNextPage ? `${visits.length}+ loaded` : undefined,
            subtitle: "Visit sessions in range",
          },
          {
            title: "Unique Visitors",
            value: summaryStats.uniqueVisitors,
            icon: UserCheck,
            variant: "emerald",
            subtitle: "Distinct people & guests",
          },
          {
            title: "Listings Visited",
            value: summaryStats.listingsCount,
            icon: Store,
            variant: "amber",
            subtitle: "Businesses with activity",
          },
          {
            title: "Phone Clicks",
            value: summaryStats.phoneClicks,
            icon: Phone,
            variant: "teal",
            badgeText: `${summaryStats.contactable} with phone`,
            subtitle: `${summaryStats.withLeadActions} total lead ${
              summaryStats.withLeadActions === 1 ? "action" : "actions"
            }`,
          },
        ].map((card) => (
          <KpiCard key={card.title} {...card} compactMobile />
        ))}
      </MobileCardCarousel>

      {/* 2. Transparent ActionHeader (no white card background, no All Leads tab) */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Visitors" },
          { value: "authenticated", label: "Registered" },
          { value: "guest", label: "Guests" },
        ]}
        activeFilter={visitorType}
        onFilterChange={setVisitorType}
        searchPlaceholder="Search listing, visitor, or phone..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={() => refetch()}
        refreshing={refreshing || loading}
      >
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredVisits.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-40 whitespace-nowrap"
          title="Download currently loaded & filtered visitor leads as CSV"
        >
          <Download size={13} />
          <span>
            Export CSV ({filteredVisits.length}
            {hasNextPage ? " loaded" : ""})
          </span>
        </button>
      </ActionHeader>

      {/* Date Range & Action Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <TimeRangePills
            value={
              dateWindow === "7d" || dateWindow === "30d" || dateWindow === "90d"
                ? dateWindow
                : ""
            }
            onChange={(val) => setDateWindow(val)}
            size="sm"
            ariaLabel="Leads date range"
          />
          <button
            type="button"
            onClick={() => setDateWindow("all")}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
              dateWindow === "all"
                ? "bg-[#0f5c3e] text-white border-[#0f5c3e]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            All Dates
          </button>
          <button
            type="button"
            onClick={() => setDateWindow("custom")}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
              dateWindow === "custom"
                ? "bg-[#0f5c3e] text-white border-[#0f5c3e]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Calendar size={12} />
            <span>Custom</span>
          </button>
        </div>

        <div className="relative w-full sm:w-52">
          <Filter
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <select
            id="leads-action-filter"
            name="leads-action-filter"
            aria-label="Filter by action type"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
          >
            <option value="all">Actions: All Visits</option>
            <option value="leads_only">Lead Actions Only</option>
            <option value="phone">Phone Calls</option>
            <option value="whatsapp">WhatsApp Chats</option>
            <option value="directions">Directions</option>
            <option value="website">Website Clicks</option>
            <option value="share">Shares</option>
          </select>
        </div>
      </div>

      {/* Custom Date Pickers */}
      {dateWindow === "custom" && (
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 p-3 rounded-xl bg-white border border-slate-200/80 text-xs">
          <span className="font-semibold text-slate-700">Date Range:</span>
          <label className="flex items-center gap-1.5 text-slate-600">
            <span>From</span>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800"
            />
          </label>
          <label className="flex items-center gap-1.5 text-slate-600">
            <span>To</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-800"
            />
          </label>
        </div>
      )}

      {/* 3. Compact Listing Overview Table/Cards */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-600">
            <Loader2 size={24} className="animate-spin text-[#0f5c3e]" />
            <span className="text-xs font-medium">Loading listing leads...</span>
          </div>
        ) : groupedListings.length === 0 ? (
          <div className="py-12 text-center text-slate-600 space-y-1">
            <Store size={28} className="mx-auto text-slate-300" />
            <p className="font-semibold text-slate-800 text-sm m-0">
              No listings match your filters
            </p>
            <p className="text-xs text-slate-600 m-0">
              Try widening the date range or clearing search filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Compact Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {groupedListings.map((g) => (
                <div key={g.listingId} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 m-0 truncate">
                        {g.listingName}
                      </h4>
                      <span className="text-[11px] text-slate-600">
                        Last active {getRelativeTime(g.latestVisit)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenListingDetail(g)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0f5c3e] text-[11px] font-bold shrink-0 cursor-pointer transition"
                    >
                      <span>View Leads</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                  <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>
                      <strong className="text-slate-900">{g.totalVisits}</strong>{" "}
                      {g.totalVisits === 1 ? "visit" : "visits"}
                    </span>
                    <span>
                      <strong className="text-slate-900">{g.uniqueVisitors}</strong> unique
                    </span>
                    <span>
                      <strong className="text-emerald-700">{g.phoneClicks}</strong> calls
                    </span>
                    <span>
                      <strong className="text-slate-700">{g.contactableCount}</strong> with phone
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Compact Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50/80 text-slate-600 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-4">Business Listing</th>
                    <th className="py-3 px-3 text-right">Total Visits</th>
                    <th className="py-3 px-3 text-right">Unique Visitors</th>
                    <th className="py-3 px-3 text-right">Phone Clicks</th>
                    <th className="py-3 px-3 text-right">Lead Actions</th>
                    <th className="py-3 px-3 text-right">With Phone</th>
                    <th className="py-3 px-3 text-right">Last Visit</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groupedListings.map((g) => (
                    <tr
                      key={g.listingId}
                      className="hover:bg-slate-50/70 transition"
                    >
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 text-xs sm:text-[13px] block">
                          {g.listingName}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {g.listingId.slice(0, 10)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        {g.totalVisits}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        {g.uniqueVisitors}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-emerald-700">
                        {g.phoneClicks}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        {g.leadActionCount}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-700">
                        {g.contactableCount}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-600 whitespace-nowrap">
                        {getRelativeTime(g.latestVisit)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenListingDetail(g)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0f5c3e] font-bold text-[11px] transition cursor-pointer whitespace-nowrap"
                        >
                          <span>View Leads</span>
                          <ArrowRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Load More Pagination Footer */}
        {!loading && hasNextPage && (
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Aggregated from <strong className="text-slate-900">{visits.length}</strong> loaded visits
            </span>
            <button
              type="button"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 font-semibold transition cursor-pointer disabled:opacity-50"
            >
              {isFetchingNextPage && (
                <Loader2 size={13} className="animate-spin text-[#0f5c3e]" />
              )}
              <span>{isFetchingNextPage ? "Loading..." : `Load ${PAGE_SIZE} more visits`}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
