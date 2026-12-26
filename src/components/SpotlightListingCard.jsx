import React from "react";
import { Link, useNavigate } from "react-router-dom";
import empty_thumb from "../assets/empty_thumb.png";
import { generateSlug } from "../utils/slugify.js";
import { cleanAddress } from "../utils/address.utils.js";
import { getBusinessOpenStatus } from "../utils/businessHours.utils.js";

export default function SpotlightListingCard({ listing = {} }) {
  const navigate = useNavigate();

  const rawImageUrl =
    listing?.images?.length > 0
      ? typeof listing.images[0] === "string"
        ? listing.images[0]
        : listing.images[0]?.thumbUrl || listing.images[0]?.fullUrl
      : "";
  const isFallbackImg = !rawImageUrl;
  const imageUrl = rawImageUrl || empty_thumb;

  const scheduleInfo = getBusinessOpenStatus(listing?.businessHours);

  const detailUrl = `/listing/${listing?.listingId || ""}/${generateSlug(
    listing?.name || ""
  )}`;

  const distanceText =
    listing?.distanceText ||
    (listing?.distance ? `${listing.distance} km` : "") ||
    listing?.city ||
    listing?.area ||
    "";

  const phone = listing?.phone || listing?.alternatePhone;
  const cleanPhone = phone ? String(phone).replace(/[^\d+]/g, "") : "";

  const handleCardClick = () => {
    navigate(detailUrl, { state: { listing } });
  };

  return (
    <article
      onClick={handleCardClick}
      className="group bg-surface-container-lowest rounded-2xl shadow-[0_8px_24px_-4px_rgba(15,92,62,0.12),0_4px_8px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_20px_35px_-8px_rgba(15,92,62,0.22),0_8px_16px_-4px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 active:translate-y-0 transition-all duration-300 flex flex-col overflow-hidden h-full cursor-pointer border-0"
    >
      {/* Media & Overlay Badges — uniform 4:3 aspect box across every card & viewport */}
      <div className={`relative aspect-[4/3] w-full overflow-hidden shrink-0 ${isFallbackImg ? "bg-slate-50" : "bg-surface-container"}`}>
        <img
          className={`w-full h-full transition-transform duration-500 ${
            isFallbackImg
              ? "object-contain p-5 opacity-80"
              : "object-cover group-hover:scale-105"
          }`}
          src={imageUrl}
          alt={listing?.name || "Listing thumbnail"}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = empty_thumb;
            e.currentTarget.className = "w-full h-full object-contain p-5 opacity-80";
          }}
        />

        {/* Status / Hours Badge at Top Left (hidden when hours aren't configured) */}
        {scheduleInfo.status !== "unknown" && (
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 pointer-events-none">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full font-primary text-[10px] sm:text-[11px] font-semibold backdrop-blur-md shadow-xs ${
                scheduleInfo.isOpen
                  ? "bg-surface-container-lowest/95 text-primary"
                  : "bg-surface-container-lowest/95 text-red-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  scheduleInfo.isOpen ? "bg-primary" : "bg-red-600"
                }`}
              ></span>
              <span>
                {scheduleInfo.statusText}
                {scheduleInfo.closeText ? ` · ${scheduleInfo.closeText}` : ""}
              </span>
            </span>
          </div>
        )}

        {/* Distance / Location Badge */}
        {distanceText && (
          <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2 py-0.5 rounded-md bg-on-surface/75 backdrop-blur-sm text-surface-container-lowest font-primary text-[10px] sm:text-[11px] font-medium shadow-xs pointer-events-none">
            {distanceText}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          {/* Category & Rating */}
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-primary text-[10.5px] sm:text-[11px] text-primary font-bold uppercase tracking-wider truncate min-w-0">
              {listing?.category || "Local Business"}
            </span>
            <div className="flex items-center gap-0.5 font-primary text-[11px] sm:text-[13px] text-on-surface font-bold shrink-0">
              <span
                className="material-symbols-outlined text-yellow-500 text-[14px] sm:text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
              <span>
                {listing?.rating ? Number(listing.rating).toFixed(1) : "New"}
              </span>
              <span className="text-slate-600 text-[10.5px] sm:text-[12px] font-normal">
                ({listing?.reviews || 0})
              </span>
            </div>
          </div>

          {/* Business Name */}
          <div className="flex items-center gap-1 mt-1">
            <h3 className="font-heading text-[15px] sm:text-[17px] font-bold text-on-surface group-hover:text-primary transition-colors truncate capitalize m-0">
              {listing?.name || "Untitled Listing"}
            </h3>
          </div>

          {/* Location */}
          <p className="font-primary text-[12px] sm:text-[13px] text-slate-600 mt-1 flex items-center gap-1 m-0 truncate">
            <span
              style={{ fontVariationSettings: "'FILL' 1" }}
              className="material-symbols-outlined text-[15px] sm:text-[16px] text-primary shrink-0"
            >
              location_on
            </span>
            <span className="truncate">
              {cleanAddress(listing?.address, "Haldia, West Bengal")}
            </span>
          </p>
        </div>

        {/* Bottom Action Buttons */}
        <div className="flex items-center gap-2 mt-auto">
          {cleanPhone ? (
            <a
              href={`tel:${cleanPhone}`}
              onClick={(e) => e.stopPropagation()}
              title="Call Business"
              aria-label="Call Business"
              className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container text-primary flex items-center justify-center shrink-0 transition-colors shadow-xs no-underline"
            >
              <span className="material-symbols-outlined text-[16px]">
                call
              </span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              onClick={(e) => e.stopPropagation()}
              title="No Phone Available"
              aria-label="No Phone Available"
              className="w-8 h-8 rounded-full bg-surface-container-low/60 text-slate-400 flex items-center justify-center shrink-0 cursor-not-allowed shadow-none border-0"
            >
              <span className="material-symbols-outlined text-[16px]">
                call
              </span>
            </button>
          )}

          <Link
            to={detailUrl}
            state={{ listing }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 py-1.5 px-2 sm:px-3 rounded-full bg-primary-container hover:bg-primary text-on-primary font-primary text-[11.5px] sm:text-[12px] font-semibold text-center transition-all shadow-xs flex items-center justify-center gap-1 sm:gap-1.5 no-underline group/btn whitespace-nowrap"
          >
            <span>View Details</span>
            <span className="material-symbols-outlined text-[14px] sm:text-[15px] group-hover/btn:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
