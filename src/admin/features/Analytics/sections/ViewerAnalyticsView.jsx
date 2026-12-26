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
import MobileCardCarousel from "../components/MobileCardCarousel";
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
 * Small inline error banner scoped strictly to a single subsection.
 */
function SectionErrorNotice({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
      <span className="truncate">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-950 shrink-0 cursor-pointer"
        >
          Retry
        </button>
      )}
    </div>
  );
}

/**
 * Viewer Analytics Dashboard (Count-Based Analytics Only)
 * Each subsection manages its own independent 7D / 30D / 90D filter backed by TanStack Query caching.
 * Strictly excludes individual visitor personal information (PII).
 */
export default function ViewerAnalyticsView() {
  const kpiSection = useSectionAnalytics("30d");
  const searchSection = useSectionAnalytics("30d");
  const trafficSection = useSectionAnalytics("30d");
  const leadMixSection = useSectionAnalytics("30d");
  const leadTrendSection = useSectionAnalytics("30d");
  const leaderboardSection = useSectionAnalytics("30d");
  const explorerSection = useSectionAnalytics("30d");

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
    <div className="space-y-5 sm:space-y-6">
      {/* Tier 1: Priority Count-Based KPIs (single-card swipeable carousel on mobile) */}
      <section className="space-y-2.5 sm:space-y-3" aria-label="Key Performance Indicators">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 m-0">
              Key Performance Indicators
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 m-0 truncate">
              Metrics for the last{" "}
              {kpiSection.range === "7d"
                ? "7 days"
                : kpiSection.range === "90d"
                ? "90 days"
                : "30 days"}
            </p>
          </div>
          <TimeRangePills
            value={kpiSection.range}
            onChange={kpiSection.setRange}
            loading={kpiSection.isFetching}
            ariaLabel="KPI date range"
          />
        </div>

        <SectionErrorNotice message={kpiSection.error} onRetry={kpiSection.retry} />

        <MobileCardCarousel
          breakpoint="sm"
          desktopGridClassName="sm:grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 sm:gap-4"
          ariaLabel="Key Performance Indicators"
        >
          <KpiCard
            title="Total Listing Views"
            value={formatCompactNumber(kpiOverview.totalViews)}
            icon={Eye}
            variant="primary"
            trend={buildTrend(kpiOverview.viewsGrowth)}
            subtitle="Total page views"
            compactMobile
          />

          <KpiCard
            title="Search Inquiries"
            value={formatCompactNumber(kpiOverview.totalSearches)}
            icon={Search}
            variant="primary"
            trend={buildTrend(kpiOverview.searchesGrowth)}
            subtitle="Search queries"
            compactMobile
          />

          <KpiCard
            title="Search CTR"
            value={formatPercent(kpiOverview.searchCtr)}
            icon={MousePointerClick}
            variant="primary"
            trend={buildTrend(kpiOverview.ctrGrowth)}
            subtitle="Clicks per search"
            compactMobile
          />

          <KpiCard
            title="Avg. Engagement"
            value={formatDuration(kpiOverview.avgEngagementTime)}
            icon={Clock}
            variant="teal"
            badgeText={kpiMobile ? `${kpiMobile.percentage}% Mobile` : undefined}
            subtitle="Avg. visit duration"
            compactMobile
          />

          <KpiCard
            title="Outbound Leads"
            value={formatCompactNumber(kpiOverview.totalLeads)}
            icon={PhoneCall}
            variant="emerald"
            trend={buildTrend(kpiOverview.leadsGrowth)}
            subtitle="Contact clicks"
            compactMobile
          />

          <KpiCard
            title="Lead Conv. Rate"
            value={formatPercent(kpiConvRate)}
            icon={TrendingUp}
            variant="emerald"
            subtitle="View-to-lead rate"
            compactMobile
          />
        </MobileCardCarousel>
      </section>

      {/* Tier 2: Search Discovery & Unmet Demand */}
      <SearchPerformanceSection
        search={searchSection.data?.search}
        timeRange={searchSection.range}
        onTimeRangeChange={searchSection.setRange}
        isFetching={searchSection.isFetching}
        error={searchSection.error}
        onRetry={searchSection.retry}
      />

      {/* Tier 2: Traffic Acquisition, Devices & Geography */}
      <TrafficOverviewSection
        traffic={trafficSection.data?.traffic}
        timeRange={trafficSection.range}
        onTimeRangeChange={trafficSection.setRange}
        isFetching={trafficSection.isFetching}
        error={trafficSection.error}
        onRetry={trafficSection.retry}
      />

      {/* Tier 2: Aggregate Lead Channel Mix & Views-vs-Leads Trend (Count-Based) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between gap-3.5 sm:gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 flex-wrap">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-emerald-50 text-[#0f5c3e] shrink-0">
                  <Compass size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 m-0">
                    Outbound Action Counts
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 m-0">
                    Aggregate click distribution
                  </p>
                </div>
              </div>
              <TimeRangePills
                value={leadMixSection.range}
                onChange={leadMixSection.setRange}
                loading={leadMixSection.isFetching}
                ariaLabel="Outbound action counts date range"
              />
            </div>

            <SectionErrorNotice
              message={leadMixSection.error}
              onRetry={leadMixSection.retry}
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

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-slate-100">
            {leadBreakdown.map((lead, idx) => {
              const Icon = getChannelIcon(lead.icon);
              const pct =
                breakdownTotal > 0
                  ? Math.round((lead.count / breakdownTotal) * 100)
                  : 0;
              return (
                <div key={idx} className="py-1.5 px-1 flex items-center gap-2.5">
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
                    <span className="text-[10.5px] font-semibold text-slate-600 uppercase tracking-wider block truncate">
                      {lead.action}
                    </span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold font-heading text-slate-900">
                        {formatNumber(lead.count)}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-600">
                        {pct}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 flex-wrap">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-emerald-50 text-[#0f5c3e] shrink-0">
                  <BarChart2 size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 m-0">
                    Views vs. Lead Conversion Trend
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 m-0">
                    Daily listing views compared against outbound lead clicks
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {formatPercent(trendConvRate)} Conv.
                </span>
                <TimeRangePills
                  value={leadTrendSection.range}
                  onChange={leadTrendSection.setRange}
                  loading={leadTrendSection.isFetching}
                  ariaLabel="Views vs lead trend date range"
                />
              </div>
            </div>

            <SectionErrorNotice
              message={leadTrendSection.error}
              onRetry={leadTrendSection.retry}
            />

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

          <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-3 sm:mt-4 flex items-center justify-between gap-2">
            <span className="truncate">Aggregated across active directory listings</span>
            <span className="font-semibold text-slate-700 uppercase shrink-0">
              {leadTrendSection.range}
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
        isFetching={leaderboardSection.isFetching}
        error={leaderboardSection.error}
        onRetry={leaderboardSection.retry}
        hideVisitorsTab={true}
      />

      {/* Tier 3: Listing-Wise Count Performance Explorer */}
      <ListingWiseAnalyticsSection
        listings={explorerSection.data?.engagement?.listings || []}
        timeRange={explorerSection.range}
        onTimeRangeChange={explorerSection.setRange}
        isFetching={explorerSection.isFetching}
        error={explorerSection.error}
        onRetry={explorerSection.retry}
        hideVisitorsTab={true}
      />
    </div>
  );
}
