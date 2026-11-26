import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalyticsData } from "../services/analyticsService";

export function useAnalyticsOverview() {
  const [timeRange, setTimeRange] = useState("30d"); // "7d" | "30d" | "90d"

  const {
    data,
    isLoading: loading,
    isFetching: refreshing,
    error,
    refetch,
  } = useQuery({
    queryKey: ["adminAnalytics", timeRange],
    queryFn: () => fetchAnalyticsData(timeRange),
    staleTime: 5 * 60 * 1000, // 5 minutes fresh
    gcTime: 30 * 60 * 1000,
  });

  return {
    timeRange,
    setTimeRange,
    analytics: data,
    loading,
    refreshing,
    error: error?.message || null,
    refresh: refetch,
  };
}

export default useAnalyticsOverview;
