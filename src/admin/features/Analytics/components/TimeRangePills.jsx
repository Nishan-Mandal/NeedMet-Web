import React from "react";

const RANGES = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

/**
 * Compact 7D / 30D / 90D segmented time range switcher for individual sections and cards.
 */
export default function TimeRangePills({
  value = "30d",
  onChange,
  size = "sm", // "xs" | "sm"
  className = "",
}) {
  return (
    <div
      className={`inline-flex items-center p-0.5 bg-slate-100/90 border border-slate-200/70 rounded-lg shrink-0 ${className}`}
      role="group"
      aria-label="Time range selector"
    >
      {RANGES.map((r) => {
        const active = value === r.id;
        return (
          <button
            key={r.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange?.(r.id);
            }}
            className={`rounded-md font-bold transition cursor-pointer ${
              size === "xs"
                ? "px-2 py-1 sm:py-0.5 text-[10px]"
                : "px-2 sm:px-2.5 py-1 text-[11px]"
            } ${
              active
                ? "bg-white text-[#0f5c3e] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {r.label}
          </button>
        );
      })}
    </div>
  );
}
