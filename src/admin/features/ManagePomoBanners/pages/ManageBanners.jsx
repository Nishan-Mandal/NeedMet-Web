import React from "react";
import { AlertCircle, CheckCircle2, X, List, Eye } from "lucide-react";
import ActionHeader from "../../../Components/ActionHeader";
import ConfirmDeleteModal from "../../../Components/ConfirmDeleteModal";
import { useManageBanners } from "../hooks/useManageBanners";
import BannerListSection from "../sections/BannerListSection";
import BannerLivePreviewSection from "../sections/BannerLivePreviewSection";
import BannerFormModal from "../sections/BannerFormModal";
import BannerStandalonePreviewModal from "../sections/BannerStandalonePreviewModal";

export default function ManageBanners() {
  const {
    banners,
    filteredItems,
    counts,
    isFiltered,
    loading,
    saveLoading,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    viewMode,
    setViewMode,
    isFormOpen,
    editingBanner,
    previewBanner,
    deleteTarget,
    deleting,
    formData,
    setFormData,
    pendingDesktopFile,
    setPendingDesktopFile,
    pendingMobileFile,
    setPendingMobileFile,
    loadHomeData,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleOpenStandalonePreview,
    handleCloseStandalonePreview,
    handleSaveBanner,
    handleToggleStatus,
    handleRequestDelete,
    handleCancelDelete,
    handleConfirmDelete,
    handleMove,
  } = useManageBanners();

  return (
    <div className="space-y-5 w-full font-primary">
      {/* Toast Feedback */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs sm:text-sm shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="text-emerald-700 hover:text-emerald-900 p-1 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center justify-between text-xs sm:text-sm shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} className="text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-red-700 hover:text-red-900 p-1 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Action Header */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Banners", count: counts.total },
          { value: "active", label: "Active", count: counts.active },
          { value: "inactive", label: "Hidden", count: counts.inactive },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder="Search banner title or route..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadHomeData}
        refreshing={loading}
        actionLabel="Add Banner"
        onActionClick={handleOpenCreate}
      >
        <div className="flex items-center bg-slate-100 p-1 rounded-full border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              viewMode === "list"
                ? "bg-white text-slate-800 shadow-xs"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <List size={14} />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("preview")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              viewMode === "preview"
                ? "bg-white text-[#0f5c3e] shadow-xs"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Eye size={14} />
            <span>Live Preview</span>
          </button>
        </div>
      </ActionHeader>

      {/* Main Content */}
      {viewMode === "list" ? (
        <BannerListSection
          loading={loading}
          items={filteredItems}
          searchQuery={searchQuery}
          disableReorder={isFiltered}
          onOpenCreate={handleOpenCreate}
          onMove={handleMove}
          onToggleStatus={handleToggleStatus}
          onPreview={handleOpenStandalonePreview}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      ) : (
        <BannerLivePreviewSection banners={banners} />
      )}

      {/* Create / Edit Modal */}
      <BannerFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSaveBanner}
        formData={formData}
        setFormData={setFormData}
        pendingDesktopFile={pendingDesktopFile}
        setPendingDesktopFile={setPendingDesktopFile}
        pendingMobileFile={pendingMobileFile}
        setPendingMobileFile={setPendingMobileFile}
        editingBanner={editingBanner}
        saveLoading={saveLoading}
      />

      {/* Standalone Viewport Preview Modal */}
      <BannerStandalonePreviewModal
        banner={previewBanner}
        onClose={handleCloseStandalonePreview}
      />

      {/* In-App Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Home Banner"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title || "this banner"}" from the homepage? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Banner"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
