import React from "react";
import { Eye, Monitor, Smartphone, ExternalLink } from "lucide-react";

export default function BannerLivePreviewSection({ banners = [] }) {
  const activeBanners = (Array.isArray(banners) ? banners : [])
    .filter((b) => b && b.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-6 font-primary space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-heading font-bold text-slate-900 text-base flex items-center gap-2 m-0">
            <Eye size={18} className="text-[#0f5c3e]" />
            <span>Active Home Banners Preview</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 m-0">
            Shows the exact order active banners rotate across the homepage.
          </p>
        </div>

        <span className="inline-flex items-center self-start sm:self-center text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#0f5c3e] text-white">
          Active: {activeBanners.length}
        </span>
      </div>

      {activeBanners.length === 0 ? (
        <div className="py-14 text-center text-slate-400 text-sm">
          No active home banners found. Enable or create a banner to preview it here.
        </div>
      ) : (
        <div className="space-y-6">
          {activeBanners.map((banner, index) => {
            const desktopSrc = banner.webUrl || banner.weburl || banner.imageUrl || banner.image;
            const mobileSrc = banner.imageUrl || banner.image || banner.webUrl || banner.weburl;
            const route = banner.route || banner.redirectUrl;

            return (
              <div
                key={banner.id || index}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-mono font-bold">
                      #{index + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {banner.title || "Untitled Banner"}
                    </span>
                  </div>
                  {route && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      <ExternalLink size={10} />
                      <span className="truncate max-w-[200px]">{route}</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                      <Monitor size={12} className="text-[#0f5c3e]" />
                      Desktop
                    </span>
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-200 aspect-16/4">
                      {desktopSrc && (
                        <img
                          src={desktopSrc}
                          alt={banner.title || "Desktop banner"}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                      <Smartphone size={12} className="text-[#0f5c3e]" />
                      Mobile
                    </span>
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-200 aspect-14/7 max-w-[260px]">
                      {mobileSrc && (
                        <img
                          src={mobileSrc}
                          alt={banner.title || "Mobile banner"}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
