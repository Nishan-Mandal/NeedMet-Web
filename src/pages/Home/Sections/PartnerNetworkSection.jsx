import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPartners } from "../../../services/partnerService";

const CATEGORY_LABELS = {
  all: "All",
  strategic: "Strategic",
  technology: "Technology",
  service: "Service",
};

/**
 * PartnerNetworkSection
 * Clean, minimal, hardware-accelerated infinite logo marquee.
 * Pauses smoothly on hover/focus and respects prefers-reduced-motion.
 */
export default function PartnerNetworkSection({ previewPartners = null }) {
  const isPreview = Array.isArray(previewPartners);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: fetchedPartners = [], refetch } = useQuery({
    queryKey: ["partners", "active"],
    queryFn: () => getPartners("active"),
    enabled: !isPreview,
    staleTime: 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  useEffect(() => {
    if (isPreview) return;
    const handlePartnersChanged = () => refetch();
    window.addEventListener("needmet:partners_changed", handlePartnersChanged);
    return () => {
      window.removeEventListener("needmet:partners_changed", handlePartnersChanged);
    };
  }, [isPreview, refetch]);

  const activeBrands = useMemo(() => {
    const source = isPreview ? previewPartners : fetchedPartners;
    return (Array.isArray(source) ? source : [])
      .filter((b) => b && b.isActive !== false && (b.logo || b.img))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }, [isPreview, previewPartners, fetchedPartners]);

  const availableCategories = useMemo(() => {
    const set = new Set(
      activeBrands.map((b) => (b.category || "").toLowerCase().trim()).filter(Boolean)
    );
    return set.size >= 2 ? ["all", ...Array.from(set)] : [];
  }, [activeBrands]);

  const filteredBrands = useMemo(() => {
    if (selectedCategory === "all" || availableCategories.length === 0) {
      return activeBrands;
    }
    return activeBrands.filter(
      (b) => (b.category || "").toLowerCase().trim() === selectedCategory
    );
  }, [activeBrands, selectedCategory, availableCategories]);

  useEffect(() => {
    if (selectedCategory !== "all" && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory("all");
    }
  }, [availableCategories, selectedCategory]);

  if (activeBrands.length === 0) {
    return null;
  }

  // Ensure smooth seamless infinite track across ultrawide displays
  const shouldLoop = filteredBrands.length > 0;
  let repeated = [...filteredBrands];
  if (shouldLoop) {
    while (repeated.length < 10) {
      repeated = [...repeated, ...filteredBrands];
    }
  }
  const marqueeItems = shouldLoop ? [...repeated, ...repeated] : repeated;

  return (
    <section
      id={isPreview ? undefined : "partners"}
      className="w-full py-10 sm:py-14 bg-white overflow-hidden font-primary"
    >
      <div className="max-w-[1400px] mx-auto px-[18px] sm:px-8 lg:px-[70px]">
        {/* Clean Minimal Header */}
        <header className="text-center mb-6 sm:mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0f5c3e] mb-1.5 m-0">
            Trusted Network
          </p>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight font-heading m-0">
            Brand Partners &amp; <span className="text-[#0f5c3e]">Dealers</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-lg mx-auto mb-0">
            Trusted brands powering local discovery across our community.
          </p>

          {availableCategories.length > 0 && (
            <div className="mt-4 inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 border border-slate-200/70">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-white text-[#0f5c3e] shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {CATEGORY_LABELS[cat] || cat}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* Smooth Infinite Marquee */}
        <div className="relative w-full overflow-hidden py-2">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-r from-white via-white/85 to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-l from-white via-white/85 to-transparent z-10" />

          <div
            className="animate-brand-marquee gap-3 sm:gap-4 select-none"
            style={{
              animationDuration: `${Math.max(24, repeated.length * 3.2)}s`,
            }}
          >
            {marqueeItems.map((brand, index) => {
              const tile = (
                <div
                  className="w-[136px] sm:w-[160px] lg:w-[178px] h-[68px] sm:h-[78px] lg:h-[84px] rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-[#0f5c3e]/40 shadow-2xs hover:shadow-md flex items-center justify-center p-3.5 sm:p-4 shrink-0 transition-all duration-300 hover:-translate-y-0.5"
                  title={brand.description ? `${brand.name} — ${brand.description}` : brand.name}
                >
                  <img
                    src={brand.logo || brand.img}
                    alt={brand.name || "Brand Partner"}
                    loading="lazy"
                    draggable={false}
                    className="max-h-full max-w-full object-contain opacity-90 hover:opacity-100 transition-opacity"
                  />
                </div>
              );

              return brand.website ? (
                <a
                  key={`${brand.id || "p"}-${index}`}
                  href={brand.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${brand.name}`}
                  className="shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f5c3e]"
                >
                  {tile}
                </a>
              ) : (
                <div key={`${brand.id || "p"}-${index}`} className="shrink-0">
                  {tile}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export { PartnerNetworkSection as BrandPartnerSection };
