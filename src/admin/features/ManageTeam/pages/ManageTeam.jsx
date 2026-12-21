import React from "react";
import { AlertCircle, CheckCircle2, X, List, Eye } from "lucide-react";
import ActionHeader from "../../../Components/ActionHeader";
import ConfirmDeleteModal from "../../../Components/ConfirmDeleteModal";
import { useManageTeam } from "../hooks/useManageTeam";
import TeamMemberListSection from "../sections/TeamMemberListSection";
import TeamMemberFormModal from "../sections/TeamMemberFormModal";
import TeamCarouselPreviewSection from "../sections/TeamCarouselPreviewSection";

export default function ManageTeam() {
  const {
    team,
    filteredItems,
    counts,
    isFiltered,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    viewMode,
    setViewMode,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    isModalOpen,
    editingMember,
    saving,
    uploading,
    deleteTarget,
    deleting,
    formData,
    setFormData,
    pendingPhotoFile,
    loadData,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleSelectPhoto,
    handleSaveForm,
    handleToggleStatus,
    handleMove,
    handleRequestDelete,
    handleCancelDelete,
    handleConfirmDelete,
  } = useManageTeam();

  return (
    <div className="space-y-5 font-primary">
      <ActionHeader
        filters={[
          { label: "All", value: "all", count: counts.total },
          { label: "Active", value: "active", count: counts.active },
          { label: "Hidden", value: "inactive", count: counts.inactive },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder="Search by name or designation..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadData}
        refreshing={loading}
        actionLabel="Add Team Member"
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

      {/* Alerts */}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="p-1 hover:bg-rose-100 rounded-lg cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg("")}
            className="p-1 hover:bg-emerald-100 rounded-lg cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {viewMode === "list" ? (
        <TeamMemberListSection
          loading={loading}
          items={filteredItems}
          searchQuery={searchQuery}
          disableReorder={isFiltered}
          onOpenCreate={handleOpenCreate}
          onMove={handleMove}
          onToggleStatus={handleToggleStatus}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      ) : (
        <TeamCarouselPreviewSection team={team} />
      )}

      <TeamMemberFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSaveForm}
        formData={formData}
        setFormData={setFormData}
        pendingPhotoFile={pendingPhotoFile}
        editingMember={editingMember}
        saving={saving}
        uploading={uploading}
        onPhotoSelect={handleSelectPhoto}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Team Member"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from the homepage team showcase? This action cannot be undone.`
            : ""
        }
        confirmLabel="Remove Member"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
