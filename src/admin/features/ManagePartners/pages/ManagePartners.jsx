import React from "react";
import ActionHeader from "../../../Components/ActionHeader";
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

export default function ManagePartners() {
  const {
    filteredPartners,
    loading,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    isModalOpen,
    editingPartner,
    actionLoading,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    formData,
    setFormData,
    loadPartners,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    handleFormSubmit,
    handleToggleStatus,
    handleDeletePartner,
    handleMove,
  } = useManagePartners();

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

      {/* Action Header */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Partners", count: filteredPartners.length },
          { value: "active", label: "Active in Marquee" },
          { value: "inactive", label: "Inactive" },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder="Search partner name..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadPartners}
        refreshing={loading}
        actionLabel="Add Partner"
        onActionClick={handleOpenCreateModal}
      >
        {/* Toggle between Table List & Live Orbit Preview */}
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

      {/* Main Content Area */}
      {viewMode === "table" ? (
        <PartnerTableSection
          partners={filteredPartners}
          loading={loading}
          onEdit={handleOpenEditModal}
          onDelete={handleDeletePartner}
          onToggleStatus={handleToggleStatus}
          onMove={handleMove}
        />
      ) : (
        <PartnerOrbitalPreviewSection partners={filteredPartners} />
      )}

      {/* Form Modal for Create / Edit */}
      <PartnerFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        formData={formData}
        setFormData={setFormData}
        editingPartner={editingPartner}
        actionLoading={actionLoading}
      />
    </div>
  );
}
