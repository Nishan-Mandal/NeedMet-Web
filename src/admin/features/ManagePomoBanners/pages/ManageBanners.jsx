import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import ActionHeader from "../../../Components/ActionHeader";
import { useManageBanners } from "../hooks/useManageBanners";
import { TAB_CONFIG } from "../utils/bannerUtils";
import BannerListSection from "../sections/BannerListSection";
import BannerFormModal from "../sections/BannerFormModal";
import BannerStandalonePreviewModal from "../sections/BannerStandalonePreviewModal";

export default function ManageBanners() {
  const {
    activeTab,
    setActiveTab,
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
    activeItems,
    filteredItems,
    isFormOpen,
    setIsFormOpen,
    editingBanner,
    isStandaloneOpen,
    setIsStandaloneOpen,
    previewBanner,
    formData,
    setFormData,
    uploadingMobile,
    uploadingDesktop,
    loadHomeData,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenStandalonePreview,
    handleImageUpload,
    handleSaveBanner,
    handleToggleStatus,
    handleDeleteBanner,
    handleReorder,
  } = useManageBanners();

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

      {/* Tabs Switcher for Banners Categories */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/90 rounded-2xl border border-slate-200/80 w-fit overflow-x-auto">
        {TAB_CONFIG.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-white text-[#0f5c3e] shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action Header with Filters & Search */}
      <ActionHeader
        filters={[
          { value: "all", label: "All Items", count: activeItems.length },
          {
            value: "active",
            label: "Active Only",
            count: activeItems.filter((i) => i.isActive).length,
          },
          {
            value: "inactive",
            label: "Inactive Only",
            count: activeItems.filter((i) => !i.isActive).length,
          },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        searchPlaceholder={`Search ${activeTab}...`}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRefresh={loadHomeData}
        refreshing={loading}
        actionLabel="Add Banner"
        onActionClick={handleOpenCreate}
      />

      {/* Main List Section */}
      <BannerListSection
        loading={loading}
        items={filteredItems}
        totalCount={activeItems.length}
        activeTab={activeTab}
        searchQuery={searchQuery}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteBanner}
        onToggleStatus={handleToggleStatus}
        onPreview={handleOpenStandalonePreview}
        onReorder={handleReorder}
      />

      {/* Create / Edit Modal */}
      <BannerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSaveBanner}
        formData={formData}
        setFormData={setFormData}
        activeTab={activeTab}
        editingBanner={editingBanner}
        saveLoading={saveLoading}
        onUploadImage={handleImageUpload}
        uploadingMobile={uploadingMobile}
        uploadingDesktop={uploadingDesktop}
      />

      {/* Standalone Device Viewport Preview Modal */}
      <BannerStandalonePreviewModal
        isOpen={isStandaloneOpen}
        onClose={() => setIsStandaloneOpen(false)}
        banner={previewBanner}
        activeTab={activeTab}
      />
    </div>
  );
}
