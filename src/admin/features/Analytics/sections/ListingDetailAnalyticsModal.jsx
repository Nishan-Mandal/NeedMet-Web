import React from "react";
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
} from "lucide-react";
import {
  formatNumber,
  formatPercent,
  formatCompactNumber,
} from "../utils/analyticsFormatters";
import DonutPieChart from "../components/DonutPieChart";
import InteractiveBarPlot from "../components/InteractiveBarPlot";

export default function ListingDetailAnalyticsModal({
  listing,
  isOpen,
  onClose,
  timeRange = "30d",
}) {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 space-y-6 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
              <Store size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold font-heading text-slate-900 m-0">
                  {listing.name}
                </h2>
                {listing.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5ee] text-[#0f5c3e] border border-[#d1fae5]">
                    <ShieldCheck size={11} /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {listing.category}
                </span>
                <span>•</span>
                <span className="truncate max-w-xs">{listing.address}</span>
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
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 4 Single-Listing Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Page Views
            </span>
            <span className="text-xl font-extrabold font-heading text-slate-900 mt-0.5 block">
              {formatCompactNumber(listing.views)}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/60">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block flex items-center gap-1">
              <Phone size={11} /> Phone Calls
            </span>
            <span className="text-xl font-extrabold font-heading text-emerald-950 mt-0.5 block">
              {formatNumber(listing.phoneClicks)}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-green-50/70 border border-green-200/60">
            <span className="text-[11px] font-bold text-green-700 uppercase tracking-wider block flex items-center gap-1">
              <MessageSquare size={11} /> WhatsApp
            </span>
            <span className="text-xl font-extrabold font-heading text-green-950 mt-0.5 block">
              {formatNumber(listing.whatsappClicks)}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/60">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block flex items-center gap-1">
              <Navigation size={11} /> Directions
            </span>
            <span className="text-xl font-extrabold font-heading text-blue-950 mt-0.5 block">
              {formatNumber(listing.directionsClicks)}
            </span>
          </div>
        </div>

        {/* Lead Conversion Rate Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-slate-50 border border-emerald-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <TrendingUp size={14} />
              <span>Overall Lead Conversion Rate</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 m-0">
              {listing.totalLeads} total inquiries generated from {listing.views} views in {timeRange}.
            </p>
          </div>
          <span className="text-2xl font-black font-heading text-emerald-700">
            {formatPercent(listing.conversionRate)}
          </span>
        </div>

        {/* Interactive Daily Timeline Activity Plot */}
        {listing.dailyTrends?.length > 0 && (
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <BarChart2 size={15} className="text-emerald-700" />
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

        {/* Outbound Breakdown Donut & Traffic Channels Donut */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Outbounds Donut */}
          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider m-0">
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
          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider m-0 flex items-center gap-1.5">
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
        </div>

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
