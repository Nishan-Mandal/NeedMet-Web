import React, { useState, useMemo } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Phone,
  MessageSquare,
  Navigation,
  Globe,
  Share2,
  Eye,
  Copy,
  Check,
  Download,
  RefreshCw,
  Search,
  AlertCircle,
  Loader2,
  ExternalLink,
  Calendar,
  Filter,
  ChevronRight,
  Users,
} from "lucide-react";
import VisitorDetailsDrawer from "../sections/VisitorDetailsDrawer";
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

function getInitials(name = "") {
  const clean = String(name || "Guest").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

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
    year: "numeric",
  });
}

function formatTimeShort(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getDateBounds(dateWindow, customFrom, customTo) {
  const now = Date.now();
  if (dateWindow === "7d") return { startDate: new Date(now - 7 * DAY_MS), endDate: null };
  if (dateWindow === "30d") return { startDate: new Date(now - 30 * DAY_MS), endDate: null };
  if (dateWindow === "90d") return { startDate: new Date(now - 90 * DAY_MS), endDate: null };
  if (dateWindow === "custom") {
    return {
      startDate: customFrom ? new Date(`${customFrom}T00:00:00`) : null,
      endDate: customTo ? new Date(`${customTo}T23:59:59.999`) : null,
    };
  }
  return { startDate: null, endDate: null };
}

function renderActionBadges(actions = []) {
  const list = Array.isArray(actions) && actions.length > 0 ? actions : ["view"];
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {list.map((act, i) => {
        switch (act) {
          case "phone":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80"
              >
                <Phone size={10} /> Call
              </span>
            );
          case "whatsapp":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#e8f5ee] text-[#0f5c3e] border border-emerald-300/80"
              >
                <MessageSquare size={10} /> WhatsApp
              </span>
            );
          case "directions":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80"
              >
                <Navigation size={10} /> Directions
              </span>
            );
          case "website":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/80"
              >
                <Globe size={10} /> Website
              </span>
            );
          case "share":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80"
              >
                <Share2 size={10} /> Shared
              </span>
            );
          default:
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600"
              >
                <Eye size={10} /> Viewed
              </span>
            );
        }
      })}
    </div>
  );
}

/**
 * Redesigned Listing Leads Detail Workspace (`/admin/analytics/leads/:listingId`).
 * Purpose-built CRM/detail layout: compact header, unified hairline metric strip,
 * single-row integrated filter toolbar, and crisp visitor table with drawer inspection.
 */
