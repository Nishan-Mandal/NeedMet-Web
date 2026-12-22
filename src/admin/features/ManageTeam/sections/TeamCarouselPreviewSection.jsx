import React from "react";
import { Eye } from "lucide-react";
import TeamSection from "../../../../pages/Home/Sections/TeamSection";

export default function TeamCarouselPreviewSection({ team = [] }) {
  const activeMembers = (Array.isArray(team) ? team : [])
    .filter((m) => m && m.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-6 font-primary space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-heading font-bold text-slate-900 text-base flex items-center gap-2 m-0">
            <Eye size={18} className="text-[#0f5c3e]" />
            <span>Live Team Carousel Preview</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 m-0">
            Matches the exact responsive carousel visitors see on the homepage.
          </p>
        </div>

        <span className="inline-flex items-center self-start sm:self-center text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#0f5c3e] text-white">
          Active: {activeMembers.length}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white">
        {activeMembers.length === 0 ? (
          <div className="py-14 text-center text-slate-400 text-sm">
            No active team members found. Add or enable team members to preview the carousel.
          </div>
        ) : (
          <TeamSection members={activeMembers} />
        )}
      </div>
    </div>
  );
}
