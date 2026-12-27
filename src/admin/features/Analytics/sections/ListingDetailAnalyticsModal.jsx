import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  X,
  Store,
  Phone,
  MessageSquare,
  Navigation,
  Globe,
  Share2,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Compass,
  BarChart2,
  Users,
  Copy,
  Check,
  Clock,
  RefreshCw,
} from "lucide-react";
import {
  formatNumber,
  formatPercent,
  formatCompactNumber,
} from "../utils/analyticsFormatters";
import DonutPieChart from "../components/DonutPieChart";
import InteractiveBarPlot from "../components/InteractiveBarPlot";
import MobileCardCarousel from "../components/MobileCardCarousel";
import { getVisitsByListing } from "../../../../services/firebase/firestore/visitTrackingService";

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

export default function ListingDetailAnalyticsModal({
  listing,
  isOpen,
  onClose,
  timeRange = "30d",
  hideVisitorsTab = false,
}) {
  const [activeTab, setActiveTab] = useState("overview"); // 'overview' | 'visitors'
  const [copiedId, setCopiedId] = useState(null);

  const listingId = listing?.id || listing?.listingId;

  const {
    data: visitors = [],
    isLoading: loadingVisitors,
    isFetching: refreshingVisitors,
    refetch: refetchVisitors,
  } = useQuery({
    queryKey: ["listingDetailVisitors", listingId],
    queryFn: () => getVisitsByListing(listingId, { limitCount: 50 }),
    enabled: Boolean(isOpen && listingId && !hideVisitorsTab && activeTab === "visitors"),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !listing) return null;

  const outboundData = [
    { label: "Phone Calls", value: listing.phoneClicks, color: "#0f5c3e" },
    { label: "WhatsApp", value: listing.whatsappClicks, color: "#16a34a" },
    { label: "Directions", value: listing.directionsClicks, color: "#2563eb" },
    { label: "Website", value: listing.websiteClicks, color: "#7c3aed" },
    { label: "Shares", value: listing.shares, color: "#f59e0b" },
  ].filter((item) => item.value > 0);

  const trafficData = (listing.trafficSources || []).map((t, i) => ({
    label: t.name,
    percentage: t.percentage,
    value: Math.round((listing.views * t.percentage) / 100),
    color: ["#0f5c3e", "#2563eb", "#3b82f6", "#d97706"][i % 4],
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 space-y-4 sm:space-y-6 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
              <Store size={19} className="sm:w-[22px] sm:h-[22px]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="listing-detail-modal-title"
                  className="text-base sm:text-xl font-bold font-heading text-slate-900 m-0 truncate"
                >
                  {listing.name}
                </h2>
                {listing.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-[#d1fae5]">
                    <ShieldCheck size={11} /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 flex-wrap">
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded-md">
                  {listing.category}
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="truncate max-w-[200px] sm:max-w-xs">{listing.address}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`/listing/${listing.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              title="Open public listing"
            >
              <ExternalLink size={18} />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        {!hideVisitorsTab && (
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#0f5c3e] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 bg-slate-100/80"
              }`}
            >
              <BarChart2 size={14} />
              <span>Overview & Channels</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("visitors")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === "visitors"
                  ? "bg-[#0f5c3e] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 bg-slate-100/80"
              }`}
            >
              <Users size={14} />
              <span>Visitors & Leads</span>
            </button>
          </div>
        )}

        {(hideVisitorsTab || activeTab === "overview") && (
          <div className="space-y-4 sm:space-y-6">
            {/* 4 Single-Listing Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          <div className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-0 sm:border sm:border-slate-200/70">
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Page Views
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-heading text-slate-900 mt-0.5 block">
              {formatCompactNumber(listing.views)}
            </span>
          </div>

          <div className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-emerald-50/70 border-0 sm:border sm:border-emerald-200/60">
            <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
              <Phone size={10} className="sm:w-[11px] sm:h-[11px]" /> Phone Calls
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-heading text-emerald-950 mt-0.5 block">
              {formatNumber(listing.phoneClicks)}
            </span>
          </div>

          <div className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-green-50/70 border-0 sm:border sm:border-green-200/60">
            <span className="text-[10px] sm:text-[11px] font-bold text-green-700 uppercase tracking-wider flex items-center gap-1">
              <MessageSquare size={10} className="sm:w-[11px] sm:h-[11px]" /> WhatsApp
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-heading text-green-950 mt-0.5 block">
              {formatNumber(listing.whatsappClicks)}
            </span>
          </div>

          <div className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-blue-50/70 border-0 sm:border sm:border-blue-200/60">
            <span className="text-[10px] sm:text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1">
              <Navigation size={10} className="sm:w-[11px] sm:h-[11px]" /> Directions
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-heading text-blue-950 mt-0.5 block">
              {formatNumber(listing.directionsClicks)}
            </span>
          </div>
        </div>

        {/* Lead Conversion Rate Banner */}
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-slate-50 border border-emerald-200/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <TrendingUp size={13} className="shrink-0 sm:w-3.5 sm:h-3.5" />
              <span>Overall Lead Conversion Rate</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 m-0">
              {listing.totalLeads} total inquiries from {listing.views} views in {timeRange}.
            </p>
          </div>
          <span className="text-xl sm:text-2xl font-black font-heading text-emerald-700 shrink-0">
            {formatPercent(listing.conversionRate)}
          </span>
        </div>

        {/* Interactive Daily Timeline Activity Plot (flat on mobile, boxed on desktop) */}
        {listing.dailyTrends?.length > 0 && (
          <div className="pt-3 border-t border-slate-100 sm:p-5 sm:rounded-2xl sm:bg-white sm:border sm:border-slate-200/80 space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <BarChart2 size={14} className="text-emerald-700 sm:w-[15px] sm:h-[15px]" />
              <span>Day-by-Day Traffic vs. Inquiry Engagement</span>
            </div>
            <InteractiveBarPlot
              data={listing.dailyTrends}
              series1Key="views"
              series1Label="Views"
              series1Color="#0f5c3e"
              series2Key="leads"
              series2Label="Leads"
              series2Color="#10b981"
              ratioLabel="Conv."
              height={175}
            />
          </div>
        )}

        {/* Outbound Breakdown Donut & Traffic Channels Donut (swipeable carousel on mobile) */}
        <div className="pt-3 border-t border-slate-100 sm:pt-0 sm:border-t-0">
          <MobileCardCarousel
            breakpoint="sm"
            desktopGridClassName="sm:grid sm:grid-cols-2 sm:gap-5"
            ariaLabel="Listing breakdown charts"
          >
            {/* Outbounds Donut */}
            <div className="p-1 sm:p-5 sm:rounded-2xl bg-transparent sm:bg-slate-50/80 border-0 sm:border sm:border-slate-200/70 space-y-3 sm:space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider m-0 text-center sm:text-left">
                Outbound Action Distribution
              </h4>
              <DonutPieChart
                data={outboundData}
                size={150}
                strokeWidth={22}
                centerLabel="Leads"
                centerValue={formatNumber(listing.totalLeads)}
                centerSubtext="Total Inquiries"
                legendLayout="list"
              />
            </div>

            {/* Traffic Sources Donut */}
            <div className="p-1 sm:p-5 sm:rounded-2xl bg-transparent sm:bg-slate-50/80 border-0 sm:border sm:border-slate-200/70 space-y-3 sm:space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider m-0 flex items-center justify-center sm:justify-start gap-1.5">
                <Compass size={14} className="text-slate-500" /> Acquisition Channels
              </h4>
              <DonutPieChart
                data={trafficData}
                size={150}
                strokeWidth={22}
                centerLabel="Channel"
                centerValue="100%"
                centerSubtext="Traffic Share"
                legendLayout="list"
              />
            </div>
          </MobileCardCarousel>
        </div>
      </div>
    )}

    {/* Visitors Tab Content */}
    {!hideVisitorsTab && activeTab === "visitors" && (
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-slate-800 m-0">
              Visitor & Lead Inquiries Log
            </h4>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              Specific users and guests who inspected this listing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!listingId) return;
              refetchVisitors();
            }}
            disabled={loadingVisitors || refreshingVisitors}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={12}
              className={loadingVisitors || refreshingVisitors ? "animate-spin text-[#0f5c3e]" : ""}
            />
            <span>Refresh</span>
          </button>
        </div>

        {loadingVisitors ? (
          <div className="py-12 text-center text-slate-400">
            <RefreshCw size={22} className="animate-spin mx-auto text-[#0f5c3e] mb-2" />
            <span className="text-xs">Fetching real-time visitor records from Firestore...</span>
          </div>
        ) : visitors.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <Users size={28} className="mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700 text-sm">No visitor records found</p>
            <p className="text-xs text-slate-400 mt-1">
              Visits will automatically log here in real-time as users view this business.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3">Visitor</th>
                    <th className="py-2.5 px-3">Contact</th>
                    <th className="py-2.5 px-3">Actions Taken</th>
                    <th className="py-2.5 px-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                              v.isAuthenticated
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {v.isAuthenticated ? (v.userName || "U")[0].toUpperCase() : "G"}
                          </span>
                          <span>{v.userName}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        {v.userPhone ? (
                          <div className="flex items-center gap-1.5 font-mono text-emerald-800 font-semibold">
                            <a href={`tel:${v.userPhone}`} className="hover:underline">
                              {v.userPhone}
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(v.userPhone);
                                setCopiedId(v.id);
                                setTimeout(() => setCopiedId(null), 2000);
                              }}
                              className="text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
                              title="Copy phone"
                            >
                              {copiedId === v.id ? (
                                <Check size={11} className="text-emerald-600" />
                              ) : (
                                <Copy size={11} />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px]">Guest</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          {(v.actions || ["view"]).map((act, i) => (
                            <span
                              key={i}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold capitalize ${
                                act === "phone"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : act === "whatsapp"
                                  ? "bg-[#e8f5ee] text-[#0f5c3e]"
                                  : act === "directions"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {act}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-500 whitespace-nowrap">
                        {getRelativeTime(v.visitedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )}

        {/* Footer */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
