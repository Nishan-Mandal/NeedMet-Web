import React from "react";
import {
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";

export default function TeamMemberCard({
  member,
  index,
  totalItems,
  disableReorder = false,
  onMove,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isActive = member.isActive !== false;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition">
      {/* Left: Order + Photo + Details */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onMove(member.id, "up")}
            disabled={disableReorder || index === 0}
            title="Move up"
            aria-label={`Move ${member.name} up`}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <ArrowUp size={14} />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-400">
            #{index + 1}
          </span>
          <button
            type="button"
            onClick={() => onMove(member.id, "down")}
            disabled={disableReorder || index === totalItems - 1}
            title="Move down"
            aria-label={`Move ${member.name} down`}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
          >
            <ArrowDown size={14} />
          </button>
        </div>

        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#e8f5ee] border border-slate-200 shrink-0 flex items-center justify-center">
          {member.photo ? (
            <img
              src={member.photo}
              alt={member.name || "Team member"}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <span className="text-lg font-bold text-[#0f5c3e]">
              {(member.name || "NM").slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-slate-900 truncate m-0">
              {member.name}
            </h4>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-500 border border-slate-200"
              }`}
            >
              {isActive ? "Active" : "Hidden"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate m-0">
            {member.designation}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
        <button
          type="button"
          onClick={() => onToggleStatus(member)}
          title={isActive ? "Hide from homepage" : "Show on homepage"}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
            isActive
              ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
          }`}
        >
          {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
          <span>{isActive ? "Hide" : "Show"}</span>
        </button>

        <button
          type="button"
          onClick={() => onEdit(member)}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Edit2 size={14} />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(member)}
          className="p-2 rounded-xl text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
          title="Delete team member"
          aria-label={`Delete ${member.name}`}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
