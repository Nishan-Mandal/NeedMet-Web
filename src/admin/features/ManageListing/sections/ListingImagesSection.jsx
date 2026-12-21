import React, { useRef, useState } from "react";
import {
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  Star,
  Link as LinkIcon,
  Plus,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB before WebP compression

export default function ListingImagesSection({
  imageItems = [],
  onAddFiles,
  onAddUrl,
  onRemoveItem,
  onSetCover,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [error, setError] = useState("");

  const pendingCount = imageItems.filter((item) => item.type === "file").length;

  const validateAndAddFiles = (rawFiles) => {
    const files = Array.from(rawFiles || []);
    if (files.length === 0) return;

    const valid = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
        setError("Only PNG, JPG, and WebP images are supported.");
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 10MB limit.`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length > 0) {
      if (valid.length === files.length) setError("");
      onAddFiles(valid);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddUrlSubmit = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setError("Please enter a valid http:// or https:// image URL.");
      return;
    }
    setError("");
    onAddUrl(trimmed);
    setUrlDraft("");
    setShowUrlInput(false);
  };

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
            <ImageIcon size={16} />
            <span>Business Photos &amp; Cover Preview</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1 m-0">
            The first photo is used as the cover image. Selected files are compressed to WebP and uploaded only when you save.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {pendingCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
              <Clock size={12} />
              <span>
                {pendingCount} {pendingCount === 1 ? "photo" : "photos"} queued for save
              </span>
            </span>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowUrlInput((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#e8f5ee] hover:border-[#d1fae5] hover:text-[#0f5c3e] text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <LinkIcon size={13} />
            <span>{showUrlInput ? "Hide URL Input" : "Add Image URL"}</span>
          </button>
        </div>
      </div>

      {/* Optional URL Input */}
      {showUrlInput && (
        <div className="flex flex-col sm:flex-row gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <input
            type="url"
            placeholder="https://example.com/shop-photo.jpg"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddUrlSubmit();
              }
            }}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15"
          />
          <button
            type="button"
            onClick={handleAddUrlSubmit}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs font-semibold transition cursor-pointer shrink-0"
          >
            <Plus size={14} />
            <span>Add Photo</span>
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        multiple
        onChange={(e) => validateAndAddFiles(e.target.files)}
        className="hidden"
      />

      {/* Upload Dropzone + Live Gallery Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Dropzone */}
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
            validateAndAddFiles(e.dataTransfer.files);
          }}
          onClick={() => {
            if (!disabled) fileInputRef.current?.click();
          }}
          className={`lg:col-span-4 rounded-2xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center transition cursor-pointer select-none min-h-[180px] ${
            isDragging
              ? "border-[#0f5c3e] bg-[#e8f5ee]/60"
              : "border-slate-200 bg-[#f7faf8] hover:border-[#0f5c3e]/60 hover:bg-[#e8f5ee]/25"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-[#0f5c3e] mb-3">
            <UploadCloud size={24} />
          </div>
          <p className="text-sm font-bold text-slate-800 m-0">
            Drag &amp; drop photos here
          </p>
          <p className="text-xs text-slate-500 mt-1 m-0">
            or <span className="text-[#0f5c3e] font-semibold underline">browse files</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-2 m-0">
            PNG, JPG, WebP · Multiple allowed · Uploaded on Save
          </p>
        </div>

        {/* Preview Grid */}
        <div className="lg:col-span-8">
          {imageItems.length === 0 ? (
            <div className="h-full min-h-[180px] rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-col items-center justify-center text-center p-6">
              <ImageIcon size={32} className="text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600 m-0">
                No photos added yet
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm m-0">
                Upload storefront, interior, or product photos to help customers recognize this business instantly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {imageItems.map((item, index) => {
                const isCover = index === 0;
                const isPending = item.type === "file";

                return (
                  <div
                    key={item.id}
                    className={`group relative rounded-xl overflow-hidden border bg-slate-100 aspect-4/3 transition ${
                      isCover
                        ? "border-[#0f5c3e] ring-2 ring-[#0f5c3e]/20"
                        : "border-slate-200 hover:border-[#0f5c3e]/50"
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.name || `Listing photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 pointer-events-none">
                      {isCover ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0f5c3e] text-white text-[10px] font-bold shadow-xs">
                          <Star size={10} className="fill-current" />
                          Cover
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-900/65 text-white text-[10px] font-mono">
                          #{index + 1}
                        </span>
                      )}

                      {isPending ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[9px] font-bold shadow-xs">
                          <Clock size={9} />
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-600/90 text-white text-[9px] font-bold shadow-xs">
                          <CheckCircle2 size={9} />
                          Saved
                        </span>
                      )}
                    </div>

                    {/* Hover Actions */}
                    <div className="absolute inset-0 bg-slate-900/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2 gap-1">
                      {!isCover ? (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onSetCover(item.id)}
                          className="px-2 py-1 rounded-lg bg-white/95 hover:bg-white text-slate-900 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                          title="Set as cover image"
                        >
                          <Star size={10} />
                          <span>Set Cover</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer transition"
                        title="Remove photo"
                        aria-label={`Remove photo ${index + 1}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
