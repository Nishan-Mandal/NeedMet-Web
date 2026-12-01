import React, { useRef, useState } from "react";
import {
  X,
  Users,
  UploadCloud,
  Loader2,
  Trash2,
  Check,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB before compression

export default function TeamMemberFormModal({
  isOpen = false,
  onClose,
  onSubmit,
  formData,
  setFormData,
  editingMember,
  saving = false,
  uploading = false,
  onPhotoUpload,
}) {
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  if (!isOpen) return null;

  const validateAndTriggerUpload = async (file) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setUploadError("Invalid format. Please upload PNG, JPG, or WebP.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("File exceeds 10MB limit. Please choose a smaller image.");
      return;
    }

    setUploadError("");
    await onPhotoUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndTriggerUpload(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#e8f5ee] text-[#0f5c3e] rounded-xl border border-[#d1fae5]">
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-slate-900 m-0">
                {editingMember ? "Edit Team Member" : "Add Team Member"}
              </h3>
              <p className="text-xs text-slate-500 m-0">
                Photos are automatically compressed to WebP before upload.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto">
          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Member Photo <span className="text-rose-500">*</span>
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-4 transition flex items-center gap-4 ${
                isDragging
                  ? "border-[#0f5c3e] bg-[#e8f5ee]/50"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                {uploading ? (
                  <Loader2 size={24} className="animate-spin text-[#0f5c3e]" />
                ) : formData.photo ? (
                  <img
                    src={formData.photo}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UploadCloud size={24} className="text-slate-400" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => validateAndTriggerUpload(e.target.files?.[0])}
                  className="hidden"
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#0f5c3e] hover:text-[#0f5c3e] text-xs font-semibold text-slate-700 transition cursor-pointer disabled:opacity-50"
                  >
                    {uploading ? "Compressing & Uploading..." : formData.photo ? "Change Photo" : "Upload Photo"}
                  </button>
                  {formData.photo && !uploading && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, photo: "" }))}
                      className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Remove photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 m-0">
                  PNG, JPG or WebP · Auto-compressed to WebP (~150KB max)
                </p>
              </div>
            </div>

            {uploadError && (
              <p className="text-xs text-rose-600 mt-1.5 m-0">{uploadError}</p>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ananya Sen"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
            />
          </div>

          {/* Designation */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Designation / Role <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Co-Founder & CEO, Operations Lead"
              value={formData.designation}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, designation: e.target.value }))
              }
              className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
            />
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-xs font-semibold text-slate-700 block">
                Visible on Homepage
              </span>
              <span className="text-[11px] text-slate-400">
                Hide inactive members without deleting them.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
              }
              className="text-[#0f5c3e] cursor-pointer"
            >
              {formData.isActive ? (
                <ToggleRight size={28} />
              ) : (
                <ToggleLeft size={28} className="text-slate-400" />
              )}
            </button>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0f5c3e] text-white hover:bg-[#0c4a32] transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Check size={14} />
              )}
              <span>{saving ? "Saving..." : editingMember ? "Save Changes" : "Add Member"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
