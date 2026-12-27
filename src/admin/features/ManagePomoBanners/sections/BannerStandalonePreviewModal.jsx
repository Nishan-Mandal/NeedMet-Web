import React from "react";
import { Eye, X, Monitor, Smartphone, ExternalLink } from "lucide-react";

function getSafeRedirectUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
  } catch {
    return "";
  }
  return "";
}

export default function BannerStandalonePreviewModal({
  banner = null,
  onClose,
}) {
  if (!banner) return null;

  const desktopSrc = banner.webUrl || banner.weburl || banner.imageUrl || banner.image;
  const mobileSrc = banner.imageUrl || banner.image || banner.webUrl || banner.weburl;
  const route = banner.route || banner.redirectUrl;
  const safeRoute = getSafeRedirectUrl(route);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="min-w-0">
            <h3 className="font-bold font-heading text-slate-900 text-base flex items-center gap-2 m-0">
              <Eye size={18} className="text-[#0f5c3e] shrink-0" />
              <span className="truncate">Preview: {banner.title || "Home Banner"}</span>
            </h3>
            <p className="text-xs text-slate-500 font-mono truncate mt-0.5 m-0">
              Destination: {route || "None"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer shrink-0"
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Desktop Showcase */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Monitor size={15} className="text-[#0f5c3e]" />
                <span>Desktop Banner (Wide Viewport)</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {banner.webUrl || banner.weburl ? "Custom Desktop Asset" : "Fallback Asset"}
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {desktopSrc ? (
                <img
                  src={desktopSrc}
                  alt="Desktop banner preview"
                  className="w-full aspect-16/4 object-cover"
                />
              ) : (
                <div className="aspect-16/4 flex items-center justify-center text-xs text-slate-400">
                  No desktop asset configured
                </div>
              )}
            </div>
          </div>

          {/* Mobile Showcase */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Smartphone size={15} className="text-[#0f5c3e]" />
                <span>Mobile Banner (Narrow Viewport)</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                {banner.imageUrl || banner.image ? "Custom Mobile Asset" : "Fallback Asset"}
              </span>
            </div>
            <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {mobileSrc ? (
                <img
                  src={mobileSrc}
                  alt="Mobile banner preview"
                  className="w-full aspect-14/7 object-cover"
                />
              ) : (
                <div className="aspect-14/7 flex items-center justify-center text-xs text-slate-400">
                  No mobile asset configured
                </div>
              )}
            </div>
          </div>

          {route && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 truncate">
                <span className="font-semibold text-slate-800">Target: </span>
                <span className="font-mono">{route}</span>
              </div>
              {safeRoute ? (
                <a
                  href={safeRoute}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#e8f5ee] text-[#0f5c3e] rounded-full text-xs font-semibold hover:bg-emerald-100 transition shrink-0"
                >
                  <span>Test Link</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span className="inline-flex items-center px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-semibold shrink-0">
                  Unsafe URL blocked
                </span>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
