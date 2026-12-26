import { Link } from "react-router-dom";
import { useDashboardStats } from "../hooks/useDashboardStats";
import DashboardKpiSection from "../sections/DashboardKpiSection";
import QuickActionHub from "../sections/QuickActionHub";
import RecentListingsSection from "../sections/RecentListingsSection";
import { RefreshCw, PlusCircle, AlertTriangle } from "lucide-react";

/**
 * Modular Admin Dashboard Page
 */
export default function Dashboard() {
  const { stats, loading, error, refreshing, refresh } = useDashboardStats();

  return (
    <div className="space-y-8 w-full">
      {/* Page Actions Bar */}
      <div className="flex items-center justify-end gap-3 pb-1">
        <button
          onClick={refresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold border border-slate-200 transition shadow-xs disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin text-[#0f5c3e]" : ""}
          />
          <span>Refresh</span>
        </button>

        <Link
          to="/admin/listings/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-sm font-semibold shadow-md shadow-emerald-900/10 transition"
        >
          <PlusCircle size={16} />
          <span>Add Listing</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-3 text-sm">
          <AlertTriangle size={18} className="shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {!error && stats?.warnings?.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3 text-sm">
          <AlertTriangle size={18} className="shrink-0 text-amber-600 mt-0.5" />
          <span>{stats.warnings.join(" ")}</span>
        </div>
      )}

      {/* KPI Metrics Cards Section */}
      <DashboardKpiSection stats={stats} loading={loading} />

      {/* Quick Action Hub Operations */}
      <QuickActionHub />

      {/* Recent Listings */}
      <div>
        <RecentListingsSection
          listings={stats?.recentListings}
          loading={loading}
        />
      </div>
    </div>
  );
}
