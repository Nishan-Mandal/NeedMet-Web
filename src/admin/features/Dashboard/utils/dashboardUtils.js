/**
 * Dashboard feature utilities & formatting helpers
 */

export const formatMetricValue = (value) => {
  if (value === null || value === undefined || value === "—") return "—";
  if (typeof value === "number") {
    return value.toLocaleString();
  }
  return String(value);
};

export const formatActivityTimestamp = (timestamp) => {
  if (!timestamp) return "Recent";
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "Recent";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Recent";
  }
};
