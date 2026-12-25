import React from "react";
import {
  Eye,
  Search,
  MousePointerClick,
  Clock,
  PhoneCall,
  TrendingUp,
  BarChart2,
  Compass,
  Phone,
  MessageSquare,
  Navigation,
  Globe,
} from "lucide-react";
import KpiCard from "../../../Components/KpiCard";
import DonutPieChart from "../components/DonutPieChart";
import InteractiveBarPlot from "../components/InteractiveBarPlot";
import TimeRangePills from "../components/TimeRangePills";
import useSectionAnalytics from "../hooks/useSectionAnalytics";
import {
  formatCompactNumber,
  formatNumber,
  formatPercent,
  formatDuration,
  formatGrowth,
} from "../utils/analyticsFormatters";
import SearchPerformanceSection from "./SearchPerformanceSection";
import TrafficOverviewSection from "./TrafficOverviewSection";
import ListingLeaderboardSection from "./ListingLeaderboardSection";
import ListingWiseAnalyticsSection from "./ListingWiseAnalyticsSection";

function buildTrend(growth) {
  const formatted = formatGrowth(growth);
  if (!formatted) return undefined;
  const num = Number(growth);
  return {
    value: formatted,
    direction: num > 0 ? "up" : num < 0 ? "down" : "neutral",
  };
}

function getChannelIcon(iconName) {
  switch (iconName) {
    case "phone":
      return Phone;
    case "message-circle":
      return MessageSquare;
    case "map-pin":
      return Navigation;
    case "globe":
      return Globe;
    default:
      return Phone;
  }
}

/**
 * Viewer Analytics Dashboard (Count-Based Analytics Only)
 * Houses all aggregate, count-based, and performance metrics with per-section 7D/30D/90D controls.
 * Strictly excludes individual visitor personal information (PII).
 */
