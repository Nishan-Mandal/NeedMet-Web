/**
 * Formatting helpers for Admin Analytics & Telemetry Metrics
 */

export function formatCompactNumber(number) {
  if (number == null || isNaN(number)) return "0";
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(number);
}

export function formatNumber(number) {
  if (number == null || isNaN(number)) return "0";
  return new Intl.NumberFormat("en-IN").format(number);
}

export function formatPercent(rate) {
  if (rate == null || isNaN(rate)) return "0%";
  return `${(Number(rate) * 100).toFixed(1)}%`;
}

export function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function formatGrowth(value) {
  if (value == null || isNaN(value)) return null;
  const num = Number(value);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(1)}%`;
}
