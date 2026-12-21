import React from "react";
import ActionHeader from "../../../Components/ActionHeader";
import KpiCard from "../../../Components/KpiCard";
import { useManageReviews } from "../hooks/useManageReviews";
import ReviewsTableSection from "../sections/ReviewsTableSection";
import ReviewDetailModal from "../sections/ReviewDetailModal";
import {
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Clock,
  XCircle,
  Star,
  X,
} from "lucide-react";

export default function ManageReviews() {
  const {
    reviews,
    counts,
    loading,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    actionLoadingId,
    selectedReview,
    setSelectedReview,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    loadReviews,
    handleStatusChange,
    handleDeleteReview,
  } = useManageReviews();

  return (
    <div className="space-y-6 w-full font-primary">
      {/* Toast Feedback */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg("")}
            className="text-emerald-700 hover:text-emerald-900 p-1 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center justify-between text-sm shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={() => setErrorMsg("")}
            className="text-red-700 hover:text-red-900 p-1 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="All Feedback"
          value={counts.total}
          subtitle="Submitted user reviews"
          icon={MessageSquare}
          variant="primary"
          active={statusFilter === "all"}
          onClick={() => setStatusFilter("all")}
        />
        <KpiCard
          title="Pending Approval"
          value={counts.pending}
          subtitle="Needs moderation"
          icon={Clock}
          variant="amber"
          active={statusFilter === "pending"}
          onClick={() => setStatusFilter("pending")}
        />
        <KpiCard
          title="Approved (Live)"
          value={counts.approved}
          subtitle="Live on homepage"
          icon={Star}
          variant="emerald"
          active={statusFilter === "approved"}
          onClick={() => setStatusFilter("approved")}
        />
        <KpiCard
          title="Rejected / Spam"
          value={counts.rejected}
          subtitle="Hidden from public"
          icon={XCircle}
          variant="red"
          active={statusFilter === "rejected"}
          onClick={() => setStatusFilter("rejected")}
        />
      </div>

      {/* Filter and Search Bar */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Reviews", count: counts.total },
          { value: "pending", label: "Pending", count: counts.pending },
          { value: "approved", label: "Approved (Live)", count: counts.approved },
          { value: "rejected", label: "Rejected", count: counts.rejected },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder="Search reviewer, location, or commentary..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadReviews}
        refreshing={loading}
      />

      {/* Reviews Table View */}
      <ReviewsTableSection
        reviews={reviews}
        loading={loading}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        actionLoadingId={actionLoadingId}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteReview}
        onInspect={(item) => setSelectedReview(item)}
      />

      {/* Review Detail Inspection Modal */}
      <ReviewDetailModal
        review={selectedReview}
        onClose={() => setSelectedReview(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteReview}
        actionLoading={actionLoadingId === selectedReview?.id}
      />
    </div>
  );
}
