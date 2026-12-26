import React, { useRef, useState, useEffect, useCallback } from "react";

const BREAKPOINT_CLASSES = {
  sm: {
    track: "sm:overflow-visible sm:snap-none sm:py-0",
    slide: "sm:w-auto sm:shrink sm:min-w-0 sm:snap-align-none",
    dots: "sm:hidden",
  },
  md: {
    track: "md:overflow-visible md:snap-none md:py-0",
    slide: "md:w-auto md:shrink md:min-w-0 md:snap-align-none",
    dots: "md:hidden",
  },
  lg: {
    track: "lg:overflow-visible lg:snap-none lg:py-0",
    slide: "lg:w-auto lg:shrink lg:min-w-0 lg:snap-align-none",
    dots: "lg:hidden",
  },
};

/**
 * Reusable Mobile Horizontal Card Carousel with Pagination Dots.
 *
 * Uses native CSS Scroll Snap for smooth touch/trackpad swiping with zero extra dependencies.
 * Displays strictly one card at a time below `breakpoint`, and switches seamlessly to
 * `desktopGridClassName` at and above `breakpoint` with pagination dots hidden.
 */
export default function MobileCardCarousel({
  children,
  desktopGridClassName = "sm:grid sm:grid-cols-2 sm:gap-4",
  breakpoint = "sm",
  ariaLabel = "Card carousel",
  slideClassName = "",
  className = "",
}) {
  const slides = React.Children.toArray(children).filter(Boolean);
  const trackRef = useRef(null);
  const rafRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeActiveIndex =
    slides.length > 0 ? Math.min(activeIndex, slides.length - 1) : 0;

  const bp = BREAKPOINT_CLASSES[breakpoint] || BREAKPOINT_CLASSES.sm;

  const updateActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || slides.length <= 1) return;

    const scrollLeft = track.scrollLeft;
    let closestIdx = 0;
    let minDistance = Infinity;

    for (let i = 0; i < track.children.length; i++) {
      const child = track.children[i];
      const distance = Math.abs(child.offsetLeft - scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = i;
      }
    }

    setActiveIndex(closestIdx);
  }, [slides.length]);

  const handleScroll = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      updateActiveIndex();
      rafRef.current = null;
    });
  }, [updateActiveIndex]);

  useEffect(() => {
    const handleResize = () => updateActiveIndex();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateActiveIndex]);

  const scrollToSlide = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const target = track.children[index];
    if (!target) return;

    setActiveIndex(index);
    track.scrollTo({
      left: target.offsetLeft,
      behavior: "smooth",
    });
  };

  if (slides.length === 0) return null;

  return (
    <div className={`w-full ${className}`} role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className={`relative flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar py-0.5 ${bp.track} ${desktopGridClassName}`}
      >
        {slides.map((child, idx) => (
          <div
            key={child.key ?? idx}
            className={`w-full min-w-full shrink-0 snap-center snap-always flex flex-col [&>*]:flex-1 ${bp.slide} ${slideClassName}`}
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${slides.length}`}
          >
            {child}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div
          className={`flex items-center justify-center gap-0.5 mt-2 ${bp.dots}`}
          role="tablist"
          aria-label={`${ariaLabel} pagination`}
        >
          {slides.map((_, idx) => {
            const isActive = idx === safeActiveIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to card ${idx + 1} of ${slides.length}`}
                onClick={() => scrollToSlide(idx)}
                className="min-w-[28px] min-h-[28px] p-1.5 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f5c3e]/40 rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-200 ${
                    isActive
                      ? "w-5 bg-[#0f5c3e]"
                      : "w-1.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
