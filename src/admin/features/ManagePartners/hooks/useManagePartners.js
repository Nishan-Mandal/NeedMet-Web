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

export function useManagePartners() {
  const queryClient = useQueryClient();
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("table"); // "table" | "preview"

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    isActive: true,
  });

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
      const res = await getPartners(statusFilter);
      if (res?.success) {
        setPartners(res.partners || []);
      }
    } catch (err) {
      console.error("Failed to load partners:", err);
      setErrorMsg(err.message || "Failed to load partners from database.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  const filteredPartners = useMemo(() => {
    let list = partners;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => p.name?.toLowerCase().includes(q));
    }
    return list;
  }, [partners, searchQuery]);

  const handleOpenCreateModal = () => {
    setEditingPartner(null);
    setFormData({ name: "", logo: "", isActive: true });
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (partner) => {
    setEditingPartner(partner);
    setFormData({
      name: partner.name || "",
      logo: partner.logo || "",
      isActive: partner.isActive !== false,
    });
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPartner(null);
    setFormData({ name: "", logo: "", isActive: true });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("Partner name is required.");
      return;
    }
    if (!formData.logo.trim()) {
      setErrorMsg("Partner logo image is required.");
      return;
    }

    try {
      setActionLoading(true);
      setErrorMsg("");

      if (editingPartner) {
        await updatePartner(editingPartner.id, formData);
        setSuccessMsg("Partner updated successfully.");
      } else {
        const nextOrder = partners.length + 1;
        await createPartner({ ...formData, order: nextOrder });
        setSuccessMsg("New brand partner published successfully.");
      }

      invalidateHomepageCache();
      handleCloseModal();
      await loadPartners();
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err) {
      console.error("Save partner error:", err);
      setErrorMsg(err.message || "Failed to save partner record.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await togglePartner(id, currentStatus);
      invalidateHomepageCache();
      setPartners((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: !currentStatus } : p))
      );
      setSuccessMsg("Partner status updated.");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err.message || "Failed to toggle status.");
      setTimeout(() => setErrorMsg(""), 3500);
    }
  };

  const handleDeletePartner = async (partner) => {
    const confirmed = window.confirm(
      `Remove "${partner.name}" from homepage brand marquee?`
    );
    if (!confirmed) return;

    try {
      await deletePartner(partner.id);
      invalidateHomepageCache();
      setPartners((prev) => prev.filter((p) => p.id !== partner.id));
      setSuccessMsg("Partner removed.");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete partner.");
      setTimeout(() => setErrorMsg(""), 3500);
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredPartners.length) return;

    const reordered = [...filteredPartners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    setPartners(reordered);

    try {
      await reorderPartners(reordered);
      invalidateHomepageCache();
    } catch (err) {
      console.warn("Reorder persistence failed:", err);
    }
  };

  return {
    partners,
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
  };
}

export default useManagePartners;
