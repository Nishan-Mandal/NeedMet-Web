import React, { useRef } from "react";

export default function ListingLinksModal({
  isOpen,
  onClose,
  listing,
  onOpenReviewModal,
}) {
  const modalRef = useRef(null);

  if (!isOpen || !listing) return null;

  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const social = listing.social || {};

  // Build only the social links that actually exist on the listing
  const availableSocials = [];

  if (social.instagram && social.instagram.trim() !== "") {
    const val = social.instagram.trim();
    const url = val.startsWith("http") ? val : `https://instagram.com/${val.replace(/^@/, "")}`;
    availableSocials.push({
      name: "Instagram",
      url,
      icon: "fa-brands fa-instagram text-[#E1306C]",
    });
  }

  if (social.facebook && social.facebook.trim() !== "") {
    const val = social.facebook.trim();
    const url = val.startsWith("http") ? val : `https://facebook.com/${val}`;
    availableSocials.push({
      name: "Facebook",
      url,
      icon: "fa-brands fa-facebook text-[#1877F2]",
    });
  }

  if (social.whatsapp && social.whatsapp.trim() !== "") {
    const val = social.whatsapp.trim();
    const digits = val.replace(/\D/g, "");
    const fullPhone = digits.length === 10 ? `91${digits}` : digits;
    const url = val.startsWith("http") ? val : `https://wa.me/${fullPhone}`;
    availableSocials.push({
      name: "WhatsApp",
      url,
      icon: "fa-brands fa-whatsapp text-[#25D366]",
    });
  } else if (listing.phone && listing.phone.trim() !== "") {
    const digits = listing.phone.replace(/\D/g, "");
    const fullPhone = digits.length === 10 ? `91${digits}` : digits;
    availableSocials.push({
      name: "WhatsApp",
      url: `https://wa.me/${fullPhone}`,
      icon: "fa-brands fa-whatsapp text-[#25D366]",
    });
  }

  if (social.website && social.website.trim() !== "") {
    const val = social.website.trim();
    const url = val.startsWith("http") ? val : `https://${val}`;
    availableSocials.push({
      name: "Website",
      url,
      icon: "fa-solid fa-globe text-primary",
    });
  }

  if (social.linkedin && social.linkedin.trim() !== "") {
    const val = social.linkedin.trim();
    const cleanPath = val.startsWith("in/") || val.startsWith("company/") ? val : `in/${val}`;
    const url = val.startsWith("http") ? val : `https://linkedin.com/${cleanPath}`;
    availableSocials.push({
      name: "LinkedIn",
      url,
      icon: "fa-brands fa-linkedin text-[#0A66C2]",
    });
  }

  if (social.youtube && social.youtube.trim() !== "") {
    const val = social.youtube.trim();
    const url = val.startsWith("http") ? val : `https://youtube.com/${val.startsWith("@") ? val : `@${val}`}`;
    availableSocials.push({
      name: "YouTube",
      url,
      icon: "fa-brands fa-youtube text-[#FF0000]",
    });
  }

  if ((social.twitter && social.twitter.trim() !== "") || (social.x && social.x.trim() !== "")) {
    const val = (social.twitter || social.x).trim();
    const url = val.startsWith("http") ? val : `https://x.com/${val.replace(/^@/, "")}`;
    availableSocials.push({
      name: "X (Twitter)",
      url,
      icon: "fa-brands fa-x-twitter text-slate-800",
    });
  }

  const ratingCount = listing.reviews || listing.ratingCount || 0;
  const ratingValue = Number(listing.rating || 0).toFixed(1);

  return (
    <div
      className="fixed inset-0 bg-gray-900/45 backdrop-blur-sm flex justify-center items-center z-[99998] p-4 animate-[fadeIn_0.2s_ease]"
      onClick={handleOverlayClick}
    >
      <div
        className="w-full max-w-[480px] bg-white border border-primary/10 rounded-2xl sm:rounded-3xl p-6 sm:p-7 relative flex flex-col gap-4 shadow-2xl font-primary text-center"
        ref={modalRef}
      >
        {/* Header with Close Button */}
        <div className="flex justify-between items-center w-full">
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Quick Links &amp; Connect
          </span>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-background-secondary text-text-secondary hover:bg-primary-surface hover:text-primary flex items-center justify-center text-lg cursor-pointer transition-all hover:rotate-90 border-none"
            aria-label="Close modal"
          >
            <i className="fa-regular fa-circle-xmark" />
          </button>
        </div>

        {/* Listing Name */}
        <h2 className="text-xl sm:text-2xl font-bold font-heading text-text-accent m-0">
          {listing.name}
        </h2>

        {/* Category */}
        {listing.category && (
          <span className="px-3 py-1 rounded-full bg-primary-surface text-primary text-xs font-bold self-center">
            {listing.category}
          </span>
        )}

        {/* Ratings */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex items-center gap-1 text-accent-yellow">
            <i className="fa-solid fa-star text-sm" />
            <span className="font-bold text-sm text-text">
              {ratingValue > 0 ? ratingValue : "No ratings"}
            </span>
          </div>
          <span className="text-xs text-text-secondary">
            ({ratingCount} {ratingCount === 1 ? "review" : "reviews"})
          </span>
        </div>

        {/* Give Review Option Button */}
        <button
          type="button"
          onClick={() => {
            if (onOpenReviewModal) {
              onOpenReviewModal();
            } else {
              onClose();
            }
          }}
          className="w-full py-3 px-4 rounded-xl border border-primary text-primary hover:bg-primary-surface font-bold text-sm transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer bg-white"
        >
          <i className="fa-regular fa-star text-xs" />
          <span>Rate &amp; Review</span>
        </button>

        {/* Only Available Social Media Links */}
        {availableSocials.length > 0 && (
          <div className="w-full flex flex-col gap-2 my-1 max-h-[220px] overflow-y-auto pr-0.5">
            {availableSocials.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-text font-semibold text-xs sm:text-sm flex items-center justify-between transition-all duration-150 no-underline shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <i className={`${item.icon} text-lg w-5 text-center`} />
                  <span className="text-text">{item.name}</span>
                </div>
                <i className="fa-solid fa-arrow-up-right-from-square text-xs text-slate-400" />
              </a>
            ))}
          </div>
        )}

        {/* See Full Listing Details Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full border-none text-white p-3.5 rounded-xl text-sm font-bold font-primary cursor-pointer hover:-translate-y-0.5 hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 mt-1"
          style={{ background: "linear-gradient(135deg, #0f5c3e 0%, #1a8a5a 100%)" }}
        >
          <span>See Full Listing Details</span>
          <i className="fa-solid fa-arrow-right text-xs" />
        </button>
      </div>
    </div>
  );
}
