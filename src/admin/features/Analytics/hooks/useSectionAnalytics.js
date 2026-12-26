import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAnalyticsData } from "../services/analyticsService";
import {
  ANALYTICS_STALE_TIME_MS,
  ANALYTICS_GC_TIME_MS,
  getAnalyticsQueryKey,
} from "./useAnalyticsOverview";

/**
 * Independent per-subsection analytics hook backed by TanStack Query caching.
 * - Each subsection maintains its own 7D / 30D / 90D range state.
 * - Responses are cached by ["adminAnalytics", range] so:
 *   1. Subsections sharing the same initial range deduplicate to 1 request.
 *   2. Changing one section's filter only fetches that range (never other sections).
 *   3. Switching back to a previously loaded range serves instantly from cache.
 * - Passes AbortSignal to cancel outdated in-flight requests and prevent race conditions.
 * - Preserves previous data while refreshing via placeholderData.
 */
export function useSectionAnalytics(defaultRange = "30d") {
  const [range, setRangeState] = useState(defaultRange);
  const queryClient = useQueryClient();
  const queryKey = getAnalyticsQueryKey(range);

  const setRange = useCallback((nextRange) => {
    setRangeState((prev) => (prev === nextRange ? prev : nextRange));
  }, []);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchAnalyticsData(range, { signal }),
    staleTime: ANALYTICS_STALE_TIME_MS,
    gcTime: ANALYTICS_GC_TIME_MS,
    retry: false,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });

  const retry = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: getAnalyticsQueryKey(range) });
    return refetch();
  }, [queryClient, range, refetch]);

  return {
    range,
    setRange,
    data,
    isLoading,
    isFetching,
    error: error?.message || null,
    retry,
  };
}

export default useSectionAnalytics;
