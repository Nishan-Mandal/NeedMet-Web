import React from "react";
import ActionHeader from "../../../Components/ActionHeader";
import ConfirmDeleteModal from "../../../Components/ConfirmDeleteModal";
import { useManagePartners } from "../hooks/useManagePartners";
import PartnerTableSection from "../sections/PartnerTableSection";
import PartnerFormModal from "../sections/PartnerFormModal";
import PartnerOrbitalPreviewSection from "../sections/PartnerOrbitalPreviewSection";
import {
  CheckCircle2,
  AlertCircle,
  X,
  List,
  Eye,
} from "lucide-react";

const CATEGORY_TABS = [
  { value: "all", label: "All Categories" },
  { value: "strategic", label: "Strategic" },
  { value: "technology", label: "Technology" },
  { value: "service", label: "Service" },
];

export default function ManagePartners() {
  const {
    partners,
    filteredPartners,
    counts,
    isFiltered,
    loading,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    isModalOpen,
    editingPartner,
    actionLoading,
    deleteTarget,
    deleting,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    formData,
    setFormData,
    pendingLogoFile,
    setPendingLogoFile,
    loadPartners,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    handleFormSubmit,
    handleToggleStatus,
    handleRequestDelete,
    handleCancelDelete,
    handleConfirmDelete,
    handleMove,
  } = useManagePartners();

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
          { value: "all", label: "All Partners", count: counts.total },
          { value: "active", label: "Active", count: counts.active },
          { value: "inactive", label: "Hidden", count: counts.inactive },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder="Search partner name, category..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadPartners}
        refreshing={loading}
        actionLabel="Add Partner"
        onActionClick={handleOpenCreateModal}
      >
        {/* Toggle between Table List & Live Carousel Preview */}
        <div className="flex items-center bg-slate-100 p-1 rounded-full border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              viewMode === "table"
                ? "bg-white text-slate-800 shadow-xs"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <List size={14} />
            <span>Table</span>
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

      {/* Category Filter Chips */}
      {viewMode === "table" && partners.some((p) => p.category) && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setCategoryFilter(tab.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition whitespace-nowrap cursor-pointer ${
                categoryFilter === tab.value
                  ? "bg-[#0f5c3e] text-white border-[#0f5c3e]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#0f5c3e]/40 hover:text-[#0f5c3e]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      {viewMode === "table" ? (
        <PartnerTableSection
          partners={filteredPartners}
          loading={loading}
          disableReorder={isFiltered}
          onEdit={handleOpenEditModal}
          onDelete={handleRequestDelete}
          onToggleStatus={handleToggleStatus}
          onMove={handleMove}
        />
      ) : (
        <PartnerOrbitalPreviewSection partners={partners} />
      )}

      {/* Form Modal for Create / Edit */}
      <PartnerFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        formData={formData}
        setFormData={setFormData}
        pendingLogoFile={pendingLogoFile}
        setPendingLogoFile={setPendingLogoFile}
        editingPartner={editingPartner}
        actionLoading={actionLoading}
      />

      {/* In-App Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Partner"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from the homepage partner showcase? This action cannot be undone.`
            : ""
        }
        confirmLabel="Remove Partner"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
