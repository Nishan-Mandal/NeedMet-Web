import { useState, useEffect, useCallback } from "react";
import { getDashboardStats } from "../services/dashboardService";

/**
 * Custom hook to manage Admin Dashboard data fetching, state, and refreshes.
 */
export function useDashboardStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setRefreshing(true);
      setError(null);
      const res = await getDashboardStats();
      if (res?.success) {
        setStats(res.stats);
      } else {
        setError(res?.message || "Failed to load dashboard metrics");
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refreshing,
    refresh: fetchStats,
  };
}

export default useDashboardStats;
