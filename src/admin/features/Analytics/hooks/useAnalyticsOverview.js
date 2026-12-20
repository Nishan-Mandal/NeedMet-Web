import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAnalyticsData } from "../services/analyticsService";

export function useAnalyticsOverview({ enabled = true } = {}) {
  const [timeRange, setTimeRange] = useState("30d"); // "7d" | "30d" | "90d"
  const queryClient = useQueryClient();

  const {
    data,
    isLoading: loading,
    isFetching: refreshing,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminAnalytics", timeRange],
    queryFn: () => fetchAnalyticsData(timeRange),
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes fresh
    gcTime: 30 * 60 * 1000,
    retry: false,
  });

  const refresh = useCallback(async () => {
    const freshData = await fetchAnalyticsData(timeRange, { forceRefresh: true });
    queryClient.setQueryData(["adminAnalytics", timeRange], freshData);
    return freshData;
  }, [queryClient, timeRange]);

  return {
    timeRange,
    setTimeRange,
    analytics: data,
    loading,
    refreshing,
    error: error?.message || null,
    refresh: enabled ? refresh : refetch,
  };
}

export default useAnalyticsOverview;
