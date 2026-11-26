import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getHomeDocument,
  saveBanners,
  toggleBannerStatus,
  reorderBanners,
  deleteBanner,
} from "../services/homeBannerService";
import { uploadBannerImage } from "../../../../services/firebase/storage/bannerImageService";

export function useManageBanners() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "promoBanners";
  const [activeTab, setActiveTab] = useState(
    ["promoBanners", "banners", "posters"].includes(initialTab)
      ? initialTab
      : "promoBanners"
  );

  const [docId, setDocId] = useState(null);
  const [allData, setAllData] = useState({
    promoBanners: [],
    banners: [],
    posters: [],
  });
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [isStandaloneOpen, setIsStandaloneOpen] = useState(false);
  const [previewBanner, setPreviewBanner] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    webUrl: "",
    route: "",
    isActive: true,
  });
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);

  // Sync tab with URL search parameter
  useEffect(() => {
    setSearchParams({ tab: activeTab }, { replace: true });
    setSearchQuery("");
    setStatusFilter("all");
  }, [activeTab, setSearchParams]);

  // Load Home Document on Mount
  const loadHomeData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getHomeDocument();
      setDocId(res.docId);
      setAllData({
        promoBanners: res.promoBanners || [],
        banners: res.banners || [],
        posters: res.posters || [],
      });
    } catch (err) {
      console.error("Failed to load banners:", err);
      setErrorMsg("Failed to load banners from server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  // Active items for the selected tab
  const activeItems = useMemo(() => {
    return allData[activeTab] || [];
  }, [allData, activeTab]);

  // Filtered and Searched items
  const filteredItems = useMemo(() => {
    let result = [...activeItems];

    if (statusFilter === "active") {
      result = result.filter((b) => b.isActive);
    } else if (statusFilter === "inactive") {
      result = result.filter((b) => !b.isActive);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.route?.toLowerCase().includes(q) ||
          b.id?.toLowerCase().includes(q)
      );
    }

    return result.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [activeItems, statusFilter, searchQuery]);

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setFormData({
      title: "",
      imageUrl: "",
      webUrl: "",
      route: "",
      isActive: true,
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || "",
      imageUrl: banner.imageUrl || banner.image || "",
      webUrl: banner.webUrl || banner.weburl || "",
      route: banner.route || banner.redirectUrl || "",
      isActive: banner.isActive !== undefined ? banner.isActive : true,
    });
    setIsFormOpen(true);
  };

  const handleOpenStandalonePreview = (banner) => {
    setPreviewBanner(banner);
    setIsStandaloneOpen(true);
  };

  const handleImageUpload = async (file, targetType) => {
    if (!file) return;

    if (targetType === "mobile") setUploadingMobile(true);
    if (targetType === "desktop") setUploadingDesktop(true);

    try {
      const downloadUrl = await uploadBannerImage(file, {
        target: targetType,
        category: activeTab,
      });

      setFormData((prev) => ({
        ...prev,
        [targetType === "mobile" ? "imageUrl" : "webUrl"]: downloadUrl,
      }));
    } catch (err) {
      console.error("Banner upload error:", err);
      setErrorMsg("Failed to upload image. Please try again or provide a direct URL.");
    } finally {
      if (targetType === "mobile") setUploadingMobile(false);
      if (targetType === "desktop") setUploadingDesktop(false);
    }
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setErrorMsg("Banner title is required.");
      return;
    }
    if (!formData.imageUrl && !formData.webUrl) {
      setErrorMsg("At least one image URL (mobile or desktop) is required.");
      return;
    }

    try {
      setSaveLoading(true);
      setErrorMsg("");

      let updatedList = [];
      if (editingBanner) {
        updatedList = activeItems.map((item) =>
          item.id === editingBanner.id ? { ...item, ...formData } : item
        );
      } else {
        const newBanner = {
          ...formData,
          order: activeItems.length,
        };
        updatedList = [...activeItems, newBanner];
      }

      const saved = await saveBanners({
        docId,
        type: activeTab,
        items: updatedList,
      });

      setAllData((prev) => ({
        ...prev,
        [activeTab]: saved,
      }));

      setIsFormOpen(false);
      setSuccessMsg(
        editingBanner
          ? "Banner updated successfully."
          : "New banner added successfully."
      );
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      console.error("Save banner error:", err);
      setErrorMsg(err.message || "Failed to save banner.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleToggleStatus = async (bannerId, currentStatus) => {
    try {
      const nextStatus = !currentStatus;
      const updated = await toggleBannerStatus({
        docId,
        type: activeTab,
        items: activeItems,
        bannerId,
        newStatus: nextStatus,
      });

      setAllData((prev) => ({
        ...prev,
        [activeTab]: updated,
      }));

      setSuccessMsg("Banner status updated.");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err.message || "Failed to update banner status.");
      setTimeout(() => setErrorMsg(""), 3500);
    }
  };

  const handleDeleteBanner = async (bannerId, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title || "this banner"}"?`
    );
    if (!confirmed) return;

    try {
      const updated = await deleteBanner({
        docId,
        type: activeTab,
        items: activeItems,
        bannerId,
      });

      setAllData((prev) => ({
        ...prev,
        [activeTab]: updated,
      }));

      setSuccessMsg("Banner deleted successfully.");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete banner.");
      setTimeout(() => setErrorMsg(""), 3500);
    }
  };

  const handleReorder = async (direction, index) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activeItems.length) return;

    const reordered = [...activeItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setAllData((prev) => ({
      ...prev,
      [activeTab]: reordered,
    }));

    try {
      const saved = await reorderBanners({
        docId,
        type: activeTab,
        items: reordered,
      });
      setAllData((prev) => ({
        ...prev,
        [activeTab]: saved,
      }));
    } catch (err) {
      console.error("Reorder failed:", err);
      loadHomeData();
    }
  };

  return {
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
  };
}

export default useManageBanners;
