import React, { useState } from "react";

/**
 * Lightweight, 100% Native SVG Grouped Bar Plot with Y-Axis Grids, Hover Guidelines & Tooltip
 */
export default function InteractiveBarPlot({
  data = [],
  series1Key = "searches",
  series1Label = "Searches",
  series1Color = "#3b82f6",
  series2Key = "clicks",
  series2Label = "Clicks",
  series2Color = "#10b981",
  height = 190,
  className = "",
  showLegend = true,
  ratioLabel = "CTR",
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-44 text-xs text-slate-400">
        No trend data available
      </div>
    );
  }

  // Calculate maximum value across both series for scale
  const hasSeries2 = Boolean(series2Key);
  const maxVal = Math.max(
    ...data.map((d) => Math.max(Number(d[series1Key]) || 0, hasSeries2 ? Number(d[series2Key]) || 0 : 0)),
    10
  );

  // Round maxVal up to pleasant multiple
  const yTicksCount = 4;
  const niceMax = Math.ceil(maxVal / 50) * 50 || 100;
  const yTicks = Array.from({ length: yTicksCount + 1 }, (_, i) => Math.round((niceMax / yTicksCount) * i)).reverse();

  // SVG Dimensions
  const svgWidth = 600;
  const svgHeight = height;
  const paddingLeft = 46;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 28;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const bandWidth = chartWidth / data.length;
  const barWidth = hasSeries2 ? Math.min(18, (bandWidth - 14) / 2) : Math.min(26, bandWidth - 16);

  const hoveredItem = hoveredIndex != null ? data[hoveredIndex] : null;
  const labelStep = data.length > 12 ? Math.ceil(data.length / 8) : data.length > 8 ? 2 : 1;

  return (
    <div className={`space-y-2 w-full ${className}`}>
      {/* Top Legend and Hover/Tap Information Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 text-xs pb-1">
        {showLegend && (
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs shrink-0" style={{ backgroundColor: series1Color }} />
              {series1Label}
            </span>
            {hasSeries2 && (
              <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs shrink-0" style={{ backgroundColor: series2Color }} />
                {series2Label}
              </span>
            )}
          </div>
        )}

        {/* Hover / Tap Readout Pill */}
        <div className="min-h-6 flex items-center">
          {hoveredItem ? (
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 px-2.5 py-1 sm:py-0.5 rounded-lg sm:rounded-full bg-slate-900 text-white text-[11px] font-medium shadow-xs animate-in fade-in duration-150">
              <span className="font-bold text-slate-300">
                {hoveredItem.date || hoveredItem.day || hoveredItem.label}:
              </span>
              <span style={{ color: series1Color }}>
                {series1Label}: {hoveredItem[series1Key]?.toLocaleString("en-IN")}
              </span>
              {hasSeries2 && (
                <>
                  <span className="text-slate-500">•</span>
                  <span style={{ color: series2Color }}>
                    {series2Label}: {hoveredItem[series2Key]?.toLocaleString("en-IN")}
                  </span>
                  {hoveredItem[series1Key] > 0 && (
                    <span className="text-emerald-400 font-bold">
                      ({ratioLabel}: {((hoveredItem[series2Key] / hoveredItem[series1Key]) * 100).toFixed(1)}%)
                    </span>
                  )}
                </>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-slate-400 italic">
              <span className="sm:hidden">Tap any bar for exact metrics</span>
              <span className="hidden sm:inline">Hover over any column for exact metrics</span>
            </span>
          )}
        </div>
      </div>

      {/* SVG Canvas (horizontally scrollable on narrow screens to keep labels legible) */}
      <div className="w-full overflow-x-auto no-scrollbar -mx-1 px-1">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[440px] sm:min-w-0 h-auto overflow-visible select-none"
        >
          {/* Horizontal Grid lines & Y-Axis Labels */}
          {yTicks.map((tick, idx) => {
            const y = paddingTop + (idx / yTicksCount) * chartHeight;
            return (
              <g key={idx}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="600"
                  fill="#94a3b8"
                  fontFamily="monospace"
                >
                  {tick.toLocaleString("en-IN")}
                </text>
              </g>
            );
          })}

          {/* Columns and Bars */}
          {data.map((item, idx) => {
            const centerX = paddingLeft + idx * bandWidth + bandWidth / 2;
            const isHovered = hoveredIndex === idx;

            const val1 = Number(item[series1Key]) || 0;
            const h1 = (val1 / niceMax) * chartHeight;
            const y1 = paddingTop + chartHeight - h1;

            let val2 = 0;
            let h2 = 0;
            let y2 = 0;
            if (hasSeries2) {
              val2 = Number(item[series2Key]) || 0;
              h2 = (val2 / niceMax) * chartHeight;
              y2 = paddingTop + chartHeight - h2;
            }

            const bar1X = hasSeries2 ? centerX - barWidth - 1.5 : centerX - barWidth / 2;
            const bar2X = centerX + 1.5;

            const showXLabel =
              isHovered || idx % labelStep === 0 || idx === data.length - 1;

            return (
              <g
                key={idx}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex((prev) => (prev === idx ? null : idx))}
              >
                {/* Column Hover Highlight */}
                {isHovered && (
                  <rect
                    x={paddingLeft + idx * bandWidth}
                    y={paddingTop}
                    width={bandWidth}
                    height={chartHeight}
                    fill="#f1f5f9"
                    opacity="0.8"
                    rx="6"
                  />
                )}

                {/* Vertical Guideline */}
                {isHovered && (
                  <line
                    x1={centerX}
                    y1={paddingTop}
                    x2={centerX}
                    y2={paddingTop + chartHeight}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Series 1 Bar */}
                <rect
                  x={bar1X}
                  y={y1}
                  width={barWidth}
                  height={Math.max(2, h1)}
                  rx="3"
                  fill={series1Color}
                  className="transition-all duration-200"
                  style={{
                    opacity: hoveredIndex == null || isHovered ? 1 : 0.45,
                    filter: isHovered ? "drop-shadow(0 2px 4px rgba(0,0,0,0.15))" : "none",
                  }}
                />

                {/* Series 2 Bar */}
                {hasSeries2 && (
                  <rect
                    x={bar2X}
                    y={y2}
                    width={barWidth}
                    height={Math.max(2, h2)}
                    rx="3"
                    fill={series2Color}
                    className="transition-all duration-200"
                    style={{
                      opacity: hoveredIndex == null || isHovered ? 1 : 0.45,
                      filter: isHovered ? "drop-shadow(0 2px 4px rgba(0,0,0,0.15))" : "none",
                    }}
                  />
                )}

                {/* X-Axis Label */}
                {showXLabel && (
                  <text
                    x={centerX}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isHovered ? "700" : "500"}
                    fill={isHovered ? "#0f172a" : "#64748b"}
                  >
                    {item.date || item.day || item.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
