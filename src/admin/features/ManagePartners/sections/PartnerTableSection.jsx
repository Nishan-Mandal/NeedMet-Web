import React, { useState } from "react";
import {
  Edit2,
  Trash2,
  Sparkles,
  Power,
  ChevronUp,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { getSafeWebsiteInfo } from "../../../../services/partnerService";

function PartnerLogoThumb({ src, name }) {
  const [imgError, setImgError] = useState(false);
  const initials = String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || "Partner logo"}
        className="w-full h-full object-contain"
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <span className="text-xs font-bold text-[#0f5c3e] select-none">
      {initials || "BP"}
    </span>
  );
}

const CATEGORY_STYLES = {
  strategic: {
    label: "Strategic",
    className: "bg-[#e8f5ee] text-[#0f5c3e] border-[#d1fae5]",
  },
  technology: {
    label: "Technology",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  service: {
    label: "Service",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

export default function PartnerTableSection({
  partners = [],
  loading = false,
  disableReorder = false,
  onEdit,
  onDelete,
  onToggleStatus,
  onMove,
}) {
  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="w-8 h-8 border-3 border-[#0f5c3e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-600">Loading partners directory...</p>
      </div>
    );
  }

  if (partners.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Sparkles size={32} className="text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-bold text-slate-700">No partners found</p>
        <p className="text-xs text-slate-500 mt-1">
          Add partners with a logo and name to populate the live showcase on the homepage.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden font-primary">
      {disableReorder && (
        <div className="px-4 py-2 bg-amber-50/70 border-b border-amber-200/60 text-[11px] font-medium text-amber-800">
          Reordering is disabled while filters or search are active. Clear filters to change display order.
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/70 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Partner</th>
              <th className="py-3.5 px-4 hidden md:table-cell">Category</th>
              <th className="py-3.5 px-4 text-center">Order</th>
              <th className="py-3.5 px-4">Visibility</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {partners.map((partner, index) => {
              const cat = CATEGORY_STYLES[partner.category];
              const displayName = String(partner.name || "").trim() || "Unnamed Partner";
              const websiteInfo = getSafeWebsiteInfo(partner.website);
              return (
                <tr
                  key={partner.id}
                  className="hover:bg-slate-50/60 transition-colors group"
                >
                  {/* Partner Info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-11 rounded-xl bg-slate-50 border border-slate-200/70 p-1.5 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform overflow-hidden">
                        <PartnerLogoThumb
                          src={partner.logo || partner.img}
                          name={displayName}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900 text-sm truncate">
                            {displayName}
                          </span>
                          {websiteInfo && (
                            <a
                              href={websiteInfo.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-[#0f5c3e] transition shrink-0"
                              title={websiteInfo.href}
                              aria-label={`Visit ${displayName} website`}
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        {partner.description ? (
                          <span className="text-[11px] text-slate-500 truncate block max-w-[260px]">
                            {partner.description}
                          </span>
                        ) : websiteInfo ? (
                          <a
                            href={websiteInfo.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-[#0f5c3e] hover:underline font-mono truncate block max-w-[260px]"
                          >
                            {websiteInfo.label}
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-mono">
                            No website
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4 hidden md:table-cell">
                    {cat ? (
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cat.className}`}
                      >
                        {cat.label}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">General</span>
                    )}
                  </td>

                  {/* Display Order with Up/Down Buttons */}
                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200/70">
                      <span className="font-mono font-bold text-slate-700 text-xs min-w-[22px]">
                        #{index + 1}
                      </span>
                      {onMove && (
                        <div className="flex flex-col -space-y-1">
                          <button
                            type="button"
                            disabled={disableReorder || index === 0}
                            onClick={() => onMove(partner.id, "up")}
                            className="text-slate-400 hover:text-[#0f5c3e] disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed p-0.5"
                            title="Move Up"
                            aria-label={`Move ${partner.name} up`}
                          >
                            <ChevronUp size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={disableReorder || index === partners.length - 1}
                            onClick={() => onMove(partner.id, "down")}
                            className="text-slate-400 hover:text-[#0f5c3e] disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed p-0.5"
                            title="Move Down"
                            aria-label={`Move ${partner.name} down`}
                          >
                            <ChevronDown size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Active Toggle Status */}
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(partner.id, partner.isActive !== false)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer whitespace-nowrap ${
                        partner.isActive !== false
                          ? "bg-emerald-50 text-[#0f5c3e] border-[#d1fae5] hover:bg-emerald-100"
                          : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                      }`}
                      title={
                        partner.isActive !== false
                          ? "Visible on homepage (Click to hide)"
                          : "Hidden from homepage (Click to show)"
                      }
                    >
                      <Power size={10} />
                      <span>{partner.isActive !== false ? "Active" : "Hidden"}</span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(partner)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#0f5c3e] hover:bg-[#e8f5ee] transition cursor-pointer"
                        title="Edit Partner"
                        aria-label={`Edit ${partner.name}`}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(partner)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Delete Partner"
                        aria-label={`Delete ${partner.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
