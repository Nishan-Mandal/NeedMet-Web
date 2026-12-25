import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Phone,
  MessageSquare,
  Navigation,
  Globe,
  Share2,
  Eye,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  UserCheck,
  UserX,
  Download,
  ChevronDown,
  ChevronRight,
  Store,
  Calendar,
  List,
  Layers,
  Route,
  AlertCircle,
} from "lucide-react";
import KpiCard from "../../../Components/KpiCard";
import MobileCardCarousel from "../components/MobileCardCarousel";
import TimeRangePills from "../components/TimeRangePills";
import {
  getRecentVisits,
  getVisitsByUser,
} from "../../../../services/firebase/firestore/visitTrackingService";
import { exportLeadsToCsv } from "../utils/csvExport";

const LEAD_ACTION_SET = new Set([
  "phone",
  "whatsapp",
  "directions",
  "website",
  "share",
]);

function getRelativeTime(date) {
  if (!date) return "—";
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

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

function formatFullDate(date) {
  if (!date) return "—";
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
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
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
              >
                <Phone size={10} /> Call
              </span>
            );
          case "whatsapp":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-emerald-300"
              >
                <MessageSquare size={10} /> WhatsApp
              </span>
            );
          case "directions":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
              >
                <Navigation size={10} /> Directions
              </span>
            );
          case "website":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200"
              >
                <Globe size={10} /> Website
              </span>
            );
          case "share":
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
              >
                <Share2 size={10} /> Shared
              </span>
            );
          default:
            return (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200"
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
 * Listing Leads Dashboard (Visitor Details & Lead Management)
 * Strictly houses individual visitor records organized listing-wise with search,
 * date/listing/action filters, and per-listing or full CSV/Excel export.
 */
export default function ListingLeadsView({ timeRange = "30d" }) {
  const [prevGlobalRange, setPrevGlobalRange] = useState(timeRange);
  const [dateWindow, setDateWindow] = useState(timeRange); // "7d" | "30d" | "90d" | "all" | "custom"
  if (prevGlobalRange !== timeRange) {
    setPrevGlobalRange(timeRange);
    setDateWindow(timeRange);
  }

  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedListingId, setSelectedListingId] = useState("all");
  const [visitorType, setVisitorType] = useState("all"); // "all" | "authenticated" | "guest"
  const [actionFilter, setActionFilter] = useState("all"); // "all" | "leads_only" | "phone" | "whatsapp" | "directions" | "website" | "share"
  const [viewMode, setViewMode] = useState("grouped"); // "grouped" | "table" | "journey"
  const [collapsedListings, setCollapsedListings] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  // User Journey Lookup state
  const [journeyQuery, setJourneyQuery] = useState("");
  const [journeyResults, setJourneyResults] = useState([]);
  const [journeyLoading, setJourneyLoading] = useState(false);

  // Single cached Firestore fetch for visitor leads (reused across all filters & exports)
  const {
    data: visits = [],
    isLoading: loading,
    isFetching: refreshing,
    error: visitsError,
    refetch,
  } = useQuery({
    queryKey: ["adminListingLeads"],
    queryFn: () => getRecentVisits({ limitCount: 250, filterType: "all", throwOnError: true }),
    staleTime: 2 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: false,
  });

  const copyToClipboard = (text, id) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Unique listings dropdown options
  const listingOptions = useMemo(() => {
    const map = new Map();
    visits.forEach((v) => {
      if (!v.listingId) return;
      if (!map.has(v.listingId)) {
        map.set(v.listingId, v.listingName || v.listingId);
      }
    });
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [visits]);

  // Apply all filters in memory (0 extra DB reads)
  const filteredVisits = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    return visits.filter((v) => {
      if (selectedListingId !== "all" && v.listingId !== selectedListingId) {
        return false;
      }

      if (visitorType === "authenticated" && !v.isAuthenticated) return false;
      if (visitorType === "guest" && v.isAuthenticated) return false;

      const actions = Array.isArray(v.actions) ? v.actions : ["view"];
      if (actionFilter === "leads_only") {
        if (!actions.some((a) => LEAD_ACTION_SET.has(a))) return false;
      } else if (actionFilter !== "all") {
        if (!actions.includes(actionFilter)) return false;
      }

      // Date filter
      const visitTime = v.visitedAt instanceof Date ? v.visitedAt.getTime() : 0;
      if (dateWindow === "7d" && now - visitTime > 7 * dayMs) return false;
      if (dateWindow === "30d" && now - visitTime > 30 * dayMs) return false;
      if (dateWindow === "90d" && now - visitTime > 90 * dayMs) return false;
      if (dateWindow === "custom") {
        if (customFrom) {
          const fromMs = new Date(customFrom).setHours(0, 0, 0, 0);
          if (visitTime < fromMs) return false;
        }
        if (customTo) {
          const toMs = new Date(customTo).setHours(23, 59, 59, 999);
          if (visitTime > toMs) return false;
        }
      }

      // Text search (visitor name, phone, listing name, visitorId)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          (v.userName && v.userName.toLowerCase().includes(q)) ||
          (v.userPhone && v.userPhone.includes(q)) ||
          (v.listingName && v.listingName.toLowerCase().includes(q)) ||
          (v.listingId && v.listingId.toLowerCase().includes(q)) ||
          (v.visitorId && v.visitorId.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [
    visits,
    selectedListingId,
    visitorType,
    actionFilter,
    dateWindow,
    customFrom,
    customTo,
    searchQuery,
  ]);

  // Group filtered visits listing-wise
  const groupedListings = useMemo(() => {
    const groups = new Map();

    filteredVisits.forEach((v) => {
      const key = v.listingId || "unknown";
      if (!groups.has(key)) {
        groups.set(key, {
          listingId: key,
          listingName: v.listingName || "Unknown Listing",
          records: [],
          uniqueVisitorKeys: new Set(),
          contactableCount: 0,
          leadActionCount: 0,
          latestVisit: v.visitedAt,
        });
      }

      const g = groups.get(key);
      g.records.push(v);
      g.uniqueVisitorKeys.add(v.userId || v.visitorId || v.id);
      if (v.userPhone) g.contactableCount += 1;
      if ((v.actions || []).some((a) => LEAD_ACTION_SET.has(a))) {
        g.leadActionCount += 1;
      }
      if (v.visitedAt && (!g.latestVisit || v.visitedAt > g.latestVisit)) {
        g.latestVisit = v.visitedAt;
      }
    });

    return Array.from(groups.values())
      .map((g) => ({
        ...g,
        uniqueVisitors: g.uniqueVisitorKeys.size,
      }))
      .sort((a, b) => b.records.length - a.records.length);
  }, [filteredVisits]);

  // Summary KPIs computed in-memory
  const summaryStats = useMemo(() => {
    const uniqueVisitors = new Set();
    let contactable = 0;
    let withLeadActions = 0;

    filteredVisits.forEach((v) => {
      uniqueVisitors.add(v.userId || v.visitorId || v.id);
      if (v.userPhone) contactable += 1;
      if ((v.actions || []).some((a) => LEAD_ACTION_SET.has(a))) {
        withLeadActions += 1;
      }
    });

    return {
      totalRecords: filteredVisits.length,
      uniqueVisitors: uniqueVisitors.size,
      listingsCount: groupedListings.length,
      contactable,
      withLeadActions,
    };
  }, [filteredVisits, groupedListings.length]);

  const toggleListingCollapse = (listingId) => {
    setCollapsedListings((prev) => ({
      ...prev,
      [listingId]: !prev[listingId],
    }));
  };

  const handleJourneySearch = async (e) => {
    e?.preventDefault();
    if (!journeyQuery.trim()) return;
    setJourneyLoading(true);
    try {
      const res = await getVisitsByUser(journeyQuery.trim());
      setJourneyResults(res);
    } catch (err) {
      console.warn("[ListingLeads] Journey lookup error:", err);
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleExportAll = () => {
    const selectedName =
      selectedListingId !== "all"
        ? listingOptions.find((l) => l.id === selectedListingId)?.name || "listing"
        : "all-listings";
    exportLeadsToCsv(filteredVisits, `needmet-leads-${selectedName}`);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {visitsError && (
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2.5 sm:gap-3 text-xs">
          <AlertCircle size={16} className="shrink-0 text-red-600 mt-0.5 sm:w-[18px] sm:h-[18px]" />
          <div className="space-y-1 min-w-0">
            <p className="font-bold text-xs sm:text-sm m-0">Failed to load Listing Leads from Firestore</p>
            <p className="font-mono break-words m-0">{visitsError.message}</p>
          </div>
        </div>
      )}

      {/* 1. Summary KPIs (single-card swipeable carousel on mobile) */}
      <MobileCardCarousel
        breakpoint="sm"
        desktopGridClassName="sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-4"
        ariaLabel="Listing leads summary metrics"
      >
        <KpiCard
          title="Total Visitor Leads"
          value={summaryStats.totalRecords}
          icon={Users}
          variant="primary"
          badgeText={`${summaryStats.withLeadActions} high-intent`}
          subtitle="Filtered visitor records"
          compactMobile
        />

        <KpiCard
          title="Unique Visitors"
          value={summaryStats.uniqueVisitors}
          icon={UserCheck}
          variant="emerald"
          subtitle="Distinct users & guest tokens"
          compactMobile
        />

        <KpiCard
          title="Listings with Leads"
          value={summaryStats.listingsCount}
          icon={Store}
          variant="amber"
          subtitle="Businesses with visitor records"
          compactMobile
        />

        <KpiCard
          title="Contactable Visitors"
          value={summaryStats.contactable}
          icon={Phone}
          variant="teal"
          subtitle="Records with phone numbers"
          compactMobile
        />
      </MobileCardCarousel>

      {/* 2. Controls, Filters & Export Bar */}
      <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3 sm:space-y-4">
        {/* Top Row: View Mode Switcher + Date Range + Export/Sync */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
          {/* View Mode Switcher (flat pills on mobile, boxed bar on desktop) */}
          <div className="flex items-center gap-1.5 sm:p-1 sm:bg-slate-100 rounded-xl sm:border sm:border-slate-200/70 text-xs font-semibold overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setViewMode("grouped")}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                viewMode === "grouped"
                  ? "bg-[#0f5c3e] text-white sm:bg-white sm:text-slate-900 shadow-2xs font-bold"
                  : "bg-slate-100 sm:bg-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers size={13} />
              <span>Listing-Wise ({groupedListings.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#0f5c3e] text-white sm:bg-white sm:text-slate-900 shadow-2xs font-bold"
                  : "bg-slate-100 sm:bg-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              <List size={13} />
              <span>All Leads<span className="hidden sm:inline"> Table</span></span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("journey")}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                viewMode === "journey"
                  ? "bg-[#0f5c3e] text-white sm:bg-white sm:text-slate-900 shadow-2xs font-bold"
                  : "bg-slate-100 sm:bg-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              <Route size={13} />
              <span><span className="hidden sm:inline">User </span>Journey<span className="hidden sm:inline"> Lookup</span></span>
            </button>
          </div>

          {/* Right Controls: 7D/30D/90D + All/Custom + Export All + Sync */}
          <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
            <div className="flex items-center gap-1.5 flex-wrap">
              <TimeRangePills
                value={
                  dateWindow === "7d" || dateWindow === "30d" || dateWindow === "90d"
                    ? dateWindow
                    : ""
                }
                onChange={(val) => setDateWindow(val)}
                size="sm"
              />
              <button
                type="button"
                onClick={() => setDateWindow("all")}
                className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  dateWindow === "all"
                    ? "bg-[#0f5c3e] text-white border-[#0f5c3e]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900"
                }`}
              >
                All
                <span className="hidden sm:inline"> Dates</span>
              </button>
              <button
                type="button"
                onClick={() => setDateWindow("custom")}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  dateWindow === "custom"
                    ? "bg-[#0f5c3e] text-white border-[#0f5c3e]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900"
                }`}
              >
                <Calendar size={11} />
                <span>Custom</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleExportAll}
                disabled={filteredVisits.length === 0}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-[11px] sm:text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-40"
                title="Download filtered visitor leads as Excel-compatible CSV"
              >
                <Download size={13} className="sm:w-3.5 sm:h-3.5" />
                <span><span className="hidden sm:inline">Export </span>CSV ({filteredVisits.length})</span>
              </button>

              <button
                type="button"
                onClick={() => refetch()}
                disabled={refreshing || loading}
                className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer disabled:opacity-50"
                title="Refresh visitor leads"
              >
                <RefreshCw
                  size={14}
                  className={`sm:w-[15px] sm:h-[15px] ${refreshing ? "animate-spin text-[#0f5c3e]" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Custom Date Pickers (flat on mobile, boxed on desktop) */}
        {dateWindow === "custom" && (
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2 border-t border-slate-100 sm:p-3 sm:rounded-xl sm:bg-slate-50 sm:border sm:border-slate-200/80 text-xs">
            <span className="font-bold text-slate-600">Date Range:</span>
            <label className="flex items-center gap-1.5 text-slate-600">
              <span>From</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800"
              />
            </label>
            <label className="flex items-center gap-1.5 text-slate-600">
              <span>To</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800"
              />
            </label>
          </div>
        )}

        {/* Filter Bar (shown in Grouped & Table modes) */}
        {viewMode !== "journey" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {/* Search by Name / Phone / Listing */}
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:w-[15px] sm:h-[15px]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, or listing..."
                className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition"
              />
            </div>

            {/* Listing Selector */}
            <div className="relative">
              <Store
                size={13}
                className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:w-3.5 sm:h-3.5"
              />
              <select
                value={selectedListingId}
                onChange={(e) => setSelectedListingId(e.target.value)}
                className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
              >
                <option value="all">All Listings ({listingOptions.length})</option>
                {listingOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Visitor Type */}
            <div className="relative">
              <Users
                size={13}
                className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:w-3.5 sm:h-3.5"
              />
              <select
                value={visitorType}
                onChange={(e) => setVisitorType(e.target.value)}
                className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
              >
                <option value="all">Visitor Type: All</option>
                <option value="authenticated">Registered Users Only</option>
                <option value="guest">Guests Only</option>
              </select>
            </div>

            {/* Action Filter */}
            <div className="relative">
              <Filter
                size={13}
                className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:w-3.5 sm:h-3.5"
              />
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition cursor-pointer"
              >
                <option value="all">Actions: All Visits</option>
                <option value="leads_only">Lead Actions Only (Call/WA/Dir/Web)</option>
                <option value="phone">Phone Call Clicks</option>
                <option value="whatsapp">WhatsApp Clicks</option>
                <option value="directions">Directions Clicks</option>
                <option value="website">Website Clicks</option>
                <option value="share">Shares</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 3. Content Area */}
      {viewMode === "grouped" && (
        <div className="space-y-3 sm:space-y-4">
          {loading ? (
            <div className="p-8 sm:p-12 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 text-center text-slate-400">
              <RefreshCw size={22} className="animate-spin mx-auto text-[#0f5c3e] mb-2 sm:w-6 sm:h-6" />
              <span className="text-xs">Loading listing-wise visitor leads...</span>
            </div>
          ) : groupedListings.length === 0 ? (
            <div className="p-8 sm:p-12 rounded-xl sm:rounded-2xl bg-white border border-dashed border-slate-200 text-center text-slate-400">
              <Users size={28} className="mx-auto text-slate-300 mb-2 sm:w-8 sm:h-8" />
              <p className="font-semibold text-slate-700 text-sm m-0">
                No visitor lead records match your filters
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try switching to &quot;All Dates&quot; or clearing your search filters.
              </p>
            </div>
          ) : (
            groupedListings.map((group) => {
              const isCollapsed = Boolean(collapsedListings[group.listingId]);
              return (
                <div
                  key={group.listingId}
                  className="rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden"
                >
                  {/* Listing Group Header */}
                  <div className="p-3 sm:px-5 sm:py-4 bg-slate-50/70 border-b border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleListingCollapse(group.listingId)}
                        className="p-1 sm:p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer shrink-0"
                        aria-label={isCollapsed ? "Expand listing leads" : "Collapse listing leads"}
                      >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            to={`/listing/${group.listingId}`}
                            target="_blank"
                            className="text-sm sm:text-base font-bold font-heading text-slate-900 hover:text-[#0f5c3e] transition flex items-center gap-1.5 truncate"
                          >
                            <span className="truncate">{group.listingName}</span>
                            <ExternalLink size={12} className="shrink-0 text-slate-400" />
                          </Link>
                        </div>
                        <span className="text-[10px] sm:text-[11px] text-slate-400 font-mono block truncate">
                          ID: {group.listingId}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-[#d1fae5]">
                          {group.records.length} Leads
                        </span>
                        <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold bg-white text-slate-600 border border-slate-200">
                          {group.uniqueVisitors} Unique
                        </span>
                        {group.contactableCount > 0 && (
                          <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            {group.contactableCount} Phones
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          exportLeadsToCsv(
                            group.records,
                            `needmet-leads-${group.listingName}`
                          )
                        }
                        className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-white hover:bg-emerald-50 text-[#0f5c3e] border border-emerald-200 text-[11px] sm:text-xs font-bold shadow-2xs transition cursor-pointer"
                        title={`Download CSV for ${group.listingName}`}
                      >
                        <Download size={12} className="sm:w-[13px] sm:h-[13px]" />
                        <span><span className="hidden sm:inline">Download </span>CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Mobile Flat Visitor Rows (< sm) */}
                  {!isCollapsed && (
                    <div className="sm:hidden divide-y divide-slate-100 px-3">
                      {group.records.map((item) => (
                        <div key={item.id} className="py-2.5 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${
                                  item.isAuthenticated
                                    ? "bg-emerald-100 text-emerald-900"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                {item.isAuthenticated
                                  ? (item.userName || "U").slice(0, 2).toUpperCase()
                                  : "G"}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-900 text-xs truncate">
                                    {item.userName || "Guest"}
                                  </span>
                                  {item.isAuthenticated ? (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#0f5c3e]">
                                      <ShieldCheck size={10} /> User
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-slate-400">
                                      <UserX size={10} /> Guest
                                    </span>
                                  )}
                                </div>
                                {item.userPhone && (
                                  <div className="flex items-center gap-1 text-[11px]">
                                    <Phone size={10} className="text-[#0f5c3e] shrink-0" />
                                    <a
                                      href={`tel:${item.userPhone}`}
                                      className="font-mono text-emerald-800 font-bold hover:underline"
                                    >
                                      {item.userPhone}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => copyToClipboard(item.userPhone, item.id)}
                                      className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                                      title="Copy phone number"
                                    >
                                      {copiedId === item.id ? (
                                        <Check size={11} className="text-emerald-600" />
                                      ) : (
                                        <Copy size={11} />
                                      )}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
                              {getRelativeTime(item.visitedAt)}
                            </span>
                          </div>
                          <div>{renderActionBadges(item.actions)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Desktop Visitor Records Table (>= sm) */}
                  {!isCollapsed && (
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left text-xs sm:text-sm border-collapse">
                        <thead className="bg-white text-slate-500 text-[11px] uppercase tracking-wider font-bold border-b border-slate-100">
                          <tr>
                            <th className="py-2.5 px-4">Visitor Name</th>
                            <th className="py-2.5 px-4">Phone Number</th>
                            <th className="py-2.5 px-4">Lead Actions</th>
                            <th className="py-2.5 px-4 text-right">Date & Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {group.records.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70 transition">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2.5">
                                  <div
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                                      item.isAuthenticated
                                        ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                                        : "bg-slate-100 text-slate-500 border border-slate-200"
                                    }`}
                                  >
                                    {item.isAuthenticated
                                      ? (item.userName || "U").slice(0, 2).toUpperCase()
                                      : "G"}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                                        {item.userName || "Guest"}
                                      </span>
                                      {item.isAuthenticated ? (
                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-[#d1fae5]">
                                          <ShieldCheck size={10} /> User
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">
                                          <UserX size={10} /> Guest
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-mono truncate block max-w-[160px]">
                                      {item.visitorId}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3 px-4">
                                {item.userPhone ? (
                                  <div className="flex items-center gap-1.5 text-xs">
                                    <Phone size={12} className="text-[#0f5c3e] shrink-0" />
                                    <a
                                      href={`tel:${item.userPhone}`}
                                      className="font-mono text-emerald-800 font-bold hover:underline"
                                    >
                                      {item.userPhone}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyToClipboard(item.userPhone, item.id)
                                      }
                                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                                      title="Copy phone number"
                                    >
                                      {copiedId === item.id ? (
                                        <Check size={12} className="text-emerald-600" />
                                      ) : (
                                        <Copy size={12} />
                                      )}
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">—</span>
                                )}
                              </td>

                              <td className="py-3 px-4">
                                {renderActionBadges(item.actions)}
                              </td>

                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="text-xs font-semibold text-slate-700">
                                  {getRelativeTime(item.visitedAt)}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {formatFullDate(item.visitedAt)}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Flat All-Leads Mode */}
      {viewMode === "table" && (
        <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-xs">
          {/* Mobile Flat List View (< sm) */}
          <div className="sm:hidden divide-y divide-slate-100 px-3">
            {loading ? (
              <div className="py-8 text-center text-slate-400">
                <RefreshCw size={22} className="animate-spin mx-auto text-[#0f5c3e] mb-2" />
                <span className="text-xs">Loading visitor leads...</span>
              </div>
            ) : filteredVisits.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <Users size={28} className="mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-700 text-sm m-0">
                  No visitor records match your filters
                </p>
              </div>
            ) : (
              filteredVisits.map((item) => (
                <div key={item.id} className="py-2.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-xs truncate">
                        {item.userName || "Guest"}
                      </div>
                      <Link
                        to={`/listing/${item.listingId}`}
                        target="_blank"
                        className="text-[11px] font-semibold text-[#0f5c3e] hover:underline flex items-center gap-1 truncate mt-0.5"
                      >
                        <span className="truncate">{item.listingName}</span>
                        <ExternalLink size={10} className="shrink-0 text-slate-400" />
                      </Link>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold whitespace-nowrap shrink-0">
                      {getRelativeTime(item.visitedAt)}
                    </span>
                  </div>

                  {item.userPhone && (
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Phone size={10} className="text-[#0f5c3e] shrink-0" />
                      <a
                        href={`tel:${item.userPhone}`}
                        className="font-mono text-emerald-800 font-semibold hover:underline"
                      >
                        {item.userPhone}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(item.userPhone, item.id)}
                        className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check size={11} className="text-emerald-600" />
                        ) : (
                          <Copy size={11} />
                        )}
                      </button>
                    </div>
                  )}

                  <div>{renderActionBadges(item.actions)}</div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (>= sm) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-slate-50/80 text-slate-600 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Visitor / Contact</th>
                  <th className="py-3 px-4">Listing</th>
                  <th className="py-3 px-4">Lead Actions</th>
                  <th className="py-3 px-4 text-right">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      <RefreshCw size={24} className="animate-spin mx-auto text-[#0f5c3e] mb-2" />
                      <span className="text-xs">Loading visitor leads...</span>
                    </td>
                  </tr>
                ) : filteredVisits.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400">
                      <Users size={32} className="mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-700 text-sm">
                        No visitor records match your filters
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredVisits.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">
                          {item.userName || "Guest"}
                        </div>
                        {item.userPhone ? (
                          <div className="flex items-center gap-1.5 text-xs mt-0.5">
                            <Phone size={11} className="text-[#0f5c3e]" />
                            <a
                              href={`tel:${item.userPhone}`}
                              className="font-mono text-emerald-800 font-semibold hover:underline"
                            >
                              {item.userPhone}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.userPhone, item.id)}
                              className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              {copiedId === item.id ? (
                                <Check size={11} className="text-emerald-600" />
                              ) : (
                                <Copy size={11} />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-mono">
                            {item.visitorId?.slice(0, 16)}...
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <Link
                          to={`/listing/${item.listingId}`}
                          target="_blank"
                          className="font-bold text-slate-900 hover:text-[#0f5c3e] transition text-xs sm:text-sm flex items-center gap-1"
                        >
                          <span>{item.listingName}</span>
                          <ExternalLink size={12} className="text-slate-400 shrink-0" />
                        </Link>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ID: {item.listingId}
                        </span>
                      </td>

                      <td className="py-3 px-4">{renderActionBadges(item.actions)}</td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1 text-xs text-slate-600 font-medium">
                          <Clock size={12} className="text-slate-400" />
                          <span>{getRelativeTime(item.visitedAt)}</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatFullDate(item.visitedAt)}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Journey Lookup Mode */}
      {viewMode === "journey" && (
        <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4 sm:space-y-5">
          <form
            onSubmit={handleJourneySearch}
            className="p-0 bg-transparent border-0 sm:p-4 sm:rounded-2xl sm:bg-slate-50 sm:border sm:border-slate-200/80 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3"
          >
            <div className="relative flex-1 w-full">
              <Search
                size={15}
                className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 sm:w-4 sm:h-4"
              />
              <input
                type="text"
                value={journeyQuery}
                onChange={(e) => setJourneyQuery(e.target.value)}
                placeholder="Enter Visitor Phone, UID, or Token..."
                className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-slate-50 sm:bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition"
              />
            </div>
            <button
              type="submit"
              disabled={journeyLoading || !journeyQuery.trim()}
              className="w-full sm:w-auto px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {journeyLoading ? "Searching..." : "Lookup Journey"}
            </button>
          </form>

          {journeyLoading ? (
            <div className="py-8 sm:py-12 text-center text-slate-400">
              <RefreshCw size={22} className="animate-spin mx-auto text-[#0f5c3e] mb-2 sm:w-6 sm:h-6" />
              <span className="text-xs">Finding all listings visited by this user...</span>
            </div>
          ) : journeyResults.length > 0 ? (
            <div className="space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-semibold px-0.5 sm:px-1">
                <span>Found {journeyResults.length} visited listings</span>
                <button
                  type="button"
                  onClick={() =>
                    exportLeadsToCsv(journeyResults, `needmet-journey-${journeyQuery}`)
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-[#e8f5ee] text-[#0f5c3e] font-bold cursor-pointer"
                >
                  <Download size={12} />
                  <span>Export CSV</span>
                </button>
              </div>
              <div className="divide-y divide-slate-100 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-3.5">
                {journeyResults.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 sm:p-4 sm:rounded-2xl border-0 sm:border sm:border-slate-200/80 bg-transparent sm:bg-white sm:shadow-2xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/listing/${item.listingId}`}
                          target="_blank"
                          className="font-bold text-slate-900 hover:text-[#0f5c3e] text-xs sm:text-sm flex items-center gap-1.5"
                        >
                          <span className="truncate">{item.listingName}</span>
                          <ExternalLink size={12} className="text-slate-400 shrink-0" />
                        </Link>
                        <span className="text-[11px] sm:text-xs text-slate-400 font-mono block truncate">
                          ID: {item.listingId}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                        <Clock size={11} />
                        {getRelativeTime(item.visitedAt)}
                      </span>
                    </div>
                    <div className="sm:pt-2 sm:border-t sm:border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <span className="hidden sm:inline text-xs text-slate-500 font-medium">Actions:</span>
                      {renderActionBadges(item.actions)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : journeyQuery.trim() ? (
            <div className="py-8 sm:py-12 text-center text-slate-400 sm:bg-slate-50/50 sm:rounded-2xl sm:border sm:border-dashed sm:border-slate-200">
              <Users size={28} className="mx-auto text-slate-300 mb-2 sm:w-8 sm:h-8" />
              <p className="font-semibold text-slate-700 text-sm m-0">No records match this query</p>
            </div>
          ) : (
            <div className="py-8 sm:py-12 text-center text-slate-400 sm:bg-slate-50/50 sm:rounded-2xl sm:border sm:border-dashed sm:border-slate-200">
              <Search size={28} className="mx-auto text-slate-300 mb-2 sm:w-8 sm:h-8" />
              <p className="font-semibold text-slate-700 text-sm m-0">Lookup any visitor</p>
              <p className="text-xs text-slate-400 mt-1">
                Enter a visitor&apos;s phone number, UID, or visitor token to inspect their full journey.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
