import React from "react";
import { RefreshCw, Plus, Images } from "lucide-react";
import BannerItemCard from "./BannerItemCard";

export default function BannerListSection({
  loading = false,
  items = [],
  searchQuery = "",
  disableReorder = false,
  onOpenCreate,
  onMove,
  onToggleStatus,
  onPreview,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="py-20 text-center bg-white border border-slate-200 rounded-2xl">
        <RefreshCw className="animate-spin text-[#0f5c3e] mx-auto mb-3" size={28} />
        <p className="text-sm font-medium text-slate-600">Loading Home Banners...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center bg-white border border-slate-200 rounded-2xl p-8">
        <Images size={44} className="mx-auto mb-3 text-slate-300" />
        <h3 className="text-base font-semibold text-slate-800 m-0">
          No Home Banners found
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          {searchQuery
            ? `No banners match "${searchQuery}". Clear your search or reset the filter.`
            : `You haven't added any homepage banners yet. Click "Add Banner" to create your first one.`}
        </p>
        <button
          type="button"
          onClick={onOpenCreate}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e8f5ee] text-[#0f5c3e] font-semibold text-xs border border-[#d1fae5] hover:bg-[#d5ede0] transition cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Banner</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {disableReorder && (
        <div className="px-4 py-2 rounded-xl bg-amber-50/80 border border-amber-200/70 text-[11px] font-medium text-amber-800">
          Reordering is disabled while filters or search are active. Clear filters to change display order.
        </div>
      )}
      {items.map((item, index) => (
        <BannerItemCard
          key={item.id || index}
          item={item}
          index={index}
          totalItems={items.length}
          disableReorder={disableReorder}
          onMove={onMove}
          onToggleStatus={onToggleStatus}
          onPreview={onPreview}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
