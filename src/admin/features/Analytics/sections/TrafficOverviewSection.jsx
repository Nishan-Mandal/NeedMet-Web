import React from "react";
import { Compass, Smartphone, MapPin } from "lucide-react";
import { formatNumber } from "../utils/analyticsFormatters";
import DonutPieChart from "../components/DonutPieChart";
import MobileCardCarousel from "../components/MobileCardCarousel";
import TimeRangePills from "../components/TimeRangePills";

export default function TrafficOverviewSection({
  traffic = {},
  timeRange = "30d",
  onTimeRangeChange,
  isFetching = false,
  error = null,
  onRetry,
}) {
  const sources = traffic.sources || [];
  const devices = traffic.devices || [];
  const geography = traffic.geography || [];

  // Format data for DonutPieChart components
  const trafficChartData = sources.map((s) => ({
    label: s.name,
    value: s.count,
    percentage: s.percentage,
    color: s.color,
  }));

  const devicePalette = ["#0f5c3e", "#2563eb", "#d97706"];
  const deviceChartData = devices.map((d, idx) => ({
    label: d.type,
    value: d.count,
    percentage: d.percentage,
    color: devicePalette[idx % devicePalette.length],
  }));

  const geoPalette = ["#0f5c3e", "#16a34a", "#2563eb", "#d97706", "#7c3aed"];
  const geoChartData = geography.map((g, idx) => ({
    label: g.city,
    value: g.count,
    percentage: g.percentage,
    color: geoPalette[idx % geoPalette.length],
  }));

  const totalSessions = sources.reduce((acc, s) => acc + (s.count || 0), 0);
  const totalDeviceVisits = devices.reduce((acc, d) => acc + (d.count || 0), 0);
  const totalGeoVisits = geography.reduce((acc, g) => acc + (g.count || 0), 0);

  return (
    <section className="space-y-2.5 sm:space-y-3" aria-label="Audience and Traffic Acquisition">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 m-0">
            Audience & Traffic Acquisition
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-600 m-0 truncate">
            Channel sources, device profiles, and regional clusters
          </p>
        </div>
        {onTimeRangeChange && (
          <TimeRangePills
            value={timeRange}
            onChange={onTimeRangeChange}
            loading={isFetching}
            ariaLabel="Traffic overview date range"
          />
        )}
      </div>

      {error && (
        <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
          <span className="truncate">{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <MobileCardCarousel
        breakpoint="md"
        desktopGridClassName="md:grid md:grid-cols-3 md:gap-6"
        ariaLabel="Audience and traffic overview charts"
      >
      {/* 1. Traffic Sources Donut */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-3 sm:mb-4">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Compass size={15} className="sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Traffic Acquisition
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-600 m-0">
                Discovery channels
              </p>
            </div>
          </div>

          <DonutPieChart
            data={trafficChartData}
            size={180}
            strokeWidth={26}
            centerLabel="Traffic"
            centerValue={totalSessions > 0 ? formatNumber(totalSessions) : undefined}
            centerSubtext="Total Sessions"
            legendLayout="list"
          />
        </div>

        <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-3 sm:mt-4 flex items-center justify-between gap-2">
          <span className="truncate">How visitors found you</span>
          <span className="font-semibold text-slate-700 shrink-0">{sources.length} Channels</span>
        </div>
      </div>

      {/* 2. Device Breakdown Donut */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-3 sm:mb-4">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-violet-50 text-violet-600 shrink-0">
              <Smartphone size={15} className="sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Device Distribution
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">
                Hardware technology profile
              </p>
            </div>
          </div>

          <DonutPieChart
            data={deviceChartData}
            size={180}
            strokeWidth={26}
            centerLabel="Devices"
            centerValue={totalDeviceVisits > 0 ? formatNumber(totalDeviceVisits) : undefined}
            centerSubtext="Total Visits"
            legendLayout="list"
          />
        </div>

        <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-3 sm:mt-4 flex items-center justify-between gap-2">
          <span className="truncate">Phone vs desktop vs tablet</span>
          <span className="font-semibold text-slate-700 shrink-0">{devices.length} Profiles</span>
        </div>
      </div>

      {/* 3. Geographic Distribution Donut */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 mb-3 sm:mb-4">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <MapPin size={15} className="sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 m-0">
                Visitor Geography
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 m-0">
                Top regional clusters
              </p>
            </div>
          </div>

          <DonutPieChart
            data={geoChartData}
            size={180}
            strokeWidth={26}
            centerLabel="Regions"
            centerValue={totalGeoVisits > 0 ? formatNumber(totalGeoVisits) : undefined}
            centerSubtext="Local Clusters"
            legendLayout="list"
          />
        </div>

        <div className="pt-2.5 sm:pt-4 border-t border-slate-100 text-[11px] text-slate-600 mt-3 sm:mt-4 flex items-center justify-between gap-2">
          <span className="truncate">Top visitor locations</span>
          <span className="font-semibold text-slate-700 shrink-0">{geography.length} Regions</span>
        </div>
      </div>
      </MobileCardCarousel>
    </section>
  );
}
