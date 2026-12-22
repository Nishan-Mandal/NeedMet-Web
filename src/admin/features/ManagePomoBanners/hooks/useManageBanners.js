import { useState, useEffect, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getHomeBanners,
  saveHomeBanners,
  toggleHomeBannerStatus,
  reorderHomeBanners,
  deleteHomeBanner,
} from "../services/homeBannerService";
import { uploadBannerImage } from "../../../../services/firebase/storage/bannerImageService";

const EMPTY_FORM = {
  title: "",
  imageUrl: "",
  webUrl: "",
  route: "",
  isActive: true,
};

export function useManageBanners() {
  const queryClient = useQueryClient();
  const [docId, setDocId] = useState(null);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Search, Filter & View Mode
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // "list" | "preview"

  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [previewBanner, setPreviewBanner] = useState(null);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Form State + Deferred Upload Files
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [pendingDesktopFile, setPendingDesktopFile] = useState(null);
  const [pendingMobileFile, setPendingMobileFile] = useState(null);

  const invalidateHomepageCache = useCallback(() => {
    try {
      if (queryClient) {
        queryClient.invalidateQueries({ queryKey: ["homeDetails"] });
      }
    } catch (err) {
      console.warn("Could not invalidate homeDetails cache:", err);
    }
  }, [queryClient]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const loadHomeData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getHomeBanners();
      setDocId(res.docId);
      setBanners(res.banners || []);
    } catch (err) {
      console.error("Failed to load home banners:", err);
      setErrorMsg(err.message || "Failed to load home banners from Firestore.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const counts = useMemo(() => {
    const total = banners.length;
    const active = banners.filter((b) => b.isActive !== false).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [banners]);

  const isFiltered = statusFilter !== "all" || Boolean(searchQuery.trim());

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return banners.filter((b) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && b.isActive !== false) ||
        (statusFilter === "inactive" && b.isActive === false);

      const matchesSearch =
        !q ||
        b.title?.toLowerCase().includes(q) ||
        b.route?.toLowerCase().includes(q) ||
        b.redirectUrl?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [banners, statusFilter, searchQuery]);

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setPendingDesktopFile(null);
    setPendingMobileFile(null);
    setErrorMsg("");
    setFormData(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingBanner(banner);
    setPendingDesktopFile(null);
    setPendingMobileFile(null);
    setErrorMsg("");
    setFormData({
      title: banner.title || "",
      imageUrl: banner.imageUrl || banner.image || "",
      webUrl: banner.webUrl || banner.weburl || "",
      route: banner.route || banner.redirectUrl || "",
      isActive: banner.isActive !== false,
    });
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingBanner(null);
    setPendingDesktopFile(null);
    setPendingMobileFile(null);
    setFormData(EMPTY_FORM);
  };

  const handleOpenStandalonePreview = (banner) => {
    setPreviewBanner(banner);
  };

  const handleCloseStandalonePreview = () => {
    setPreviewBanner(null);
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setErrorMsg("Banner title is required.");
      return;
    }
    if (
      !formData.imageUrl.trim() &&
      !formData.webUrl.trim() &&
      !pendingDesktopFile &&
      !pendingMobileFile
    ) {
      setErrorMsg("At least one image (desktop or mobile) is required.");
      return;
    }

    try {
      setSaveLoading(true);
      setErrorMsg("");

      let finalWebUrl = formData.webUrl.trim();
      let finalMobileUrl = formData.imageUrl.trim();

      const uploads = [];
      if (pendingDesktopFile) {
        uploads.push(
          uploadBannerImage(pendingDesktopFile, {
            target: "desktop",
            category: "banners",
          }).then((url) => {
            finalWebUrl = url;
          })
        );
      }
      if (pendingMobileFile) {
        uploads.push(
          uploadBannerImage(pendingMobileFile, {
            target: "mobile",
            category: "banners",
          }).then((url) => {
            finalMobileUrl = url;
          })
        );
      }
      if (uploads.length > 0) {
        await Promise.all(uploads);
      }

      const payload = {
        ...formData,
        title: formData.title.trim(),
        webUrl: finalWebUrl,
        imageUrl: finalMobileUrl,
        route: formData.route.trim(),
      };

      const updatedList = editingBanner
        ? banners.map((item) =>
            item.id === editingBanner.id ? { ...item, ...payload } : item
          )
        : [...banners, { ...payload, order: banners.length }];

      const saved = await saveHomeBanners({ docId, items: updatedList });
      setBanners(saved);
      invalidateHomepageCache();
      handleCloseForm();
      showSuccess(
        editingBanner
          ? `Updated "${payload.title}" successfully.`
          : `Added "${payload.title}" to home banners.`
      );
    } catch (err) {
      console.error("Save banner error:", err);
      setErrorMsg(err.message || "Failed to save banner.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleToggleStatus = async (banner) => {
    try {
      setErrorMsg("");
      const nextStatus = banner.isActive === false;
      const updated = await toggleHomeBannerStatus({
        docId,
        items: banners,
        bannerId: banner.id,
        newStatus: nextStatus,
      });
      setBanners(updated);
      invalidateHomepageCache();
      showSuccess(
        `"${banner.title || "Banner"}" is now ${nextStatus ? "active" : "hidden"} on the homepage.`
      );
    } catch (err) {
      setErrorMsg(err.message || "Failed to update banner status.");
    }
  };

  const handleRequestDelete = (banner) => {
    setDeleteTarget(banner);
  };

  const handleCancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setErrorMsg("");
      const updated = await deleteHomeBanner({
        docId,
        items: banners,
        bannerId: deleteTarget.id,
      });
      setBanners(updated);
      invalidateHomepageCache();
      showSuccess(`Deleted "${deleteTarget.title || "banner"}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete banner.");
    } finally {
      setDeleting(false);
    }
  };

  const handleMove = async (bannerId, direction) => {
    if (isFiltered) return;
    const index = banners.findIndex((b) => b.id === bannerId);
    if (index === -1) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const previous = banners;
    const reordered = [...banners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setBanners(reordered);

    try {
      const saved = await reorderHomeBanners({ docId, items: reordered });
      setBanners(saved);
      invalidateHomepageCache();
    } catch (err) {
      console.error("Reorder failed:", err);
      setBanners(previous);
      setErrorMsg("Failed to save banner order.");
    }
  };

  return {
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
  };
}

export default useManageBanners;
