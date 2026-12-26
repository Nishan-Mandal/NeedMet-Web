import React from "react";
import { Link } from "react-router-dom";
import {
  Store,
  Phone,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
  Trash2,
  BarChart2,
  QrCode,
  Pencil,
} from "lucide-react";

export default function ListingItemRow({
  item,
  isActionLoading = false,
  isSelected = false,
  onToggleSelect,
  onOpenPoster,
  onToggleVerify,
  onDeleteListing,
}) {
  const isVerified = Boolean(item.verifiedBy);
  const firstImage =
    Array.isArray(item.images) && item.images.length > 0
      ? typeof item.images[0] === "string"
        ? item.images[0]
        : item.images[0].thumbUrl || item.images[0].fullUrl
      : null;

  const rowBg = isSelected
    ? "bg-[#f2f9f5]"
    : "bg-white group-hover:bg-[#f2f9f5]";

  return (
    <tr className={`group transition ${isSelected ? "bg-[#e8f5ee]/50" : "hover:bg-[#e8f5ee]/30"}`}>
      <td className="pl-4 pr-2 py-3.5 w-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect?.(item)}
          aria-label={`Select ${item.name || "Untitled listing"}`}
          className="w-4 h-4 rounded border-slate-300 text-[#0f5c3e] focus:ring-[#0f5c3e] accent-[#0f5c3e] cursor-pointer"
        />
      </td>
      <td className="px-3 py-3.5 max-w-[220px]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
            {firstImage ? (
              <img
                src={firstImage}
                alt={item.name || "Listing"}
                className="w-full h-full object-cover"
              />
            ) : (
              <Store size={16} className="text-slate-400" />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-slate-900 text-[13px] truncate flex items-center gap-1.5">
              <span className={item.name ? "truncate" : "italic text-slate-500 font-medium"}>
                {item.name || "Untitled Listing"}
              </span>
              {item.isPremium && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold border border-amber-200 shrink-0">
                  PRO
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">
              ID: {item.id?.slice(0, 10)}...
            </div>
          </div>
        </div>
      </td>
      <td className="px-3 py-3.5">
        <span
          className="px-2.5 py-1 rounded-lg bg-[#e8f5ee] text-[#0f5c3e] text-xs font-semibold inline-block max-w-[140px] truncate whitespace-nowrap align-middle"
          title={item.category || "Unassigned"}
        >
          {item.category || "Unassigned"}
        </span>
      </td>
      <td className="px-3 py-3.5 text-xs text-slate-600 max-w-[200px]">
        <div className="flex items-center gap-1.5 text-slate-800 font-medium truncate">
          <Phone size={12} className="text-[#0f5c3e] shrink-0" />
          <span className="truncate">{item.phone || "No phone"}</span>
        </div>
        <div
          className="flex items-center gap-1.5 text-slate-500 mt-1 truncate"
          title={item.address || "No address"}
        >
          <MapPin size={12} className="shrink-0" />
          <span className="truncate">{item.address || "No address"}</span>
        </div>
      </td>
      <td className="px-3 py-3.5 whitespace-nowrap">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onToggleVerify(item.id, isVerified)}
            disabled={isActionLoading}
            title={isVerified ? "Click to unverify listing" : "Click to verify listing"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border w-max transition cursor-pointer disabled:opacity-50 ${
              isVerified
                ? "bg-[#e8f5ee] hover:bg-[#d1fae5] text-[#0f5c3e] border-[#d1fae5]"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
            }`}
          >
            {isVerified ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
            <span>{isVerified ? "Verified" : "Unverified"}</span>
          </button>
          {item.isClaimed && (
            <span className="text-[10px] text-blue-700 font-medium">Claimed</span>
          )}
        </div>
      </td>
      <td className={`px-3 pr-4 py-3.5 text-right sticky right-0 shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.08)] whitespace-nowrap transition ${rowBg}`}>
        <div className="flex items-center justify-end gap-1.5">
          {/* Edit Listing */}
          <Link
            to={`/admin/listings/${item.id}/edit`}
            className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-[#e8f5ee] hover:text-[#0f5c3e] text-slate-700 border border-slate-200 hover:border-[#d1fae5] text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer"
            title="Edit Listing"
            aria-label={`Edit ${item.name || "listing"}`}
          >
            <Pencil size={13} />
            <span>Edit</span>
          </Link>

          {/* Download / View QR Poster */}
          <button
            type="button"
            onClick={() => onOpenPoster?.(item)}
            className="p-1.5 rounded-lg bg-[#e8f5ee] hover:bg-[#d1fae5] text-[#0f5c3e] border border-[#d1fae5] transition cursor-pointer"
            title="View & Download Poster"
            aria-label={`View QR poster for ${item.name || "listing"}`}
          >
            <QrCode size={14} />
          </button>

          {/* Public Link */}
          <Link
            to={`/listing/${item.id}`}
            target="_blank"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#e8f5ee] hover:text-[#0f5c3e] text-slate-700 border border-slate-200 transition cursor-pointer"
            title="View on Live Site"
            aria-label={`View ${item.name || "listing"} on live site`}
          >
            <ExternalLink size={14} />
          </Link>

          {/* Analytics Shortcut Link */}
          <Link
            to={`/admin/analytics?search=${encodeURIComponent(item.name || "")}`}
            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#0f5c3e] border border-emerald-200 transition cursor-pointer"
            title="Inspect Analytics & Outbound Leads"
            aria-label={`Inspect analytics for ${item.name || "listing"}`}
          >
            <BarChart2 size={14} />
          </Link>

          {/* Soft Delete */}
          <button
            type="button"
            onClick={() => onDeleteListing(item.id, item.name)}
            disabled={isActionLoading}
            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition cursor-pointer"
            title="Archive Listing"
            aria-label={`Archive ${item.name || "listing"}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}
