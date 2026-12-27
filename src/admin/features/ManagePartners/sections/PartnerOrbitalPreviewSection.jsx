import React from "react";
import { Eye } from "lucide-react";
import PartnerNetworkSection from "../../../../pages/Home/Sections/PartnerNetworkSection";

export default function PartnerMarqueePreviewSection({ partners = [] }) {
  const activeBrands = (Array.isArray(partners) ? partners : []).filter(
    (b) => b && b.isActive !== false && (b.logo || b.img || b.name)
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-6 font-primary space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-heading font-bold text-slate-900 text-base flex items-center gap-2 m-0">
            <Eye size={18} className="text-[#0f5c3e]" />
            <span>Live Partners Carousel Preview</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 m-0">
            Matches the exact responsive showcase visitors see on the homepage.
          </p>
        </div>

        <span className="inline-flex items-center self-start sm:self-center text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#0f5c3e] text-white">
          Active: {activeBrands.length}
        </span>
      </div>

      {/* Embedded Live Showcase */}
      <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white">
        {activeBrands.length === 0 ? (
          <div className="py-14 text-center text-slate-400 text-sm">
            No active partners found. Enable or add partners to preview the carousel.
          </div>
        ) : (
          <PartnerNetworkSection previewPartners={activeBrands} />
        )}
      </div>
    </div>
  );
}

export { PartnerMarqueePreviewSection as PartnerOrbitalPreviewSection };
