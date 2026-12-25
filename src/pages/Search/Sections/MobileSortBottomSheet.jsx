import React, { useEffect } from "react";
import { useSearch } from "../context/SearchContext";

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Popularity" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "reviews", label: "Most Reviewed" },
  { value: "newest", label: "Newly Added" },
];

export default function MobileSortBottomSheet() {
  const {
    isMobileSortOpen,
    setIsMobileSortOpen,
    sortBy,
    setSortBy,
    setCurrentPage,
  } = useSearch();

  // Prevent background scroll and allow Escape dismissal when open
  useEffect(() => {
    if (!isMobileSortOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileSortOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileSortOpen, setIsMobileSortOpen]);

  if (!isMobileSortOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Sort listings"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-2xs transition-opacity"
        onClick={() => setIsMobileSortOpen(false)}
      />

      {/* Bottom Sheet Card */}
      <div className="relative w-full bg-white rounded-t-2xl shadow-[0_-8px_30px_rgba(0,0,0,0.25)] z-10 overflow-hidden animate-[slideUp_0.22s_cubic-bezier(0.16,1,0.3,1)]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
          <span className="font-primary text-[12px] font-bold text-gray-600 uppercase tracking-wider">
            Sort By
          </span>
          <button
            type="button"
            onClick={() => setIsMobileSortOpen(false)}
            aria-label="Close sort options"
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer border-0 bg-transparent"
          >
            ✕
          </button>
        </div>

        {/* Radio Options List */}
        <div className="py-1">
          {SORT_OPTIONS.map((opt) => {
            const isSelected = sortBy === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setSortBy(opt.value);
                  setCurrentPage(1);
                  setIsMobileSortOpen(false);
                }}
                className="w-full flex items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-gray-50 active:bg-gray-100 border-0 bg-transparent cursor-pointer select-none"
              >
                <span
                  className={`font-primary text-[15px] ${
                    isSelected
                      ? "font-semibold text-[#0f5c3e]"
                      : "font-normal text-gray-700"
                  }`}
                >
                  {opt.label}
                </span>

                {/* Radio Button on the right */}
                <span className="shrink-0 flex items-center justify-center ml-3">
                  {isSelected ? (
                    <span className="w-5 h-5 rounded-full border-2 border-[#0f5c3e] flex items-center justify-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0f5c3e]" />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border-2 border-gray-400" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom safe area spacing */}
        <div className="h-6 pb-[env(safe-area-inset-bottom)] bg-white" />
      </div>
    </div>
  );
}
