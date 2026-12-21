import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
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
  Sparkles,
} from "lucide-react";
import {
  getRecentVisits,
  getVisitsByUser,
} from "../../../../services/firebase/firestore/visitTrackingService";

/**
 * Human-readable relative time (e.g. "Just now", "5m ago", "2h ago")
 */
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

export default function UserVisitorActivitySection({ mode = "viewers" }) {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState("all"); // 'all' | 'authenticated' | 'guest'
  const [leadsOnly, setLeadsOnly] = useState(mode === "leads");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("stream"); // 'stream' | 'journey'
  const [userJourneySearch, setUserJourneySearch] = useState("");
  const [userJourneyVisits, setUserJourneyVisits] = useState([]);
  const [journeyLoading, setJourneyLoading] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(null);

  useEffect(() => {
    setLeadsOnly(mode === "leads");
  }, [mode]);

  // Fetch recent visits stream
  const fetchVisits = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await getRecentVisits({ limitCount: 60, filterType });
      setVisits(data);
    } catch (err) {
      console.warn("[UserVisitorActivity] Fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, [filterType]);

  // Execute User Journey search
  const handleJourneySearch = async (e) => {
    e?.preventDefault();
    if (!userJourneySearch.trim()) return;

    setJourneyLoading(true);
    try {
      const results = await getVisitsByUser(userJourneySearch.trim());
      setUserJourneyVisits(results);
    } catch (err) {
      console.warn("[UserJourney] Search error:", err);
    } finally {
      setJourneyLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedPhone(id);
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  // Filter stream by lead actions (when leadsOnly is enabled) and search text
  const filteredVisits = useMemo(() => {
    let list = visits;
    if (leadsOnly) {
      const leadActions = new Set(["phone", "whatsapp", "directions", "website", "share"]);
      list = list.filter(
        (v) => Array.isArray(v.actions) && v.actions.some((a) => leadActions.has(a))
      );
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (v) =>
        (v.userName && v.userName.toLowerCase().includes(q)) ||
        (v.userPhone && v.userPhone.includes(q)) ||
        (v.listingName && v.listingName.toLowerCase().includes(q)) ||
        (v.visitorId && v.visitorId.toLowerCase().includes(q))
    );
  }, [visits, leadsOnly, searchQuery]);

  // Quick action badge renderer
  const renderActionBadges = (actions = []) => {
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
                  title="Clicked phone call"
                >
                  <Phone size={10} /> Call
                </span>
              );
            case "whatsapp":
              return (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-emerald-300"
                  title="Clicked WhatsApp message"
                >
                  <MessageSquare size={10} /> WhatsApp
                </span>
              );
            case "directions":
              return (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                  title="Opened map directions"
                >
                  <Navigation size={10} /> Directions
                </span>
              );
            case "website":
              return (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200"
                  title="Visited external website"
                >
                  <Globe size={10} /> Website
                </span>
              );
            case "share":
              return (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
                  title="Shared listing"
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
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-[#0f5c3e] border border-emerald-100">
              <Users size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold font-heading text-slate-900 m-0">
                  Visitor Activity & Lead Contacts
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  <Sparkles size={10} /> Live Ingestion
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time log of users and guests browsing business listings and converting into leads.
              </p>
            </div>
          </div>
        </div>

        {/* Tab & Refresh Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("stream")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "stream"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Live Feed
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("journey")}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === "journey"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              User Journey Lookup
            </button>
          </div>

          <button
            type="button"
            onClick={() => fetchVisits(true)}
            disabled={refreshing || loading}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer disabled:opacity-50"
            title="Refresh stream"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin text-[#0f5c3e]" : ""} />
          </button>
        </div>
      </div>

      {/* ── TAB 1: LIVE FEED ────────────────────────────────────────── */}
      {activeTab === "stream" && (
        <div className="space-y-4">
          {/* Controls Bar: Segment Tabs + Search Input */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 overflow-x-auto">
              <button
                type="button"
                onClick={() => setFilterType("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  filterType === "all"
                    ? "bg-[#0f5c3e] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Visitors
              </button>
              <button
                type="button"
                onClick={() => setFilterType("authenticated")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  filterType === "authenticated"
                    ? "bg-[#0f5c3e] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck size={13} />
                <span>Registered Users Only</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterType("guest")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  filterType === "guest"
                    ? "bg-[#0f5c3e] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserX size={13} />
                <span>Guests Only</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadsOnly((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  leadsOnly
                    ? "bg-amber-500 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Show only visitors who clicked Call, WhatsApp, Directions, Website, or Share"
              >
                <Phone size={12} />
                <span>Converted Leads Only</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-sm">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by user, phone, or listing..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition"
              />
            </div>
          </div>

          {/* Table Container */}
          <div className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-50/80 text-slate-600 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Visitor / Contact</th>
                    <th className="py-3 px-4">Listing Viewed</th>
                    <th className="py-3 px-4">Lead Actions</th>
                    <th className="py-3 px-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400">
                        <RefreshCw size={24} className="animate-spin mx-auto text-[#0f5c3e] mb-2" />
                        <span className="text-xs">Loading visitor stream from Firestore...</span>
                      </td>
                    </tr>
                  ) : filteredVisits.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400">
                        <Users size={32} className="mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-700 text-sm">No visitor records found</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {searchQuery
                            ? "Try adjusting your search filter."
                            : "Visits will populate here in real-time as users browse listings."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredVisits.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        {/* Visitor Contact */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 select-none ${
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
                                  {item.userName}
                                </span>
                                {item.isAuthenticated && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-[#d1fae5]">
                                    <ShieldCheck size={10} /> User
                                  </span>
                                )}
                              </div>

                              {item.userPhone ? (
                                <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5">
                                  <Phone size={11} className="text-[#0f5c3e] shrink-0" />
                                  <a
                                    href={`tel:${item.userPhone}`}
                                    className="font-mono text-emerald-800 font-semibold hover:underline"
                                    title="Call user directly"
                                  >
                                    {item.userPhone}
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => copyToClipboard(item.userPhone, item.id)}
                                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                                    title="Copy phone"
                                  >
                                    {copiedPhone === item.id ? (
                                      <Check size={12} className="text-emerald-600" />
                                    ) : (
                                      <Copy size={12} />
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-[140px]">
                                  {item.visitorId?.slice(0, 16)}...
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Listing Visited */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/listing/${item.listingId}`}
                              target="_blank"
                              className="font-bold text-slate-900 hover:text-[#0f5c3e] transition truncate max-w-xs text-xs sm:text-sm flex items-center gap-1"
                              title="Open public listing page"
                            >
                              <span>{item.listingName}</span>
                              <ExternalLink size={12} className="shrink-0 text-slate-400" />
                            </Link>
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono block mt-0.5">
                            ID: {item.listingId}
                          </span>
                        </td>

                        {/* Lead Actions */}
                        <td className="py-3 px-4">{renderActionBadges(item.actions)}</td>

                        {/* Time */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1 text-xs text-slate-500 font-medium">
                            <Clock size={12} className="text-slate-400" />
                            <span>{getRelativeTime(item.visitedAt)}</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: USER JOURNEY LOOKUP ──────────────────────────────── */}
      {activeTab === "journey" && (
        <div className="space-y-5">
          {/* Search Card */}
          <form
            onSubmit={handleJourneySearch}
            className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="relative flex-1 w-full">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={userJourneySearch}
                onChange={(e) => setUserJourneySearch(e.target.value)}
                placeholder="Enter User Phone Number, Name, or Auth UID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f5c3e]/20 focus:border-[#0f5c3e] transition"
              />
            </div>
            <button
              type="submit"
              disabled={journeyLoading || !userJourneySearch.trim()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-900/10 transition cursor-pointer disabled:opacity-50"
            >
              {journeyLoading ? "Searching..." : "Lookup Journey"}
            </button>
          </form>

          {/* Results Display */}
          {journeyLoading ? (
            <div className="py-12 text-center text-slate-400">
              <RefreshCw size={24} className="animate-spin mx-auto text-[#0f5c3e] mb-2" />
              <span className="text-xs">Finding all listings browsed by this user...</span>
            </div>
          ) : userJourneyVisits.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
                <span>Found {userJourneyVisits.length} visited listings for this profile</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {userJourneyVisits.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-emerald-300 transition space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/listing/${item.listingId}`}
                          target="_blank"
                          className="font-bold text-slate-900 hover:text-[#0f5c3e] text-sm flex items-center gap-1.5"
                        >
                          <span>{item.listingName}</span>
                          <ExternalLink size={13} className="text-slate-400" />
                        </Link>
                        <span className="text-xs text-slate-400 font-mono">ID: {item.listingId}</span>
                      </div>

                      <div className="text-right text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock size={11} />
                        <span>{getRelativeTime(item.visitedAt)}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">Actions:</span>
                      {renderActionBadges(item.actions)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : userJourneySearch.trim() ? (
            <div className="py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <Users size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 text-sm">No records match this query</p>
              <p className="text-xs text-slate-400 mt-1">
                Ensure the phone number or UID matches what the user used during their browsing session.
              </p>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <Search size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700 text-sm">Lookup any customer</p>
              <p className="text-xs text-slate-400 mt-1">
                Enter a registered customer's phone number or name above to see their entire browsing path.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
