import React from "react";
import {
  Eye,
  Search,
  MousePointerClick,
  PhoneCall,
  Clock,
  TrendingUp,
} from "lucide-react";
import {
  formatCompactNumber,
  formatPercent,
  formatDuration,
} from "../utils/analyticsFormatters";

export default function AnalyticsKpiCardsSection({ overview = {} }) {
  const cards = [
    {
      title: "Total Listing Views",
      value: formatCompactNumber(overview.totalViews),
      growth: overview.viewsGrowth,
      icon: Eye,
      accent: "text-emerald-600 bg-emerald-50",
      description: "Organic page views across directory",
    },
    {
      title: "Search Inquiries",
      value: formatCompactNumber(overview.totalSearches),
      growth: overview.searchesGrowth,
      icon: Search,
      accent: "text-blue-600 bg-blue-50",
      description: "Algolia queries executed",
    },
    {
      title: "Search CTR",
      value: formatPercent(overview.searchCtr),
      growth: overview.ctrGrowth,
      icon: MousePointerClick,
      accent: "text-violet-600 bg-violet-50",
      description: "Clicks per search inquiry",
    },
    {
      title: "Outbound Leads",
      value: formatCompactNumber(overview.totalLeads),
      growth: overview.leadsGrowth,
      icon: PhoneCall,
      accent: "text-amber-600 bg-amber-50",
      description: "Phone, WhatsApp & directions clicks",
    },
    {
      title: "Avg Engagement",
      value: formatDuration(overview.avgEngagementTime),
      growth: null,
      icon: Clock,
      accent: "text-teal-600 bg-teal-50",
      description: "Active time on directory",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-heading">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.accent}`}>
                <Icon size={16} />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-heading text-slate-900">
                  {card.value}
                </span>
                {card.growth != null && (
                  <span className="inline-flex items-center text-xs font-bold text-emerald-600">
                    <TrendingUp size={12} className="mr-0.5" />
                    +{card.growth}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 m-0">
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
