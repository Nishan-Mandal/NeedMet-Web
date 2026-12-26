import React, { useState } from "react";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function CompactTeamCard({ member, className = "" }) {
  const [imgError, setImgError] = useState(false);
  const displayName = member?.name?.trim() || "Team Member";
  const hasPhoto = Boolean(member?.photo) && !imgError;

  return (
    <article
      className={`group flex items-center gap-3.5 w-[235px] sm:w-[260px] p-2.5 sm:p-3 rounded-2xl bg-white border border-slate-200/80 hover:border-[#0f5c3e]/40 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 shrink-0 ${className}`}
    >
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#e8f5ee] border border-[#d1fae5]/70 shrink-0">
        {hasPhoto ? (
          <img
            src={member.photo}
            alt={displayName}
            loading="lazy"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e8f5ee] to-[#d1fae5] text-[#0f5c3e] font-heading font-bold text-lg select-none">
            {getInitials(displayName) || "NM"}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 pr-1">
        <h3 className="font-heading font-bold text-sm sm:text-[15px] text-slate-900 leading-snug truncate m-0">
          {displayName}
        </h3>
        {member?.designation && (
          <p className="text-[11px] sm:text-xs font-medium text-[#0f5c3e] mt-0.5 leading-snug truncate m-0">
            {member.designation}
          </p>
        )}
      </div>
    </article>
  );
}

/**
 * TeamSection
 * Compact, small-footprint team cards in a silky moving marquee.
 * Centers cleanly when only one member exists, pauses smoothly on hover/focus,
 * and shows each unique member once when prefers-reduced-motion is active.
 */
export default function TeamSection({ members = [], bgColor = "" }) {
  const activeMembers = Array.isArray(members)
    ? members.filter((m) => m && m.isActive !== false)
    : [];

  if (activeMembers.length === 0) {
    return null;
  }

  const fadeBg = bgColor || "#f7faf8";
  const shouldMarquee = activeMembers.length > 1;

  // Repeat items only when looping multiple members
  let repeated = [...activeMembers];
  if (shouldMarquee) {
    while (repeated.length < 8) {
      repeated = [...repeated, ...activeMembers];
    }
  }
  const marqueeList = shouldMarquee ? [...repeated, ...repeated] : activeMembers;

  return (
    <section
      className="w-full py-10 sm:py-12 overflow-hidden font-primary"
      style={{ backgroundColor: fadeBg }}
    >
      <div className="max-w-[1400px] mx-auto px-[18px] sm:px-8 lg:px-[70px]">
        {/* Compact Header */}
        <header className="text-center mb-6 sm:mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0f5c3e] mb-1.5 m-0">
            The People Behind NeedMet
          </p>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight font-heading m-0">
            Meet Our <span className="text-[#0f5c3e]">Team</span>
          </h2>
        </header>

        {shouldMarquee ? (
          <div className="relative w-full overflow-hidden py-2">
            <div
              className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-20 z-10 motion-reduce:hidden"
              style={{
                background: `linear-gradient(to right, ${fadeBg}, transparent)`,
              }}
            />
            <div
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-20 z-10 motion-reduce:hidden"
              style={{
                background: `linear-gradient(to left, ${fadeBg}, transparent)`,
              }}
            />

            <div
              className="animate-team-marquee gap-3.5 sm:gap-4 pr-3.5 sm:pr-4 select-none"
              style={{
                animationDuration: `${Math.max(28, repeated.length * 4.5)}s`,
              }}
            >
              {marqueeList.map((member, index) => (
                <CompactTeamCard
                  key={`${member.id || member.name}-${index}`}
                  member={member}
                  className={index >= activeMembers.length ? "motion-reduce:hidden" : ""}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2">
            <CompactTeamCard member={activeMembers[0]} />
          </div>
        )}
      </div>
    </section>
  );
}
