import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Globe } from "lucide-react";
import { getPartners, getSafeWebsiteInfo } from "../../../services/partnerService";

const CATEGORY_LABELS = {
  all: "All",
  strategic: "Strategic",
  technology: "Technology",
  service: "Service",
};

function getInitials(name = "") {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function CompactPartnerCard({ brand, className = "" }) {
  const [imgError, setImgError] = useState(false);
  const logoSrc = String(brand?.logo || brand?.img || "").trim();
  const displayName = String(brand?.name || "").trim() || "Brand Partner";
  const websiteInfo = getSafeWebsiteInfo(brand?.website);
  const hasLogo = Boolean(logoSrc) && !imgError;

  const categoryKey = String(brand?.category || "").toLowerCase().trim();
  const categoryLabel = categoryKey && CATEGORY_LABELS[categoryKey]
    ? `${CATEGORY_LABELS[categoryKey]} Partner`
    : "";
  const description = String(brand?.description || "").trim();

  const titleParts = [displayName, categoryLabel, description].filter(Boolean);
  const tooltip = titleParts.join(" — ");

  const cardClasses = `group flex items-center gap-3.5 w-[235px] sm:w-[260px] p-2.5 sm:p-3 rounded-2xl bg-white border border-slate-200/80 hover:border-[#0f5c3e]/40 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 shrink-0 ${className}`;

  const innerContent = (
    <>
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-50/80 border border-slate-200/80 shrink-0 flex items-center justify-center p-2">
        {hasLogo ? (
          <img
            src={logoSrc}
            alt={displayName}
            loading="lazy"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full rounded-lg flex items-center justify-center bg-gradient-to-br from-[#e8f5ee] to-[#d1fae5] text-[#0f5c3e] font-heading font-bold text-lg select-none">
            {getInitials(displayName) || "BP"}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <h3 className="font-heading font-bold text-sm sm:text-[15px] text-slate-900 leading-snug truncate m-0">
          {displayName}
        </h3>

        {websiteInfo ? (
          <p className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#0f5c3e] group-hover:underline mt-0.5 leading-snug max-w-full m-0">
            <Globe size={11} className="shrink-0" />
            <span className="truncate">{websiteInfo.label}</span>
            <ExternalLink size={10} className="shrink-0 opacity-75" />
          </p>
        ) : (
          <p className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-slate-400 mt-0.5 leading-snug max-w-full m-0">
            <Globe size={11} className="shrink-0 opacity-60" />
            <span className="truncate">No website listed</span>
          </p>
        )}
      </div>
    </>
  );

  if (websiteInfo) {
    return (
      <a
        href={websiteInfo.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${displayName} (${websiteInfo.label})`}
        title={tooltip}
        className={`${cardClasses} no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f5c3e]`}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <article title={tooltip} className={cardClasses}>
      {innerContent}
    </article>
  );
}

/**
 * PartnerNetworkSection
 * Compact partner cards showing logo, name, and website link (with safe missing-data handling)
 * in a hardware-accelerated infinite marquee.
 * Pauses smoothly on hover/focus and shows each unique partner once when prefers-reduced-motion is active.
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
      .filter((b) => b && b.isActive !== false && (b.logo || b.img || b.name))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }, [isPreview, previewPartners, fetchedPartners]);

  const availableCategories = useMemo(() => {
    const set = new Set(
      activeBrands.map((b) => (b.category || "").toLowerCase().trim()).filter(Boolean)
    );
    return set.size >= 2 ? ["all", ...Array.from(set)] : [];
  }, [activeBrands]);

  const effectiveCategory =
    availableCategories.includes(selectedCategory) ? selectedCategory : "all";

  const filteredBrands = useMemo(() => {
    if (effectiveCategory === "all" || availableCategories.length === 0) {
      return activeBrands;
    }
    return activeBrands.filter(
      (b) => (b.category || "").toLowerCase().trim() === effectiveCategory
    );
  }, [activeBrands, effectiveCategory, availableCategories]);

  if (activeBrands.length === 0) {
    return null;
  }

  // Ensure smooth seamless infinite track across ultrawide displays
  const shouldLoop = filteredBrands.length > 1;
  let repeated = [...filteredBrands];
  if (shouldLoop) {
    while (repeated.length < 10) {
      repeated = [...repeated, ...filteredBrands];
    }
  }
  const marqueeItems = shouldLoop ? [...repeated, ...repeated] : filteredBrands;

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
                    effectiveCategory === cat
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

        {shouldLoop ? (
          <div className="relative w-full overflow-hidden py-2">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-r from-white via-white/85 to-transparent z-10 motion-reduce:hidden" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-20 bg-gradient-to-l from-white via-white/85 to-transparent z-10 motion-reduce:hidden" />

            <div
              className="animate-brand-marquee gap-3.5 sm:gap-4 pr-3.5 sm:pr-4 select-none"
              style={{
                animationDuration: `${Math.max(24, repeated.length * 3.8)}s`,
              }}
            >
              {marqueeItems.map((brand, index) => (
                <CompactPartnerCard
                  key={`${brand.id || "p"}-${index}`}
                  brand={brand}
                  className={index >= filteredBrands.length ? "motion-reduce:hidden" : ""}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2">
            <CompactPartnerCard brand={filteredBrands[0]} />
          </div>
        )}
      </div>
    </section>
  );
}

export { PartnerNetworkSection as BrandPartnerSection };