export default function ListingLeadsDetailPage() {
  const { listingId } = useParams();
  const location = useLocation();
  const initialListingName = location.state?.listingName || "";

  const [dateWindow, setDateWindow] = useState("30d"); // "7d" | "30d" | "90d" | "all" | "custom"
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [visitorType, setVisitorType] = useState("all"); // "all" | "authenticated" | "guest"
  const [actionFilter, setActionFilter] = useState("all");
  const [copiedId, setCopiedId] = useState(null);
  const [activeVisit, setActiveVisit] = useState(null);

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
      "adminListingLeadsDetail",
      listingId,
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
        listingId,
        visitorType,
        startDate,
        endDate,
        throwOnError: true,
      }),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? lastPage.lastDoc : undefined,
    enabled: Boolean(listingId),
    staleTime: 2 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const visits = useMemo(
    () => (data?.pages || []).flatMap((page) => page.visits || []),
    [data]
  );

  const listingName =
    initialListingName ||
    visits[0]?.listingName ||
    `Listing ${String(listingId || "").slice(0, 8)}`;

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
          (v.userName && v.userName.toLowerCase().includes(q)) ||
          (v.userPhone && v.userPhone.includes(q)) ||
          (v.visitorId && v.visitorId.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [visits, actionFilter, searchQuery]);

  const stats = useMemo(() => {
    const uniqueVisitors = new Set();
    let phoneClicks = 0;
    let leadActions = 0;
    let withPhone = 0;

    filteredVisits.forEach((v) => {
      const actions = Array.isArray(v.actions) ? v.actions : [];
      uniqueVisitors.add(v.userId || v.visitorId || v.id);
      if (actions.includes("phone")) phoneClicks += 1;
      if (actions.some((a) => LEAD_ACTION_SET.has(a))) leadActions += 1;
      if (v.userPhone) withPhone += 1;
    });

    const leadRate =
      filteredVisits.length > 0
        ? Math.round((leadActions / filteredVisits.length) * 100)
        : 0;

    return {
      totalVisits: filteredVisits.length,
      uniqueVisitors: uniqueVisitors.size,
      phoneClicks,
      leadActions,
      withPhone,
      leadRate,
    };
  }, [filteredVisits]);

  const copyToClipboard = (text, id, e) => {
    e?.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExportCsv = () => {
    exportLeadsToCsv(filteredVisits, `needmet-leads-${listingName}`);
  };

  const visitorTabs = [
    { id: "all", label: "All" },
    { id: "authenticated", label: "Registered" },
    { id: "guest", label: "Guests" },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 w-full pb-8">
      {/* 1. Detail Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <Link
            to="/admin/analytics/leads"
            aria-label="Back to Listing Leads"
            className="mt-0.5 sm:mt-0 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition shrink-0"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold font-heading text-slate-900 tracking-tight m-0 truncate">
                {listingName}
              </h2>
              {listingId && (
                <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  #{listingId.slice(0, 8)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600 mt-0.5 flex-wrap">
              <span>Visitor &amp; lead history for this listing</span>
              {listingId && (
                <>
                  <span aria-hidden="true" className="text-slate-300">•</span>
                  <Link
                    to={`/admin/listings/${listingId}/edit`}
                    className="inline-flex items-center gap-1 text-[#0f5c3e] font-semibold hover:underline"
                  >
                    <span>Edit listing</span>
                    <ExternalLink size={11} />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={refreshing || loading}
            aria-label="Refresh leads"
            title="Refresh leads"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-slate-200/90 text-slate-600 hover:text-[#0f5c3e] hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin text-[#0f5c3e]" : ""}
            />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredVisits.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            <Download size={14} />
            <span>
              Export CSV ({filteredVisits.length}
              {hasNextPage ? "+" : ""})
            </span>
          </button>
        </div>
      </div>

      {visitsError && (
        <div className="p-3 sm:p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2.5 text-xs">
          <AlertCircle size={16} className="shrink-0 text-red-600 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-bold m-0">Failed to load listing leads</p>
            <p className="font-mono break-words m-0">{visitsError.message}</p>
          </div>
        </div>
      )}

      {/* 2. Compact Hairline Metric Strip (visually distinct from Overview KPI cards) */}
      <div className="rounded-xl bg-white border border-slate-200/80 shadow-xs grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        {[
          {
            label: "Total Visits",
            value: stats.totalVisits,
            meta: hasNextPage ? `${visits.length}+ loaded` : "sessions in range",
          },
          {
            label: "Unique Visitors",
            value: stats.uniqueVisitors,
            meta: "distinct people & guests",
          },
          {
            label: "Lead Actions",
            value: stats.leadActions,
            meta: `${stats.phoneClicks} phone ${stats.phoneClicks === 1 ? "click" : "clicks"} · ${stats.leadRate}% rate`,
            accent: "text-[#0f5c3e]",
          },
          {
            label: "With Phone Number",
            value: stats.withPhone,
            meta: "contactable visit records",
          },
        ].map((metric, idx) => (
          <div
            key={metric.label}
            className={`px-4 py-3 sm:px-5 sm:py-3.5 ${
              idx % 2 === 1 ? "border-l border-slate-200/70" : ""
            } ${
              idx >= 2
                ? "border-t lg:border-t-0 border-slate-200/70 lg:border-l"
                : ""
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
              {metric.label}
            </span>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              <span
                className={`text-xl sm:text-2xl font-bold font-heading leading-none ${
                  metric.accent || "text-slate-900"
                }`}
              >
                {metric.value}
              </span>
              <span className="text-[11px] text-slate-500 truncate">
                {metric.meta}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Unified Table Workspace (Integrated Toolbar + Data Table) */}
      <div className="rounded-xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Single Integrated Toolbar */}
        <div className="p-3 sm:px-4 sm:py-3 border-b border-slate-200/80 bg-slate-50/40 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          {/* Left: Segmented Visitor Tabs + Date Select + Action Select */}
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="inline-flex items-center h-9 p-0.5 rounded-lg bg-slate-100 border border-slate-200/70"
              role="group"
              aria-label="Filter by visitor type"
            >
              {visitorTabs.map((tab) => {
                const active = visitorType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setVisitorType(tab.id)}
                    className={`h-8 px-3 rounded-md text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Calendar
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
              />
              <select
                id="detail-date-filter"
                name="detail-date-filter"
                aria-label="Filter by date range"
                value={dateWindow}
                onChange={(e) => setDateWindow(e.target.value)}
                className="h-9 pl-8 pr-7 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="all">All time</option>
                <option value="custom">Custom range</option>
              </select>
            </div>

            <div className="relative">
              <Filter
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
              />
              <select
                id="detail-action-filter"
                name="detail-action-filter"
                aria-label="Filter by action type"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="h-9 pl-8 pr-7 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
              >
                <option value="all">All actions</option>
                <option value="leads_only">Lead actions only</option>
                <option value="phone">Phone calls</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="directions">Directions</option>
                <option value="website">Website</option>
                <option value="share">Shares</option>
              </select>
            </div>
          </div>

          {/* Right: Search */}
          <div className="relative w-full xl:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              id="detail-search-input"
              name="detail-search-input"
              type="text"
              aria-label="Search visitor name or phone"
              placeholder="Search name, phone, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition"
            />
          </div>
        </div>

        {/* Inline Custom Date Row */}
        {dateWindow === "custom" && (
          <div className="px-4 py-2.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-slate-700">Custom range:</span>
            <label className="flex items-center gap-1.5 text-slate-600">
              <span>From</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="h-8 px-2.5 rounded-md bg-white border border-slate-200 text-slate-800"
              />
            </label>
            <label className="flex items-center gap-1.5 text-slate-600">
              <span>To</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="h-8 px-2.5 rounded-md bg-white border border-slate-200 text-slate-800"
              />
            </label>
          </div>
        )}

        {/* Data Area */}
        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-600">
            <Loader2 size={24} className="animate-spin text-[#0f5c3e]" />
            <span className="text-xs font-medium">Loading visitor records...</span>
          </div>
        ) : filteredVisits.length === 0 ? (
          <div className="py-14 text-center text-slate-600 space-y-1.5">
            <Users size={28} className="mx-auto text-slate-300" />
            <p className="font-semibold text-slate-800 text-sm m-0">
              No visitor records found
            </p>
            <p className="text-xs text-slate-600 m-0">
              Try widening the date range or clearing active filters.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Compact List (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredVisits.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveVisit(item)}
                  className="w-full text-left px-3.5 py-3 flex items-start gap-3 active:bg-slate-50 transition cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      item.isAuthenticated
                        ? "bg-emerald-50 text-[#0f5c3e] border border-emerald-200/80"
                        : "bg-slate-100 text-slate-600"
                    }`}
                    aria-hidden="true"
                  >
                    {getInitials(item.userName)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {item.userName || "Guest"}
                      </span>
                      <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                        {getRelativeTime(item.visitedAt)}
                      </span>
                    </div>
                    {item.userPhone && (
                      <div className="text-xs font-mono font-semibold text-emerald-800">
                        {item.userPhone}
                      </div>
                    )}
                    {renderActionBadges(item.actions)}
                  </div>
                </button>
              ))}
            </div>

            {/* Desktop Clean Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-white text-slate-500 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80">
                  <tr>
                    <th className="py-2.5 px-4">Visitor</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Actions Taken</th>
                    <th className="py-2.5 px-3">Visited</th>
                    <th className="py-2.5 px-4 text-right w-10">
                      <span className="sr-only">Inspect</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVisits.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setActiveVisit(item)}
                      className="hover:bg-slate-50/80 transition cursor-pointer group"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              item.isAuthenticated
                                ? "bg-emerald-50 text-[#0f5c3e] border border-emerald-200/80"
                                : "bg-slate-100 text-slate-600"
                            }`}
                            aria-hidden="true"
                          >
                            {getInitials(item.userName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900 text-[13px]">
                                {item.userName || "Guest"}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  item.isAuthenticated
                                    ? "bg-emerald-50 text-emerald-800"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {item.isAuthenticated ? "Registered" : "Guest"}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono text-slate-500">
                              {(item.userId || item.visitorId || "").slice(0, 14) || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        {item.userPhone ? (
                          <div className="inline-flex items-center gap-1">
                            <a
                              href={`tel:${item.userPhone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-mono font-semibold text-emerald-800 hover:underline"
                            >
                              {item.userPhone}
                            </a>
                            <button
                              type="button"
                              onClick={(e) => copyToClipboard(item.userPhone, item.id, e)}
                              className="inline-flex items-center justify-center min-w-[24px] min-h-[24px] p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                              title="Copy phone number"
                              aria-label="Copy phone number"
                            >
                              {copiedId === item.id ? (
                                <Check size={12} className="text-emerald-700" />
                              ) : (
                                <Copy size={12} />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-3 px-3">{renderActionBadges(item.actions)}</td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-slate-800 font-medium block">
                          {getRelativeTime(item.visitedAt)}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatTimeShort(item.visitedAt)}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <ChevronRight
                          size={15}
                          className="inline-block text-slate-300 group-hover:text-slate-600 transition"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Footer Pagination */}
        {!loading && (hasNextPage || visits.length > 0) && (
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{filteredVisits.length}</strong>{" "}
              {filteredVisits.length === 1 ? "visit" : "visits"}
              {hasNextPage ? " (more available)" : ""}
            </span>
            {hasNextPage && (
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {isFetchingNextPage && (
                  <Loader2 size={13} className="animate-spin text-[#0f5c3e]" />
                )}
                <span>{isFetchingNextPage ? "Loading..." : `Load ${PAGE_SIZE} more`}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Visitor Details Drawer (User Journey commented out inside) */}
      <VisitorDetailsDrawer
        visit={activeVisit}
        isOpen={Boolean(activeVisit)}
        onClose={() => setActiveVisit(null)}
      />
    </div>
  );
}
