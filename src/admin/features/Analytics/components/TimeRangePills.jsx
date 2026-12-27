import React from "react";
import { Loader2 } from "lucide-react";

const RANGES = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

/**
 * Compact 7D / 30D / 90D segmented time range switcher for individual analytics subsections.
 */
export default function TimeRangePills({
  value = "30d",
  onChange,
  size = "xs", // "xs" | "sm"
  loading = false,
  ariaLabel = "Time range selector",
  className = "",
}) {
  return (
    <div className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}>
      {loading && (
        <Loader2
          size={13}
          aria-label="Loading section data"
          className="animate-spin text-[#0f5c3e] shrink-0"
        />
      )}
      <div
        className="inline-flex items-center p-0.5 bg-slate-100/90 border border-slate-200/70 rounded-lg shrink-0"
        role="group"
        aria-label={ariaLabel}
      >
        {RANGES.map((r) => {
          const active = value === r.id;
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={active}
              onClick={(e) => {
                e.stopPropagation();
                if (!active) onChange?.(r.id);
              }}
              className={`rounded-md font-semibold transition cursor-pointer ${
                size === "xs"
                  ? "px-2.5 py-1 text-[11px]"
                  : "px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs"
              } ${
                active
                  ? "bg-white text-[#0f5c3e] shadow-2xs"
                  : "text-slate-700 hover:text-slate-900"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
