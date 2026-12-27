import React, { useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/authContext.jsx";
import bgImage from "../../assets/standee-template.png";
import companyLogo from "../../assets/companyLogo.png";
import { cleanAddress } from "../../utils/address.utils.js";

const BASE_LOCATION_FONT_SIZE = 11;
const MIN_LOCATION_FONT_SIZE = 4;

export default function SriSaiPoster({ listing = {}, qrImage }) {
  const { userLoggedIn = false } = useAuth() || {};
  const phoneValue = listing?.phone || listing?.alternatePhone;
  const displayPhone = userLoggedIn
    ? (phoneValue ? `+91 ${phoneValue}` : "N/A")
    : "+91 ••••• •••••";

  const nameLength = listing?.name?.length || 0;
  const nameH1Class =
    nameLength >= 35
      ? "text-[21px]"
      : nameLength >= 24
      ? "text-[24px]"
      : nameLength >= 15
      ? "text-[27px]"
      : "text-[32px]";

  const ownerName = listing?.ownerName || listing?.owner || "Authorized Partner";
  const location = cleanAddress(
    listing?.city || listing?.address,
    "Available On Location"
  );

  const locationContainerRef = useRef(null);
  const locationTextRef = useRef(null);
  const [locationFontSize, setLocationFontSize] = useState(BASE_LOCATION_FONT_SIZE);

  useLayoutEffect(() => {
    let cancelled = false;

    const fitLocationText = () => {
      const containerEl = locationContainerRef.current;
      const textEl = locationTextRef.current;
      if (!containerEl || !textEl) return;

      const availableWidth = containerEl.clientWidth;
      if (!availableWidth) return;

      textEl.style.fontSize = `${BASE_LOCATION_FONT_SIZE}px`;
      let nextSize = BASE_LOCATION_FONT_SIZE;

      if (textEl.scrollWidth > availableWidth) {
        const ratio = availableWidth / textEl.scrollWidth;
        nextSize = Math.max(
          MIN_LOCATION_FONT_SIZE,
          Math.floor(BASE_LOCATION_FONT_SIZE * ratio * 10) / 10
        );
        textEl.style.fontSize = `${nextSize}px`;

        let guard = 0;
        while (
          textEl.scrollWidth > availableWidth &&
          nextSize > MIN_LOCATION_FONT_SIZE &&
          guard < 24
        ) {
          nextSize = Math.max(
            MIN_LOCATION_FONT_SIZE,
            Math.round((nextSize - 0.25) * 100) / 100
          );
          textEl.style.fontSize = `${nextSize}px`;
          guard += 1;
        }
      }

      if (!cancelled) {
        setLocationFontSize(nextSize);
      }
    };

    fitLocationText();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) fitLocationText();
      });
    }

    return () => {
      cancelled = true;
    };
  }, [location]);

  return (
    <div className="relative w-[768px] h-[1152px] bg-white inline-block font-sans select-none overflow-hidden">
      {/* BACKGROUND STANDEE TEMPLATE MATCHING Needmet.svg */}
      <img
        src={bgImage}
        alt="NeedMet Standee"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        draggable={false}
      />

      <div className="absolute inset-0 pointer-events-none">
        {/* BUSINESS NAME */}
        <div className="absolute top-[19.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] flex items-center justify-center text-center">
          <h2
            className={`${nameH1Class} m-0 text-white font-black tracking-tight leading-[1.12] text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]`}
          >
            {listing?.name}
          </h2>
        </div>

        {/* CATEGORY (INSIDE GOLDEN PILL) */}
        {listing?.category && (
          <div className="absolute top-[24.3%] left-[50.5%] -translate-x-1/2 -translate-y-1/2 max-w-[210px] truncate text-center">
            <span className="text-[#043220] font-black text-[13.5px] tracking-[2px] uppercase whitespace-nowrap">
              {listing.category}
            </span>
          </div>
        )}

        {/* CENTRAL QR CODE (TAKES FULL FRAME AREA WITH CENTER COMPANY LOGO) */}
        <div className="absolute top-[58.2%] left-[50.5%] -translate-x-1/2 -translate-y-1/2 w-[412px] h-[400px] bg-white rounded-[24px] p-2.5 shadow-sm flex items-center justify-center">
          <div className="relative w-full h-full flex items-center justify-center">
            {qrImage ? (
              <>
                <img
                  src={qrImage}
                  alt="Scan to Review & Rate Us"
                  className="w-full h-full object-contain rounded-xl"
                />
                {/* COMPANY LOGO AT QR CENTER */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70px] h-[70px] bg-white rounded-full p-1.5 shadow-md border-[3px] border-white flex items-center justify-center">
                  <img
                    src={companyLogo}
                    alt="NeedMet Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </>
            ) : (
              <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 font-bold text-sm">
                Generating QR...
              </div>
            )}
          </div>
        </div>

        {/* CONTACT BAR: OWNER (VERTICALLY CENTERED WITH ICON) */}
        <div
          className="absolute top-[78.85%] left-[24.5%] -translate-y-1/2 w-[14%] h-[28px] flex items-center leading-none text-[11px] font-extrabold text-[#0d0d0d] truncate"
          title={ownerName}
        >
          {ownerName}
        </div>

        {/* CONTACT BAR: PHONE (VERTICALLY CENTERED WITH ICON) */}
        <div
          className="absolute top-[78.85%] left-[45.0%] -translate-y-1/2 w-[16%] h-[28px] flex items-center leading-none text-[11px] font-extrabold text-[#0d0d0d] truncate"
          title={displayPhone}
        >
          {displayPhone}
        </div>

        {/* CONTACT BAR: LOCATION (VERTICALLY CENTERED WITH ICON) */}
        <div
          ref={locationContainerRef}
          className="absolute top-[78.85%] left-[65.5%] -translate-y-1/2 w-[14%] h-[28px] flex items-center overflow-hidden"
          title={location}
        >
          <span
            ref={locationTextRef}
            className="whitespace-nowrap leading-none font-extrabold text-[#0d0d0d]"
            style={{ fontSize: `${locationFontSize}px` }}
          >
            {location}
          </span>
        </div>
      </div>
    </div>
  );
}
