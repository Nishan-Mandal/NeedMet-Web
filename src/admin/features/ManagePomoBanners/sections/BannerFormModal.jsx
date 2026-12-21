import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Images,
  Monitor,
  Smartphone,
  UploadCloud,
  RefreshCw,
  Trash2,
  Link as LinkIcon,
  ToggleLeft,
  ToggleRight,
  Check,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import BannerDevicePreview from "./BannerDevicePreview";
import { PRESET_ROUTES } from "../utils/bannerUtils";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function BannerAssetDropzone({
  label,
  ratioHint,
  icon: Icon,
  value,
  pendingFile,
  previewUrl,
  onSelectFile,
  onUrlChange,
  onRemove,
  disabled = false,
  extraAction = null,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [error, setError] = useState("");

  const displaySrc = previewUrl || value || "";

  const handleFile = (file) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError("Invalid format. Use PNG, JPG, or WebP.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("File exceeds 10MB limit.");
      return;
    }
    setError("");
    setShowUrl(false);
    onSelectFile(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Icon size={15} className="text-[#0f5c3e]" />
          <span>{label}</span>
          <span className="text-[10px] font-mono font-normal text-slate-400">
            ({ratioHint})
          </span>
        </label>

        <div className="flex items-center gap-2.5">
          {extraAction}
          <button
            type="button"
            onClick={() => setShowUrl((prev) => !prev)}
            className="text-[11px] font-semibold text-[#0f5c3e] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <LinkIcon size={11} />
            <span>{showUrl ? "Upload File" : "Paste URL"}</span>
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {showUrl ? (
        <input
          type="url"
          placeholder="https://... banner image URL"
          value={value}
          onChange={(e) => {
            if (pendingFile) onSelectFile(null);
            onUrlChange(e.target.value);
          }}
          className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 transition"
        />
      ) : displaySrc ? (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200">
          <div className="w-24 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            <img
              src={displaySrc}
              alt={label}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                pendingFile
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-[#e8f5ee] text-[#0f5c3e] border-[#d1fae5]"
              }`}
            >
              <CheckCircle2 size={10} />
              <span>{pendingFile ? "Will upload on Save" : "Ready"}</span>
            </span>
            <p className="text-[11px] text-slate-500 truncate mt-1 m-0">
              {pendingFile ? pendingFile.name : value}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="p-1.5 rounded-lg text-slate-600 hover:text-[#0f5c3e] hover:bg-[#e8f5ee] transition cursor-pointer disabled:opacity-50"
              title="Replace image"
            >
              <RefreshCw size={14} />
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={onRemove}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
              title="Remove image"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`p-4 rounded-xl border-2 border-dashed text-center cursor-pointer transition select-none ${
            isDragging
              ? "border-[#0f5c3e] bg-[#e8f5ee]/50"
              : "border-slate-200 bg-white hover:border-[#0f5c3e]/60 hover:bg-[#e8f5ee]/10"
          }`}
        >
          <UploadCloud size={20} className="mx-auto text-[#0f5c3e] mb-1" />
          <p className="text-xs font-semibold text-slate-700 m-0">
            Drag &amp; drop or <span className="text-[#0f5c3e] underline">browse</span>
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5 m-0">
            PNG, JPG, WebP · Uploaded when you save
          </p>
        </div>
      )}

      {error && (
        <p className="text-[11px] text-rose-600 flex items-center gap-1 m-0">
          <AlertCircle size={12} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default function BannerFormModal({
  isOpen = false,
  onClose,
  onSubmit,
  formData,
  setFormData,
  pendingDesktopFile = null,
  setPendingDesktopFile,
  pendingMobileFile = null,
  setPendingMobileFile,
  editingBanner,
  saveLoading = false,
}) {
  const [desktopPreviewUrl, setDesktopPreviewUrl] = useState("");
  const [mobilePreviewUrl, setMobilePreviewUrl] = useState("");

  useEffect(() => {
    if (!pendingDesktopFile) {
      setDesktopPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(pendingDesktopFile);
    setDesktopPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingDesktopFile]);

  useEffect(() => {
    if (!pendingMobileFile) {
      setMobilePreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(pendingMobileFile);
    setMobilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingMobileFile]);

  if (!isOpen) return null;

  const hasPendingUploads = Boolean(pendingDesktopFile || pendingMobileFile);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={() => {
        if (!saveLoading) onClose();
      }}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#e8f5ee] text-[#0f5c3e] rounded-xl border border-[#d1fae5]">
              <Images size={20} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-heading text-slate-900 m-0">
                {editingBanner ? "Edit Home Banner" : "Add Home Banner"}
              </h3>
              <p className="text-xs text-slate-500 m-0">
                Configure responsive desktop &amp; mobile assets and redirect destination.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saveLoading}
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-6">
            {/* Left: Fields */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Banner Name / Label *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Festive Offer Banner, Verified Salons"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
                />
              </div>

              <BannerAssetDropzone
                label="Desktop Banner"
                ratioHint="16:4"
                icon={Monitor}
                value={formData.webUrl}
                pendingFile={pendingDesktopFile}
                previewUrl={desktopPreviewUrl}
                disabled={saveLoading}
                onSelectFile={setPendingDesktopFile}
                onUrlChange={(val) => setFormData((prev) => ({ ...prev, webUrl: val }))}
                onRemove={() => {
                  setPendingDesktopFile(null);
                  setFormData((prev) => ({ ...prev, webUrl: "" }));
                }}
              />

              <BannerAssetDropzone
                label="Mobile Banner"
                ratioHint="14:7"
                icon={Smartphone}
                value={formData.imageUrl}
                pendingFile={pendingMobileFile}
                previewUrl={mobilePreviewUrl}
                disabled={saveLoading}
                onSelectFile={setPendingMobileFile}
                onUrlChange={(val) => setFormData((prev) => ({ ...prev, imageUrl: val }))}
                onRemove={() => {
                  setPendingMobileFile(null);
                  setFormData((prev) => ({ ...prev, imageUrl: "" }));
                }}
                extraAction={
                  formData.webUrl && !formData.imageUrl && !pendingMobileFile ? (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, imageUrl: prev.webUrl }))
                      }
                      className="text-[11px] text-slate-500 hover:text-[#0f5c3e] font-medium cursor-pointer"
                    >
                      Copy desktop URL
                    </button>
                  ) : null
                }
              />

              {/* Redirect Route */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Redirect Destination <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="/listings/category/salons or https://..."
                  value={formData.route}
                  onChange={(e) => setFormData({ ...formData, route: e.target.value })}
                  className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
                />

                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400">Presets:</span>
                  {PRESET_ROUTES.map((preset) => (
                    <button
                      key={preset.route}
                      type="button"
                      onClick={() => setFormData({ ...formData, route: preset.route })}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#e8f5ee] hover:text-[#0f5c3e] text-[11px] text-slate-600 transition cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visibility Toggle */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <span className="block text-xs font-bold text-slate-800">
                    Visible on Homepage
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    Toggle off to keep this banner as a hidden draft.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
                  }
                  className="text-[#0f5c3e] cursor-pointer"
                  aria-label="Toggle visibility"
                >
                  {formData.isActive ? (
                    <ToggleRight size={28} />
                  ) : (
                    <ToggleLeft size={28} className="text-slate-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Right: Live Preview */}
            <div className="lg:col-span-5">
              <BannerDevicePreview
                webUrl={desktopPreviewUrl || formData.webUrl}
                imageUrl={mobilePreviewUrl || formData.imageUrl}
                route={formData.route}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saveLoading}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saveLoading}
              className="px-5 py-2 rounded-full bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white font-semibold text-xs shadow-sm transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {saveLoading ? (
                <RefreshCw size={14} className="animate-spin text-white" />
              ) : (
                <Check size={14} />
              )}
              <span>
                {saveLoading
                  ? hasPendingUploads
                    ? "Uploading & Saving..."
                    : "Saving..."
                  : editingBanner
                  ? "Save Changes"
                  : "Create Banner"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