export default function ViewerAnalyticsView({ analytics, timeRange = "30d" }) {
  const kpiSection = useSectionAnalytics(timeRange, analytics);
  const searchSection = useSectionAnalytics(timeRange, analytics);
  const trafficSection = useSectionAnalytics(timeRange, analytics);
  const leadMixSection = useSectionAnalytics(timeRange, analytics);
  const leadTrendSection = useSectionAnalytics(timeRange, analytics);
  const leaderboardSection = useSectionAnalytics(timeRange, analytics);
  const explorerSection = useSectionAnalytics(timeRange, analytics);

  // 1. KPI Data
  const kpiOverview = kpiSection.data?.overview || {};
  const kpiTraffic = kpiSection.data?.traffic || {};
  const kpiMobile = (kpiTraffic.devices || []).find((d) =>
    d.type?.toLowerCase().includes("mobile")
  );
  const kpiConvRate =
    kpiOverview.totalViews > 0
      ? (kpiOverview.totalLeads || 0) / kpiOverview.totalViews
      : 0;

  // 2. Lead Channel Mix Data (Count-based)
  const leadBreakdown = leadMixSection.data?.engagement?.leadBreakdown || [];
  const breakdownTotal = leadBreakdown.reduce(
    (sum, item) => sum + (Number(item.count) || 0),
    0
  );
  const leadChartData = leadBreakdown.map((item) => ({
    label: item.action,
    value: item.count,
    percentage:
      breakdownTotal > 0
        ? Number(((item.count / breakdownTotal) * 100).toFixed(1))
        : 0,
    color: item.color,
  }));

  // 3. Daily Views vs. Leads Trend Data (Count-based)
  const dailyLeadTrends = leadTrendSection.data?.engagement?.dailyLeadTrends || [];
  const trendOverview = leadTrendSection.data?.overview || {};
  const trendConvRate =
    trendOverview.totalViews > 0
      ? (trendOverview.totalLeads || 0) / trendOverview.totalViews
      : 0;

  return (
    <div className="space-y-6">
      {/* Tier 1: Priority Count-Based KPIs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 m-0">
              Key Performance Indicators
            </h2>
            <p className="text-xs text-slate-500 m-0">
              High-priority reach, search, engagement, and conversion counts
            </p>
          </div>
          <TimeRangePills
            value={kpiSection.range}
            onChange={kpiSection.setRange}
            size="sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
          <KpiCard
            title="Total Listing Views"
            value={formatCompactNumber(kpiOverview.totalViews)}
            icon={Eye}
            variant="emerald"
            trend={buildTrend(kpiOverview.viewsGrowth)}
            subtitle="Directory page views"
          />

          <KpiCard
            title="Search Inquiries"
            value={formatCompactNumber(kpiOverview.totalSearches)}
            icon={Search}
            variant="blue"
            trend={buildTrend(kpiOverview.searchesGrowth)}
            subtitle="Algolia search queries"
          />

          <KpiCard
            title="Search CTR"
            value={formatPercent(kpiOverview.searchCtr)}
            icon={MousePointerClick}
            variant="purple"
            trend={buildTrend(kpiOverview.ctrGrowth)}
            subtitle="Clicks per search"
          />

          <KpiCard
            title="Avg. Engagement"
            value={formatDuration(kpiOverview.avgEngagementTime)}
            icon={Clock}
            variant="teal"
            badgeText={kpiMobile ? `${kpiMobile.percentage}% Mobile` : undefined}
            subtitle="Active session time"
          />

          <KpiCard
            title="Outbound Leads"
            value={formatCompactNumber(kpiOverview.totalLeads)}
            icon={PhoneCall}
            variant="primary"
            trend={buildTrend(kpiOverview.leadsGrowth)}
            subtitle="Total lead clicks"
          />

          <KpiCard
            title="Lead Conv. Rate"
            value={formatPercent(kpiConvRate)}
            icon={TrendingUp}
            variant="amber"
            subtitle="Views to lead clicks"
          />
        </div>
      </div>

      {/* Tier 2: Search Discovery & Unmet Demand */}
      <SearchPerformanceSection
        search={searchSection.data?.search}
        timeRange={searchSection.range}
        onTimeRangeChange={searchSection.setRange}
      />

      {/* Tier 2: Traffic Acquisition, Devices & Geography */}
      <TrafficOverviewSection
        traffic={trafficSection.data?.traffic}
        timeRange={trafficSection.range}
        onTimeRangeChange={trafficSection.setRange}
      />

      {/* Tier 2: Aggregate Lead Channel Mix & Views-vs-Leads Trend (Count-Based) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 text-[#0f5c3e]">
                <Compass size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  Outbound Action Counts
                </h3>
                <p className="text-xs text-slate-500 m-0">
                  Aggregate click distribution
                </p>
              </div>
            </div>
            <TimeRangePills
              value={leadMixSection.range}
              onChange={leadMixSection.setRange}
              size="xs"
            />
          </div>

          <DonutPieChart
            data={leadChartData}
            size={170}
            strokeWidth={24}
            centerLabel="Leads"
            centerValue={formatCompactNumber(breakdownTotal)}
            centerSubtext="Total Actions"
            showLegend={false}
          />

          <div className="grid grid-cols-2 gap-2.5">
            {leadBreakdown.map((lead, idx) => {
              const Icon = getChannelIcon(lead.icon);
              const pct =
                breakdownTotal > 0
                  ? Math.round((lead.count / breakdownTotal) * 100)
                  : 0;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 flex items-center gap-2.5"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: `${lead.color}18`,
                      color: lead.color,
                    }}
                  >
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                      {lead.action}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold font-heading text-slate-900">
                        {formatNumber(lead.count)}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {pct}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 mb-4 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-[#0f5c3e]">
                  <BarChart2 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 m-0">
                    Views vs. Lead Conversion Trend
                  </h3>
                  <p className="text-xs text-slate-500 m-0">
                    Daily listing views compared against outbound lead clicks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {formatPercent(trendConvRate)} Conv.
                </span>
                <TimeRangePills
                  value={leadTrendSection.range}
                  onChange={leadTrendSection.setRange}
                  size="xs"
                />
              </div>
            </div>

            <InteractiveBarPlot
              data={dailyLeadTrends}
              series1Key="views"
              series1Label="Listing Views"
              series1Color="#94a3b8"
              series2Key="leads"
              series2Label="Outbound Leads"
              series2Color="#0f5c3e"
              ratioLabel="Conv."
              height={220}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 mt-4 flex items-center justify-between">
            <span>Aggregated across active directory listings</span>
            <span className="font-semibold text-slate-600 uppercase">
              Window: {leadTrendSection.range}
            </span>
          </div>
        </div>
      </div>

      {/* Tier 3: Top Performers & Optimization Candidates (Count-Based) */}
      <ListingLeaderboardSection
        engagement={leaderboardSection.data?.engagement}
        showActionCards={false}
        timeRange={leaderboardSection.range}
        onTimeRangeChange={leaderboardSection.setRange}
        hideVisitorsTab={true}
      />

      {/* Tier 3: Listing-Wise Count Performance Explorer */}
      <ListingWiseAnalyticsSection
        listings={explorerSection.data?.engagement?.listings || []}
        timeRange={explorerSection.range}
        onTimeRangeChange={explorerSection.setRange}
        hideVisitorsTab={true}
      />
    </div>
  );
}
