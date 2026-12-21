import { useState, useEffect, useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getPartners,
  createPartner,
  updatePartner,
  deletePartner,
  togglePartner,
  reorderPartners,
} from "../services/partnerService";

const EMPTY_FORM = {
  name: "",
  logo: "",
  website: "",
  category: "",
  description: "",
  isActive: true,
};

export function useManagePartners() {
  const queryClient = useQueryClient();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("table"); // "table" | "preview"

  // Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [pendingLogoFile, setPendingLogoFile] = useState(null);

  const invalidateHomepageCache = useCallback(() => {
    try {
      if (queryClient) {
        queryClient.invalidateQueries({ queryKey: ["partners"] });
      }
    } catch (e) {
      console.warn("Could not invalidate partners query cache:", e);
    }
  }, [queryClient]);

  const loadPartners = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getPartners("all");
      if (res?.success) {
        const sorted = [...(res.partners || [])].sort(
          (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
        );
        setPartners(sorted);
      }
    } catch (err) {
      console.error("Failed to load partners:", err);
      setErrorMsg(err.message || "Failed to load partners from database.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  const counts = useMemo(() => {
    const total = partners.length;
    const active = partners.filter((p) => p.isActive !== false).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [partners]);

  const isFiltered =
    statusFilter !== "all" || categoryFilter !== "all" || Boolean(searchQuery.trim());

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && p.isActive !== false) ||
        (statusFilter === "inactive" && p.isActive === false);

      const matchesCategory =
        categoryFilter === "all" || (p.category || "") === categoryFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.website?.toLowerCase().includes(q);

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [partners, statusFilter, categoryFilter, searchQuery]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleOpenCreateModal = () => {
    setEditingPartner(null);
    setPendingLogoFile(null);
    setFormData(EMPTY_FORM);
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (partner) => {
    setEditingPartner(partner);
    setPendingLogoFile(null);
    setFormData({
      name: partner.name || "",
      logo: partner.logo || partner.img || "",
      website: partner.website || "",
      category: partner.category || "",
      description: partner.description || "",
      isActive: partner.isActive !== false,
    });
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPartner(null);
    setPendingLogoFile(null);
    setFormData(EMPTY_FORM);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("Partner name is required.");
      return;
    }
    if (!pendingLogoFile && !formData.logo.trim()) {
      setErrorMsg("Partner logo image is required.");
      return;
    }

    try {
      setActionLoading(true);
      setErrorMsg("");

      let finalLogoUrl = formData.logo.trim();
      if (pendingLogoFile) {
        const { uploadPartnerLogo } = await import(
          "../../../../services/firebase/storage/partnerLogoService"
        );
        finalLogoUrl = await uploadPartnerLogo(pendingLogoFile, {
          partnerName: formData.name.trim() || "partner",
        });
      }

      const payload = {
        ...formData,
        logo: finalLogoUrl,
      };

      if (editingPartner) {
        await updatePartner(editingPartner.id, {
          ...payload,
          order: editingPartner.order ?? 1,
        });
        showSuccess(`Updated "${formData.name.trim()}" successfully.`);
      } else {
        const nextOrder = partners.length + 1;
        await createPartner({ ...payload, order: nextOrder });
        showSuccess(`Added "${formData.name.trim()}" to partners.`);
      }

      invalidateHomepageCache();
      handleCloseModal();
      await loadPartners();
    } catch (err) {
      console.error("Save partner error:", err);
      setErrorMsg(err.message || "Failed to save partner record.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      setErrorMsg("");
      await togglePartner(id, currentStatus);
      setPartners((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: !currentStatus } : p))
      );
      invalidateHomepageCache();
      showSuccess("Partner visibility updated.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to toggle status.");
    }
  };

  const handleRequestDelete = (partner) => {
    setDeleteTarget(partner);
  };

  const handleCancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setErrorMsg("");
      await deletePartner(deleteTarget.id);
      setPartners((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      invalidateHomepageCache();
      showSuccess(`Removed "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete partner.");
    } finally {
      setDeleting(false);
    }
  };

  const handleMove = async (partnerId, direction) => {
    if (isFiltered) return;
    const index = partners.findIndex((p) => p.id === partnerId);
    if (index === -1) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= partners.length) return;

    const previous = partners;
    const reordered = [...partners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setPartners(reordered);

    try {
      await reorderPartners(reordered);
      invalidateHomepageCache();
    } catch (err) {
      console.error("Reorder persistence failed:", err);
      setPartners(previous);
      setErrorMsg(err.message || "Failed to save partner order.");
    }
  };

  return {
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
  };
}

export default useManagePartners;
