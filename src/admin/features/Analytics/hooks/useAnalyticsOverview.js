import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAnalyticsData } from "../services/analyticsService";

export const ANALYTICS_STALE_TIME_MS = 5 * 60 * 1000;
export const ANALYTICS_GC_TIME_MS = 30 * 60 * 1000;

export function getAnalyticsQueryKey(timeRange = "30d") {
  return ["adminAnalytics", timeRange];
}

/**
 * Bootstrap & status hook for the default 30d Viewer Analytics dataset.
 * Uses TanStack Query deduplication so initial load performs only a single API request
 * shared across all subsections starting on "30d".
 */
export function useAnalyticsOverview({ enabled = true, defaultRange = "30d" } = {}) {
  const queryClient = useQueryClient();
  const queryKey = getAnalyticsQueryKey(defaultRange);

  const {
    data,
    isLoading: loading,
    isFetching: refreshing,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchAnalyticsData(defaultRange, { signal }),
    enabled,
    staleTime: ANALYTICS_STALE_TIME_MS,
    gcTime: ANALYTICS_GC_TIME_MS,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const refresh = useCallback(async () => {
    const freshData = await fetchAnalyticsData(defaultRange, { forceRefresh: true });
    queryClient.setQueryData(getAnalyticsQueryKey(defaultRange), freshData);
    return freshData;
  }, [queryClient, defaultRange]);

  return {
    analytics: data,
    loading,
    refreshing,
    error: error?.message || null,
    refresh: enabled ? refresh : refetch,
  };
}

export default useAnalyticsOverview;
