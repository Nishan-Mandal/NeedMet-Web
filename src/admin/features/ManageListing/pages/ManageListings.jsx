import { useState } from "react";
import ActionHeader from "../../../Components/ActionHeader";
import { useManageListings } from "../hooks/useManageListings";
import ListingsTableSection from "../sections/ListingsTableSection";
import ListingsPaginationSection from "../sections/ListingsPaginationSection";
import BulkPosterDownloadModal from "../sections/BulkPosterDownloadModal";
import ExportListingsButton from "../sections/ExportListingsButton";
import QrPosterModal from "../../../../components/QR/QrPosterModal";
import { getAllListingsForExport } from "../services/listingService";
import { exportListingsToCsv, exportListingsToExcel } from "../utils/exportListings";
import { CheckCircle2, AlertCircle, X, Download } from "lucide-react";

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
    categoryFilter,
    searchQuery,
    setSearchQuery,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    actionLoadingId,
    selectedIds,
    selectedListings,
    toggleSelectListing,
    toggleSelectAllOnPage,
    clearSelection,
    loadListings,
    handleToggleVerify,
    handleDeleteListing,
  } = useManageListings();

  const [posterListing, setPosterListing] = useState(null);
  const [bulkDownloadOpen, setBulkDownloadOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState(null);

  const isFiltered =
    statusFilter !== "all" || Boolean(searchQuery.trim()) || Boolean(categoryFilter);

  const runExport = async ({ format, records = null }) => {
    try {
      setExportingFormat(format);
      setErrorMsg("");

      let targetListings = records;
      let prefix = "needmet-listings-selected";

      if (!Array.isArray(targetListings)) {
        const res = await getAllListingsForExport({
          search: searchQuery.trim(),
          status: statusFilter,
          ...(categoryFilter ? { category: categoryFilter } : {}),
        });
        targetListings = res?.listings || [];
        prefix = isFiltered
          ? `needmet-listings-${statusFilter}`
          : "needmet-all-listings";
      }

      if (targetListings.length === 0) {
        setErrorMsg("No listings available to export.");
        setTimeout(() => setErrorMsg(""), 4000);
        return;
      }

      if (format === "xlsx") {
        await exportListingsToExcel(targetListings, prefix);
      } else {
        exportListingsToCsv(targetListings, prefix);
      }

      setSuccessMsg(
        `Exported ${targetListings.length} ${
          targetListings.length === 1 ? "listing" : "listings"
        } as ${format === "xlsx" ? "Excel (.xlsx)" : "CSV (.csv)"}.`
      );
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      console.error("Failed to export listings:", err);
      setErrorMsg(err.message || "Failed to export listings. Please try again.");
      setTimeout(() => setErrorMsg(""), 4500);
    } finally {
      setExportingFormat(null);
    }
  };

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
            type="button"
            aria-label="Dismiss message"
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
            type="button"
            aria-label="Dismiss message"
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
        searchPlaceholder="Search title, phone, category..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadListings}
        refreshing={loading}
        actionLabel="Add Listing"
        actionTo="/admin/listings/new"
      >
        <ExportListingsButton
          label={isFiltered ? "Export Filtered" : "Export"}
          exportingFormat={exportingFormat}
          disabled={loading}
          onExportCsv={() => runExport({ format: "csv" })}
          onExportExcel={() => runExport({ format: "xlsx" })}
        />
      </ActionHeader>

      {/* Bulk Selection Action Bar */}
      {selectedListings.length > 0 && (
        <div className="px-4 py-3 rounded-2xl bg-[#e8f5ee] border border-[#d1fae5] flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3 text-sm text-[#0f5c3e]">
            <span className="font-bold">
              {selectedListings.length}{" "}
              {selectedListings.length === 1 ? "listing" : "listings"} selected
            </span>
            <button
              type="button"
              onClick={clearSelection}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer"
            >
              Clear selection
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <ExportListingsButton
              label={`Export Selected (${selectedListings.length})`}
              variant="subtle"
              exportingFormat={exportingFormat}
              onExportCsv={() => runExport({ format: "csv", records: selectedListings })}
              onExportExcel={() => runExport({ format: "xlsx", records: selectedListings })}
            />

            <button
              type="button"
              onClick={() => setBulkDownloadOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white font-bold text-xs sm:text-sm transition cursor-pointer shadow-xs"
            >
              <Download size={15} />
              <span>
                {selectedListings.length === 1
                  ? "Download Poster"
                  : `Download Posters (${selectedListings.length})`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main Listings Table Section */}
      <ListingsTableSection
        loading={loading}
        listings={listings}
        searchQuery={searchQuery}
        actionLoadingId={actionLoadingId}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelectListing}
        onToggleSelectAll={toggleSelectAllOnPage}
        onOpenPoster={setPosterListing}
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

      {/* Single Listing Poster Preview & Download Modal */}
      <QrPosterModal
        open={Boolean(posterListing)}
        listing={posterListing}
        onClose={() => setPosterListing(null)}
      />

      {/* Bulk Poster Download Progress Modal */}
      {bulkDownloadOpen && (
        <BulkPosterDownloadModal
          open={bulkDownloadOpen}
          listings={selectedListings}
          onClose={() => setBulkDownloadOpen(false)}
          onSuccess={(msg) => {
            setSuccessMsg(msg);
            setTimeout(() => setSuccessMsg(""), 4000);
          }}
          onError={(msg) => {
            setErrorMsg(msg);
            setTimeout(() => setErrorMsg(""), 4500);
          }}
        />
      )}
    </div>
  );
}
