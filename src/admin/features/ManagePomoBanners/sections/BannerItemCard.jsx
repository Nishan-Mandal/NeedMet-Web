import React from "react";
import {
  ArrowUp,
  ArrowDown,
  Monitor,
  Smartphone,
  Link as LinkIcon,
  ToggleLeft,
  ToggleRight,
  Eye,
  Edit2,
  Trash2,
  ExternalLink,
} from "lucide-react";

export default function BannerItemCard({
  item,
  index,
  totalItems,
  disableReorder = false,
  onMove,
  onToggleStatus,
  onPreview,
  onEdit,
  onDelete,
}) {
  const isActive = item.isActive !== false;
  const mobileImg = item.imageUrl || item.image || "";
  const desktopImg = item.webUrl || item.weburl || "";
  const route = item.route || item.redirectUrl || "";
  const isExternal = /^https?:\/\//i.test(route);

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-[#0f5c3e]/40 hover:shadow-sm transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
      {/* Left: Reorder + Thumbnails + Details */}
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 w-full lg:w-auto min-w-0">
        {/* Reorder Buttons */}
        <div className="flex flex-col items-center gap-0.5 shrink-0 bg-slate-50 p-1 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => onMove(item.id, "up")}
            disabled={disableReorder || index === 0}
            className="p-1 text-slate-400 hover:text-[#0f5c3e] disabled:opacity-25 disabled:pointer-events-none transition cursor-pointer"
            title="Move up"
            aria-label={`Move ${item.title || "banner"} up`}
          >
            <ArrowUp size={13} />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-600">
            #{index + 1}
          </span>
          <button
            type="button"
            onClick={() => onMove(item.id, "down")}
            disabled={disableReorder || index === totalItems - 1}
            className="p-1 text-slate-400 hover:text-[#0f5c3e] disabled:opacity-25 disabled:pointer-events-none transition cursor-pointer"
            title="Move down"
            aria-label={`Move ${item.title || "banner"} down`}
          >
            <ArrowDown size={13} />
          </button>
        </div>

        {/* Dual Thumbnails */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-28 sm:w-32 h-14 sm:h-16 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
            {desktopImg ? (
              <img
                src={desktopImg}
                alt={`${item.title || "Banner"} desktop`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <Monitor size={18} className="text-slate-400" />
            )}
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-slate-900/70 text-[9px] text-white rounded font-mono leading-none">
              Web
            </span>
          </div>

          <div className="relative w-12 h-14 sm:h-16 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
            {mobileImg ? (
              <img
                src={mobileImg}
                alt={`${item.title || "Banner"} mobile`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <Smartphone size={16} className="text-slate-400" />
            )}
            <span className="absolute bottom-1 right-1 px-1 py-0.5 bg-slate-900/70 text-[8px] text-white rounded font-mono leading-none">
              Mob
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-slate-900 text-sm truncate max-w-xs m-0">
              {item.title || "Untitled Banner"}
            </h4>
            <span
              className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                isActive
                  ? "bg-[#e8f5ee] text-[#0f5c3e] border-[#d1fae5]"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              {isActive ? "Active" : "Hidden"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 mt-1.5 text-xs text-slate-500 flex-wrap">
            {route ? (
              isExternal ? (
                <a
                  href={route}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-50 hover:bg-[#e8f5ee] hover:text-[#0f5c3e] px-2 py-0.5 rounded-md border border-slate-200/80 text-slate-700 transition"
                >
                  <ExternalLink size={11} className="shrink-0" />
                  <span className="truncate max-w-[200px]">{route}</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/80 text-slate-700">
                  <LinkIcon size={11} className="text-slate-400 shrink-0" />
                  <span className="truncate max-w-[200px]">{route}</span>
                </span>
              )
            ) : (
              <span className="text-slate-400 italic text-[11px]">No redirect link</span>
            )}

            {item.updatedAt && (
              <span className="text-[11px] text-slate-400">
                Updated {new Date(item.updatedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 shrink-0">
        <button
          type="button"
          onClick={() => onToggleStatus(item)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
            isActive
              ? "bg-[#e8f5ee] text-[#0f5c3e] border-[#d1fae5] hover:bg-emerald-100/70"
              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70"
          }`}
          title={isActive ? "Hide from homepage" : "Show on homepage"}
        >
          {isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
          <span>{isActive ? "Active" : "Hidden"}</span>
        </button>

        <button
          type="button"
          onClick={() => onPreview(item)}
          className="p-2 rounded-xl text-slate-600 hover:text-[#0f5c3e] hover:bg-[#e8f5ee] border border-slate-200 transition cursor-pointer"
          title="Preview on desktop & mobile"
          aria-label={`Preview ${item.title || "banner"}`}
        >
          <Eye size={15} />
        </button>

        <button
          type="button"
          onClick={() => onEdit(item)}
          className="p-2 rounded-xl text-slate-600 hover:text-[#0f5c3e] hover:bg-[#e8f5ee] border border-slate-200 transition cursor-pointer"
          title="Edit banner"
          aria-label={`Edit ${item.title || "banner"}`}
        >
          <Edit2 size={15} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(item)}
          className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition cursor-pointer"
          title="Delete banner"
          aria-label={`Delete ${item.title || "banner"}`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
