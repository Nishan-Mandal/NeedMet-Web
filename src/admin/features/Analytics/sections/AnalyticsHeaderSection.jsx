import React from "react";
import { Eye, PhoneCall } from "lucide-react";

/**
 * Clean, minimal Analytics page header.
 * Global 7D/30D/90D filters are intentionally removed so each subsection
 * owns an independent date-range selector.
 */
export default function AnalyticsHeaderSection({
  activeDashboard = "viewers",
  onSwitchDashboard,
  isLiveFeed,
}) {
  const tabs = [
    {
      id: "viewers",
      label: "Viewer Analytics",
      icon: Eye,
    },
    {
      id: "leads",
      label: "Listing Leads",
      icon: PhoneCall,
    },
  ];

  const isLeads = activeDashboard === "leads";
  const isHealthy = isLeads || isLiveFeed;

  return (
    <header className="pb-4 border-b border-slate-200/80 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
      {/* Title, subtle status indicator & description */}
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-lg sm:text-xl font-bold font-heading text-slate-900 tracking-tight m-0">
            {isLeads ? "Listing Leads" : "Viewer Analytics"}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              isHealthy
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80"
                : "bg-amber-50 text-amber-800 border border-amber-200/80"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isHealthy ? "bg-emerald-600" : "bg-amber-500"
              }`}
              aria-hidden="true"
            />
            <span>
              {isLeads ? "Live" : isLiveFeed ? "Connected" : "Setup needed"}
              <span className="hidden sm:inline">
                {isLeads
                  ? " · Visitor leads"
                  : isLiveFeed
                  ? " · Traffic & Search"
                  : " · Source access required"}
              </span>
            </span>
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-slate-600 m-0 leading-snug">
          {isLeads
            ? "Track visitor inquiries by listing, filter visits, and export CSV reports."
            : "Count-based listing views, search demand, traffic sources, and performance."}
        </p>
      </div>

      {/* Minimal Tab Switcher */}
      {onSwitchDashboard && (
        <nav
          className="inline-grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl w-full md:w-auto shrink-0"
          role="tablist"
          aria-label="Analytics Dashboard Sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeDashboard === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSwitchDashboard(tab.id)}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap sm:min-w-[156px] ${
                  active
                    ? "bg-[#0f5c3e] text-white shadow-2xs"
                    : "text-slate-700 hover:text-slate-900 hover:bg-white/70"
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
