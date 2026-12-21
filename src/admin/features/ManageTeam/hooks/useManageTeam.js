import { useState, useEffect, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getHomeTeamMembers,
  saveTeamMembers,
  toggleTeamMemberStatus,
  reorderTeamMembers,
  deleteTeamMember,
} from "../services/homeTeamService";
import { uploadTeamMemberPhoto } from "../../../../services/firebase/storage/teamImageService";

const EMPTY_FORM = {
  id: "",
  name: "",
  designation: "",
  photo: "",
  order: 0,
  isActive: true,
};

export function useManageTeam() {
  const queryClient = useQueryClient();
  const [docId, setDocId] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // "list" | "preview"
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [pendingPhotoFile, setPendingPhotoFile] = useState(null);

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

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const result = await getHomeTeamMembers();
      setDocId(result.docId);
      setTeam(result.team || []);
    } catch (err) {
      console.error("Failed to load team members:", err);
      setErrorMsg(err.message || "Unable to fetch team members from Firestore.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const total = team.length;
    const active = team.filter((m) => m.isActive !== false).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [team]);

  const isFiltered = statusFilter !== "all" || Boolean(searchQuery.trim());

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return team.filter((item) => {
      const matchesSearch =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.designation?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive !== false) ||
        (statusFilter === "inactive" && item.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [team, searchQuery, statusFilter]);

  const handleOpenCreate = () => {
    setEditingMember(null);
    setPendingPhotoFile(null);
    setErrorMsg("");
    setFormData({
      ...EMPTY_FORM,
      order: team.length,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member) => {
    setEditingMember(member);
    setPendingPhotoFile(null);
    setErrorMsg("");
    setFormData({
      id: member.id || "",
      name: member.name || "",
      designation: member.designation || "",
      photo: member.photo || "",
      order: typeof member.order === "number" ? member.order : 0,
      isActive: member.isActive !== false,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMember(null);
    setPendingPhotoFile(null);
    setFormData(EMPTY_FORM);
  };

  const handleSelectPhoto = (file) => {
    setErrorMsg("");
    setPendingPhotoFile(file || null);
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.designation.trim()) {
      setErrorMsg("Name and designation are required.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      let finalPhotoUrl = formData.photo || "";
      if (pendingPhotoFile) {
        setUploading(true);
        try {
          finalPhotoUrl = await uploadTeamMemberPhoto(pendingPhotoFile);
        } finally {
          setUploading(false);
        }
      }

      const memberPayload = {
        ...formData,
        photo: finalPhotoUrl,
      };

      let updatedItems = [...team];

      if (editingMember) {
        updatedItems = updatedItems.map((m) =>
          m.id === editingMember.id ? { ...m, ...memberPayload } : m
        );
      } else {
        updatedItems.push({
          ...memberPayload,
          id: `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          order: team.length,
        });
      }

      const saved = await saveTeamMembers({ docId, items: updatedItems });
      setTeam(saved);
      invalidateHomepageCache();
      handleCloseModal();
      showSuccess(
        editingMember
          ? `Updated "${formData.name.trim()}" successfully.`
          : `Added "${formData.name.trim()}" to the team.`
      );
    } catch (err) {
      console.error("Save team member error:", err);
      setErrorMsg(err.message || "Failed to save team member.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (member) => {
    try {
      setErrorMsg("");
      const newStatus = member.isActive === false;
      const updated = await toggleTeamMemberStatus({
        docId,
        items: team,
        memberId: member.id,
        newStatus,
      });
      setTeam(updated);
      invalidateHomepageCache();
      showSuccess(
        `"${member.name}" is now ${newStatus ? "visible" : "hidden"} on the homepage.`
      );
    } catch (err) {
      console.error("Toggle status error:", err);
      setErrorMsg("Failed to update team member visibility.");
    }
  };

  const handleMove = async (memberId, direction) => {
    if (isFiltered) return;
    const index = team.findIndex((m) => m.id === memberId);
    if (index === -1) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= team.length) return;

    const previous = team;
    const reordered = [...team];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setTeam(reordered);

    try {
      const persisted = await reorderTeamMembers({ docId, items: reordered });
      setTeam(persisted);
      invalidateHomepageCache();
    } catch (err) {
      console.error("Reorder error:", err);
      setTeam(previous);
      setErrorMsg("Failed to persist team ordering.");
    }
  };

  const handleRequestDelete = (member) => {
    setDeleteTarget(member);
  };

  const handleCancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setErrorMsg("");
      const updated = await deleteTeamMember({
        docId,
        items: team,
        memberId: deleteTarget.id,
      });
      setTeam(updated);
      invalidateHomepageCache();
      showSuccess(`Removed "${deleteTarget.name}" from the team.`);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Delete team member error:", err);
      setErrorMsg("Failed to delete team member.");
    } finally {
      setDeleting(false);
    }
  };

  return {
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
    setPendingPhotoFile,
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
  };
}

export default useManageTeam;
