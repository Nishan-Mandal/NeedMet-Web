import React, { useState, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import ActionHeader from "../../components/ActionHeader";
import {
  TeamMemberListSection,
  TeamMemberFormModal,
} from "./Sections";
import {
  getHomeTeamMembers,
  saveTeamMembers,
  toggleTeamMemberStatus,
  reorderTeamMembers,
  deleteTeamMember,
} from "../../services/homeTeamService";
import { uploadTeamMemberPhoto } from "../../../services/firebase/storage/teamImageService";

export default function ManageTeam() {
  const queryClient = useQueryClient();
  const [docId, setDocId] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    designation: "",
    photo: "",
    order: 0,
    isActive: true,
  });

  const invalidateHomepageCache = () => {
    try {
      if (queryClient) {
        queryClient.invalidateQueries({ queryKey: ["homeDetails"] });
      }
    } catch (err) {
      console.warn("Could not invalidate homeDetails cache:", err);
    }
  };

  const loadData = async () => {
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
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    return team.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.designation?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive !== false) ||
        (statusFilter === "inactive" && item.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [team, searchQuery, statusFilter]);

  const totalCount = team.length;
  const activeCount = team.filter((m) => m.isActive !== false).length;
  const inactiveCount = totalCount - activeCount;

  const handleOpenCreate = () => {
    setEditingMember(null);
    setFormData({
      id: "",
      name: "",
      designation: "",
      photo: "",
      order: team.length,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member) => {
    setEditingMember(member);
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

  const handlePhotoUpload = async (file) => {
    try {
      setUploading(true);
      setErrorMsg("");
      const downloadUrl = await uploadTeamMemberPhoto(file);
      setFormData((prev) => ({ ...prev, photo: downloadUrl }));
      setSuccessMsg("Photo compressed and uploaded.");
    } catch (err) {
      console.error("Photo upload error:", err);
      setErrorMsg(`Failed to upload photo: ${err.message}`);
    } finally {
      setUploading(false);
    }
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
      let updatedItems = [...team];

      if (editingMember) {
        updatedItems = updatedItems.map((m) =>
          m.id === editingMember.id ? { ...m, ...formData } : m
        );
      } else {
        updatedItems.push({
          ...formData,
          id: `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          order: team.length,
        });
      }

      const saved = await saveTeamMembers({ docId, items: updatedItems });
      setTeam(saved);
      invalidateHomepageCache();
      setIsModalOpen(false);
      setSuccessMsg(
        editingMember
          ? `Updated "${formData.name}" successfully.`
          : `Added "${formData.name}" to the team.`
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
      const newStatus = member.isActive === false;
      const updated = await toggleTeamMemberStatus({
        docId,
        items: team,
        memberId: member.id,
        newStatus,
      });
      setTeam(updated);
      invalidateHomepageCache();
      setSuccessMsg(
        `"${member.name}" is now ${newStatus ? "visible" : "hidden"} on the homepage.`
      );
    } catch (err) {
      console.error("Toggle status error:", err);
      setErrorMsg("Failed to update team member visibility.");
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= team.length) return;

    const reordered = [...team];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    try {
      const persisted = await reorderTeamMembers({ docId, items: reordered });
      setTeam(persisted);
      invalidateHomepageCache();
    } catch (err) {
      console.error("Reorder error:", err);
      setErrorMsg("Failed to persist team ordering.");
    }
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Remove "${member.name}" from the team? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const updated = await deleteTeamMember({
        docId,
        items: team,
        memberId: member.id,
      });
      setTeam(updated);
      invalidateHomepageCache();
      setSuccessMsg(`Removed "${member.name}" from the team.`);
    } catch (err) {
      console.error("Delete team member error:", err);
      setErrorMsg("Failed to delete team member.");
    }
  };

  return (
    <div className="space-y-5">
      <ActionHeader
        filters={[
          { label: "All", value: "all", count: totalCount },
          { label: "Active", value: "active", count: activeCount },
          { label: "Hidden", value: "inactive", count: inactiveCount },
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
      />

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

      <TeamMemberListSection
        loading={loading}
        items={filteredItems}
        searchQuery={searchQuery}
        onOpenCreate={handleOpenCreate}
        onMove={handleMove}
        onToggleStatus={handleToggleStatus}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      <TeamMemberFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveForm}
        formData={formData}
        setFormData={setFormData}
        editingMember={editingMember}
        saving={saving}
        uploading={uploading}
        onPhotoUpload={handlePhotoUpload}
      />
    </div>
  );
}
