import React, { useState } from "react";
import {
  Eye,
  Monitor,
  Smartphone,
  ExternalLink,
  Image as ImageIcon,
  Info,
} from "lucide-react";

export default function BannerDevicePreview({
  webUrl = "",
  imageUrl = "",
  route = "",
}) {
  const [device, setDevice] = useState("both"); // "both" | "desktop" | "mobile"
  const desktopSrc = webUrl || imageUrl;
  const mobileSrc = imageUrl || webUrl;

  const showDesktop = device === "both" || device === "desktop";
  const showMobile = device === "both" || device === "mobile";

  return (
    <div className="bg-slate-100/70 p-4 rounded-2xl border border-slate-200 flex flex-col gap-4 lg:sticky lg:top-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 m-0">
          <Eye size={14} className="text-[#0f5c3e]" />
          <span>Live Preview</span>
        </h4>

        <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 text-[10px] font-semibold">
          {["both", "desktop", "mobile"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDevice(mode)}
              className={`px-2 py-1 rounded-md capitalize transition cursor-pointer ${
                device === mode
                  ? "bg-[#0f5c3e] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Preview */}
      {showDesktop && (
        <div className="bg-white rounded-2xl shadow-2xs border border-slate-200/90 overflow-hidden">
          <div className="bg-slate-200/70 px-3 py-1.5 border-b border-slate-200 flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 bg-white rounded-md px-2 py-0.5 text-[10px] text-slate-500 font-mono truncate text-center">
              needmet.com
            </div>
            <Monitor size={12} className="text-slate-400" />
          </div>

          <div className="p-2.5 bg-slate-50">
            <div className="relative w-full aspect-16/4 rounded-xl overflow-hidden bg-slate-200 border border-slate-200/80 flex items-center justify-center group/desk">
              {desktopSrc ? (
                <img
                  src={desktopSrc}
                  alt="Desktop preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-2">
                  <ImageIcon size={20} className="mx-auto text-slate-400 mb-0.5" />
                  <p className="text-[10px] text-slate-500 font-medium m-0">
                    Desktop 16:4 preview
                  </p>
                </div>
              )}

              {route && (
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/desk:opacity-100 transition flex items-center justify-center p-2 text-center">
                  <span className="bg-white/95 text-slate-900 text-[10px] font-semibold px-2 py-1 rounded-md shadow-xs inline-flex items-center gap-1 max-w-[90%] truncate">
                    <ExternalLink size={10} className="shrink-0" />
                    <span className="truncate">{route}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Preview */}
      {showMobile && (
        <div className="bg-white rounded-2xl shadow-2xs border border-slate-200/90 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
              <Smartphone size={12} className="text-[#0f5c3e]" />
              <span>Mobile (≤768px)</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">14:7 ratio</span>
          </div>

          <div className="max-w-[260px] mx-auto bg-slate-900 rounded-[24px] p-2 shadow-md border-2 border-slate-800">
            <div className="w-14 h-1 bg-slate-700 rounded-full mx-auto mb-1.5" />
            <div className="bg-slate-100 rounded-[16px] p-1.5 overflow-hidden">
              <div className="relative w-full aspect-14/7 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 flex items-center justify-center group/mob">
                {mobileSrc ? (
                  <img
                    src={mobileSrc}
                    alt="Mobile preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2">
                    <Smartphone size={18} className="mx-auto text-slate-400 mb-0.5" />
                    <p className="text-[9px] text-slate-500 font-medium m-0">
                      Mobile 14:7 preview
                    </p>
                  </div>
                )}

                {route && (
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/mob:opacity-100 transition flex items-center justify-center p-1">
                    <span className="bg-white/95 text-slate-900 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs truncate max-w-[90%]">
                      {route}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="w-16 h-1 bg-slate-700 rounded-full mx-auto mt-1.5" />
          </div>
        </div>
      )}

      <div className="text-[11px] text-slate-600 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100 flex items-start gap-1.5">
        <Info size={13} className="text-[#0f5c3e] shrink-0 mt-0.5" />
        <span>
          Mobile image renders on screens ≤768px; desktop image renders on wider viewports.
        </span>
      </div>
    </div>
  );
}
