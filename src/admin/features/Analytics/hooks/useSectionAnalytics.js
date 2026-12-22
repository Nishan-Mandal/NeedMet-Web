import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalyticsData } from "../services/analyticsService";

/**
 * Per-section time range hook that defaults to the global timeRange
 * and uses TanStack Query caching when a section overrides its own 7D/30D/90D range.
 */
export function useSectionAnalytics(globalTimeRange = "30d", globalAnalytics = null) {
  const [prevGlobal, setPrevGlobal] = useState(globalTimeRange);
  const [overrideRange, setOverrideRange] = useState(null);

  if (prevGlobal !== globalTimeRange) {
    setPrevGlobal(globalTimeRange);
    setOverrideRange(null);
  }

  const sectionRange = overrideRange || globalTimeRange;
  const isUsingGlobal = sectionRange === globalTimeRange && Boolean(globalAnalytics);

  const { data: fetchedData, isFetching } = useQuery({
    queryKey: ["adminAnalytics", sectionRange],
    queryFn: () => fetchAnalyticsData(sectionRange),
    enabled: !isUsingGlobal,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: false,
  });

  return {
    range: sectionRange,
    setRange: setOverrideRange,
    data: isUsingGlobal ? globalAnalytics : fetchedData || globalAnalytics,
    isFetching: !isUsingGlobal && isFetching,
  };
}

export default useSectionAnalytics;
