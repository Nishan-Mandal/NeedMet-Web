import React, { useState } from "react";

const DEFAULT_PALETTE = [
  "#0f5c3e", // NeedMet Emerald
  "#16a34a", // Green
  "#2563eb", // Blue
  "#d97706", // Amber
  "#7c3aed", // Violet
  "#e11d48", // Rose
  "#0d9488", // Teal
  "#64748b", // Slate
];

/**
 * Lightweight, 100% Native SVG Donut/Pie Chart with Interactive Center HUD & Legend
 */
export default function DonutPieChart({
  data = [],
  size = 180,
  strokeWidth = 26,
  centerLabel = "Total",
  centerValue,
  centerSubtext = "",
  showLegend = true,
  legendLayout = "grid", // "grid" | "list"
  className = "",
}) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-44 text-xs text-slate-400">
        No data available
      </div>
    );
  }

  // Calculate sum
  const totalValue = data.reduce((acc, d) => acc + (Number(d.value || d.count) || 0), 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Build segments with cumulative offsets
  const { segments } = data.reduce(
    (state, item, index) => {
      const rawVal = Number(item.value || item.count) || 0;
      const pct =
        item.percentage != null
          ? Number(item.percentage)
          : totalValue > 0
          ? (rawVal / totalValue) * 100
          : 0;
      const strokeDasharray = `${(pct / 100) * circumference} ${circumference}`;
      const strokeDashoffset = -((state.offset / 100) * circumference);
      const color = item.color || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];

      return {
        offset: state.offset + pct,
        segments: [
          ...state.segments,
          {
            ...item,
            rawVal,
            pct: Number(pct.toFixed(1)),
            strokeDasharray,
            strokeDashoffset,
            color,
            index,
          },
        ],
      };
    },
    { offset: 0, segments: [] }
  );

  const activeSegment = activeIndex != null ? segments[activeIndex] : null;
  const toggleActiveIndex = (idx) => {
    setActiveIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className={`flex flex-col items-center gap-3 sm:gap-4 w-full ${className}`}>
      {/* Donut SVG with Center HUD */}
      <div
        className="relative flex items-center justify-center shrink-0 w-full max-w-[min(156px,var(--donut-size))] sm:max-w-[var(--donut-size)] aspect-square"
        style={{ "--donut-size": `${size}px` }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90 select-none overflow-visible"
        >
          {/* Subtle background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />

          {/* Slices */}
          {segments.map((seg, idx) => {
            const isHovered = activeIndex === idx;
            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                style={{
                  opacity: activeIndex == null || isHovered ? 1 : 0.45,
                  transformOrigin: `${size / 2}px ${size / 2}px`,
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={() => toggleActiveIndex(idx)}
              />
            );
          })}
        </svg>

        {/* Center Heads-Up Display (HUD) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-5 sm:px-4">
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-tight truncate max-w-[88px] sm:max-w-[110px]">
            {activeSegment ? activeSegment.label || activeSegment.name || activeSegment.type : centerLabel}
          </span>
          <span className="text-lg sm:text-2xl font-black font-heading text-slate-900 leading-none my-0.5">
            {activeSegment ? `${activeSegment.pct}%` : centerValue || totalValue.toLocaleString("en-IN")}
          </span>
          <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium leading-tight max-w-[88px] sm:max-w-none truncate">
            {activeSegment
              ? `${activeSegment.rawVal.toLocaleString("en-IN")} units`
              : centerSubtext || "Total Distribution"}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      {showLegend && (
        <div
          className={
            legendLayout === "grid"
              ? "grid grid-cols-2 gap-x-2 sm:gap-x-3 gap-y-1.5 sm:gap-y-2 w-full text-xs"
              : "flex flex-col gap-0.5 sm:gap-1.5 w-full text-xs"
          }
        >
          {segments.map((seg, idx) => {
            const isHovered = activeIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                className={`flex items-center justify-between gap-2 py-1 px-1.5 sm:p-1.5 sm:px-2 rounded-lg sm:rounded-xl transition text-left cursor-pointer border ${
                  isHovered
                    ? "bg-slate-100/90 border-slate-200 shadow-2xs"
                    : "border-transparent hover:bg-slate-50"
                }`}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={() => toggleActiveIndex(idx)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs transition-transform"
                    style={{
                      backgroundColor: seg.color,
                      transform: isHovered ? "scale(1.3)" : "scale(1)",
                    }}
                  />
                  <span className="text-xs font-semibold text-slate-700 truncate">
                    {seg.label || seg.name || seg.type}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-right">
                  <span className="text-xs font-bold text-slate-900 font-heading">
                    {seg.pct}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
