import ActionHeader from "../../../Components/ActionHeader";
import { useManageListings } from "../hooks/useManageListings";
import ListingsTableSection from "../sections/ListingsTableSection";
import ListingsPaginationSection from "../sections/ListingsPaginationSection";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function ManageListings() {
  const {
    listings,
    loading,
    page,
    setPage,
    totalPages,
    totalCount,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    actionLoadingId,
    loadListings,
    handleToggleVerify,
    handleDeleteListing,
  } = useManageListings();

  return (
    <div className="space-y-6 w-full">
      {/* Toast Notifications */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg("")}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer p-1"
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
            className="text-red-700 hover:text-red-900 cursor-pointer p-1"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Action Header with Filters & Search */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Records", count: totalCount },
          { value: "verified", label: "Verified Only" },
          { value: "unverified", label: "Needs Verification" },
          { value: "claimed", label: "Claimed Profiles" },
        ]}
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        searchPlaceholder="Search listings by title, phone, category..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadListings}
        refreshing={loading}
        actionLabel="Add Listing"
        actionTo="/admin/listings/new"
      />

      {/* Main Listings Table Section */}
      <ListingsTableSection
        loading={loading}
        listings={listings}
        searchQuery={searchQuery}
        actionLoadingId={actionLoadingId}
        onToggleVerify={handleToggleVerify}
        onDeleteListing={handleDeleteListing}
      />

      {/* Pagination Controls */}
      {!loading && listings.length > 0 && totalPages > 1 && (
        <ListingsPaginationSection
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
