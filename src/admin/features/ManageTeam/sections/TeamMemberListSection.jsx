import React from "react";
import { RefreshCw, Plus, Users } from "lucide-react";
import TeamMemberCard from "./TeamMemberCard";

export default function TeamMemberListSection({
  loading = false,
  items = [],
  searchQuery = "",
  disableReorder = false,
  onOpenCreate,
  onMove,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="py-20 text-center bg-white border border-slate-200 rounded-2xl">
        <RefreshCw className="animate-spin text-[#0f5c3e] mx-auto mb-3" size={28} />
        <p className="text-sm font-medium text-slate-600">Loading Team Members...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center bg-white border border-slate-200 rounded-2xl p-8">
        <Users size={44} className="mx-auto mb-3 text-slate-300" />
        <h3 className="text-base font-semibold text-slate-800">
          No Team Members found
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          {searchQuery
            ? `No team members match "${searchQuery}". Clear your search query or reset the filter.`
            : `You haven't added any team members yet. Click "Add Team Member" to showcase your team on the homepage.`}
        </p>
        <button
          type="button"
          onClick={onOpenCreate}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e8f5ee] text-[#0f5c3e] font-semibold text-xs border border-[#d1fae5] hover:bg-[#d5ede0] transition cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Team Member</span>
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
      {items.map((member, index) => (
        <TeamMemberCard
          key={member.id || index}
          member={member}
          index={index}
          totalItems={items.length}
          disableReorder={disableReorder}
          onMove={onMove}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
