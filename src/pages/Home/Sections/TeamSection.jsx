import React, { useRef, useState } from "react";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function TeamMemberCard({ member }) {
  const [imgError, setImgError] = useState(false);
  const hasPhoto = Boolean(member.photo) && !imgError;

  return (
    <article className="group flex flex-col rounded-2xl bg-surface border border-border shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden w-[72vw] max-w-[260px] sm:w-auto sm:max-w-none snap-center shrink-0">
      <div className="relative aspect-square w-full overflow-hidden bg-primary-surface">
        {hasPhoto ? (
          <img
            src={member.photo}
            alt={member.name || "Team member"}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e8f5ee] to-[#d1fae5] text-primary font-heading font-bold text-3xl select-none">
            {getInitials(member.name) || "NM"}
          </div>
        )}
      </div>

      <div className="p-4 text-center">
        <h3 className="font-heading font-bold text-base sm:text-lg text-text leading-snug m-0 truncate">
          {member.name}
        </h3>
        {member.designation && (
          <p className="mt-1 text-xs sm:text-sm font-medium text-primary m-0 truncate">
            {member.designation}
          </p>
        )}
      </div>
    </article>
  );
}

export default function TeamSection({ members = [], bgColor = "" }) {
  const scrollRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  if (!members || members.length === 0) {
    return null;
  }

  const handleScroll = () => {
    const container = scrollRef.current;
    if (!container) return;
    const firstCard = container.firstElementChild;
    const cardWidth = firstCard ? firstCard.offsetWidth : container.clientWidth * 0.72;
    const gap = 16;
    const newIndex = Math.round(container.scrollLeft / (cardWidth + gap));
    setActiveSlide(Math.min(Math.max(newIndex, 0), members.length - 1));
  };

  const scrollToSlide = (index) => {
    const container = scrollRef.current;
    if (!container) return;
    const targetChild = container.children[index];
    if (targetChild) {
      targetChild.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setActiveSlide(index);
    }
  };

  return (
    <section
      className="py-10 sm:py-14 px-[18px] sm:px-8 lg:px-[70px] font-primary bg-background"
      style={bgColor ? { backgroundColor: bgColor } : undefined}
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <header className="mb-6 sm:mb-10 text-left sm:text-center max-w-2xl sm:mx-auto">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="h-[1.5px] w-5 bg-primary/60 rounded-full" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              The People Behind NeedMet
            </span>
            <span className="h-[1.5px] w-5 bg-primary/60 rounded-full" />
          </div>
          <h2 className="text-[clamp(1.5rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-text leading-[1.15] font-heading m-0">
            Meet Our <span className="text-primary">Team</span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-text-secondary leading-relaxed m-0">
            Dedicated builders and community champions connecting you with trusted local services.
          </p>
        </header>

        {/* Mobile Carousel / Desktop Grid */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0 no-scrollbar -mx-[18px] px-[18px] sm:mx-0 sm:px-0"
        >
          {members.map((member, index) => (
            <TeamMemberCard key={member.id || `${member.name}-${index}`} member={member} />
          ))}
        </div>

        {/* Mobile Carousel Pagination Dots */}
        {members.length > 1 && (
          <div className="flex sm:hidden items-center justify-center gap-1.5 mt-4">
            {members.map((member, index) => (
              <button
                key={member.id || index}
                type="button"
                aria-label={`View team member ${index + 1}`}
                onClick={() => scrollToSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 border-none cursor-pointer ${
                  activeSlide === index ? "w-6 bg-primary" : "w-2 bg-border"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
