import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
// User Journey disabled for now — uncomment when re-enabling cross-listing journey lookup
// import { useQuery } from "@tanstack/react-query";
import {
  X,
  Phone,
  Copy,
  Check,
  Clock,
  Store,
  UserCheck,
  UserX,
  ExternalLink,
  // Loader2,
  // Route,
  Eye,
  MessageSquare,
  Navigation,
  Globe,
  Share2,
} from "lucide-react";
// import { getVisitsByUser } from "../../../../services/firebase/firestore/visitTrackingService";

const ACTION_META = {
  view: { label: "Viewed", icon: Eye, color: "bg-slate-100 text-slate-700 border-slate-200" },
  phone: { label: "Call", icon: Phone, color: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  whatsapp: { label: "WhatsApp", icon: MessageSquare, color: "bg-green-50 text-green-800 border-green-200" },
  directions: { label: "Directions", icon: Navigation, color: "bg-blue-50 text-blue-800 border-blue-200" },
  website: { label: "Website", icon: Globe, color: "bg-purple-50 text-purple-800 border-purple-200" },
  share: { label: "Shared", icon: Share2, color: "bg-amber-50 text-amber-800 border-amber-200" },
};

function formatDateTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function renderBadges(actions = ["view"]) {
  const list = Array.isArray(actions) && actions.length > 0 ? actions : ["view"];
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((action, idx) => {
        const meta = ACTION_META[action] || ACTION_META.view;
        const Icon = meta.icon;
        return (
          <span
            key={`${action}-${idx}`}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.color}`}
          >
            <Icon size={11} />
            <span>{meta.label}</span>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Right-side slide-over drawer displaying a single visit/lead record
 * and lazily fetching the visitor's cross-listing journey on demand.
 */
export default function VisitorDetailsDrawer({ visit, isOpen, onClose }) {
  const [copiedKey, setCopiedKey] = useState(null);

  const lookupKey = visit?.userId || visit?.userPhone || visit?.visitorId || "";

  // User Journey query commented out for now (0 extra Firestore reads).
  // const {
  //   data: journey = [],
  //   isLoading: journeyLoading,
  //   error: journeyError,
  // } = useQuery({
  //   queryKey: ["visitorJourney", lookupKey],
  //   queryFn: () => getVisitsByUser(lookupKey, { limitCount: 30 }),
  //   enabled: Boolean(isOpen && lookupKey),
  //   staleTime: 2 * 60 * 1000,
  //   gcTime: 10 * 60 * 1000,
  //   retry: false,
  // });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !visit) return null;

  const copyValue = (value, key) => {
    if (!value) return;
    navigator.clipboard.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close visitor details"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] cursor-pointer"
      />

      {/* Drawer panel */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                id="visitor-drawer-title"
                className="text-base font-bold text-slate-900 m-0 truncate"
              >
                {visit.userName || "Guest"}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  visit.isAuthenticated
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {visit.isAuthenticated ? <UserCheck size={11} /> : <UserX size={11} />}
                <span>{visit.isAuthenticated ? "Registered" : "Guest"}</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 m-0">
              Visitor profile & interaction history
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Contact & Listing Info */}
          <div className="space-y-3 pb-4 border-b border-slate-100">
            {visit.userPhone && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm">
                  <Phone size={15} className="text-[#0f5c3e] shrink-0" />
                  <a
                    href={`tel:${visit.userPhone}`}
                    className="font-mono font-bold text-emerald-800 hover:underline"
                  >
                    {visit.userPhone}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(visit.userPhone, "phone")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {copiedKey === "phone" ? <Check size={12} className="text-emerald-700" /> : <Copy size={12} />}
                  <span>{copiedKey === "phone" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Store size={14} className="text-slate-500 shrink-0" />
                <span className="font-semibold text-slate-900 truncate">
                  {visit.listingName || "Unknown Listing"}
                </span>
              </span>
              {visit.listingId && (
                <Link
                  to={`/admin/listings/${visit.listingId}/edit`}
                  className="inline-flex items-center gap-1 text-[#0f5c3e] font-semibold hover:underline shrink-0"
                >
                  <span>Listing</span>
                  <ExternalLink size={11} />
                </Link>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Clock size={14} className="text-slate-500 shrink-0" />
              <span>{formatDateTime(visit.visitedAt)}</span>
            </div>

            {lookupKey && (
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
                <span className="font-mono truncate">
                  ID: {visit.userId || visit.visitorId}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(visit.userId || visit.visitorId, "id")}
                  className="inline-flex items-center justify-center min-w-[24px] min-h-[24px] p-1 text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                  aria-label="Copy visitor ID"
                >
                  {copiedKey === "id" ? <Check size={12} className="text-emerald-700" /> : <Copy size={12} />}
                </button>
              </div>
            )}

            <div className="pt-1">
              <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block mb-1.5">
                Actions on this visit
              </span>
              {renderBadges(visit.actions)}
            </div>
          </div>

          {/*
            Cross-Listing Journey section commented out for now.
            Re-enable along with the useQuery hook and imports above when needed.

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Route size={15} className="text-[#0f5c3e]" />
                <h4 className="text-sm font-bold text-slate-900 m-0">
                  Cross-Listing Journey
                </h4>
              </div>
              {!journeyLoading && journey.length > 0 && (
                <span className="text-[11px] font-semibold text-slate-600">
                  {journey.length} {journey.length === 1 ? "visit" : "visits"}
                </span>
              )}
            </div>

            {journeyLoading ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-600">
                <Loader2 size={16} className="animate-spin text-[#0f5c3e]" />
                <span>Loading visitor journey...</span>
              </div>
            ) : journeyError ? (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 m-0">
                Failed to load journey history.
              </p>
            ) : journey.length === 0 ? (
              <p className="text-xs text-slate-600 py-4 text-center m-0">
                No additional visit records found for this visitor.
              </p>
            ) : (
              <ol className="relative border-l border-slate-200 ml-2 space-y-4 pl-4 m-0 list-none">
                {journey.map((item) => {
                  const isCurrent = item.id === visit.id;
                  return (
                    <li key={item.id} className="relative space-y-1">
                      <span
                        className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                          isCurrent ? "bg-[#0f5c3e]" : "bg-slate-300"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {item.listingName || "Unknown Listing"}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 shrink-0">
                            Selected
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-600 block">
                        {formatDateTime(item.visitedAt)}
                      </span>
                      {renderBadges(item.actions)}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
          */}
        </div>
      </aside>
    </div>
  );
}
