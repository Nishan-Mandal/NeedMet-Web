import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, X, CheckCircle2, AlertTriangle } from "lucide-react";
import PosterTemplate from "../../../../components/QR/PosterTemplate";
import {
  generateMainQrDataUrl,
  capturePosterElement,
  getPosterFilename,
  triggerBlobDownload,
} from "../../../../components/QR/posterGenerator";
import { buildZipBlob } from "../../../../utils/zipBuilder";

export default function BulkPosterDownloadModal({
  open,
  listings = [],
  onClose,
  onSuccess,
  onError,
}) {
  const [status, setStatus] = useState("running"); // running | done | error
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentName, setCurrentName] = useState("");
  const [activeItem, setActiveItem] = useState(null);
  const [failedNames, setFailedNames] = useState([]);
  const [errorDetail, setErrorDetail] = useState("");

  const posterRef = useRef(null);
  const renderResolveRef = useRef(null);
  const cancelledRef = useRef(false);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  // Resolve pending render promise once React commits activeItem to the offscreen DOM
  useEffect(() => {
    if (!activeItem || !renderResolveRef.current) return;
    const resolve = renderResolveRef.current;
    renderResolveRef.current = null;
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }, [activeItem]);

  useEffect(() => {
    if (!open || listings.length === 0) return;

    cancelledRef.current = false;

    const runBulkDownload = async () => {
      const entries = [];
      const failed = [];

      for (let i = 0; i < listings.length; i++) {
        if (cancelledRef.current) return;

        const listing = listings[i];
        setCurrentIndex(i + 1);
        setCurrentName(listing?.name || `Listing ${i + 1}`);

        try {
          const qrImage = await generateMainQrDataUrl(listing);
          if (cancelledRef.current) return;

          await new Promise((resolve) => {
            renderResolveRef.current = resolve;
            setActiveItem({ listing, qrImage });
          });

          if (cancelledRef.current) return;

          const blob = await capturePosterElement(posterRef.current);
          if (cancelledRef.current) return;

          entries.push({
            name: getPosterFilename(listing),
            blob,
          });
        } catch (err) {
          console.error(`Failed to generate poster for ${listing?.name}:`, err);
          failed.push(listing?.name || listing?.id || `Listing ${i + 1}`);
        }
      }

      if (cancelledRef.current) return;

      setFailedNames(failed);

      if (entries.length === 0) {
        setStatus("error");
        setErrorDetail("Could not generate any posters. Please try again.");
        onErrorRef.current?.("Failed to generate selected posters.");
        return;
      }

      try {
        if (entries.length === 1) {
          triggerBlobDownload(entries[0].blob, entries[0].name);
        } else {
          const dateTag = new Date().toISOString().slice(0, 10);
          const zipBlob = await buildZipBlob(entries);
          triggerBlobDownload(zipBlob, `needmet-posters-${dateTag}.zip`);
        }

        setStatus("done");
        const msg =
          entries.length === 1
            ? `Downloaded poster for "${listings[0]?.name || "listing"}".`
            : `Downloaded ${entries.length} listing posters as ZIP.${
                failed.length ? ` (${failed.length} failed)` : ""
              }`;
        onSuccessRef.current?.(msg);
      } catch (err) {
        console.error("Failed to package posters:", err);
        setStatus("error");
        setErrorDetail(err.message || "Failed to package poster download.");
        onErrorRef.current?.("Failed to package poster download.");
      }
    };

    runBulkDownload();

    return () => {
      cancelledRef.current = true;
      renderResolveRef.current = null;
    };
  }, [open, listings]);

  if (!open) return null;

  const total = listings.length;
  const percent = total > 0 ? Math.round((currentIndex / total) * 100) : 0;

  const handleClose = () => {
    cancelledRef.current = true;
    onClose?.();
  };

  return createPortal(
    <>
      {/* Offscreen poster renderer using the single-source PosterTemplate */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: "-9999px",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <div
          ref={posterRef}
          className="w-[768px] h-[1152px] bg-white overflow-hidden"
        >
          {activeItem && (
            <PosterTemplate
              listing={activeItem.listing}
              qrImage={activeItem.qrImage}
            />
          )}
        </div>
      </div>

      {/* Progress Modal */}
      <div
        className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={status !== "running" ? handleClose : undefined}
      >
        <div
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#e8f5ee] text-[#0f5c3e] flex items-center justify-center">
                <Download size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {total === 1 ? "Downloading Poster" : "Bulk Poster Download"}
                </h3>
                <p className="text-xs text-slate-500">
                  {total} {total === 1 ? "listing" : "listings"} selected
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {status === "running" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-2 truncate pr-2">
                  <Loader2 size={14} className="animate-spin text-[#0f5c3e] shrink-0" />
                  <span className="truncate">
                    Generating: {currentName || "Preparing..."}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-slate-500">
                  {currentIndex}/{total}
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0f5c3e] transition-all duration-300 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">
                {total > 1
                  ? "Rendering high-resolution posters and bundling into a ZIP file..."
                  : "Rendering high-resolution poster PNG..."}
              </p>
            </div>
          )}

          {status === "done" && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Download complete!</p>
                  <p className="mt-0.5 text-emerald-700">
                    {total - failedNames.length} of {total} poster
                    {total === 1 ? "" : "s"} downloaded
                    {total - failedNames.length > 1 ? " as a ZIP archive." : "."}
                  </p>
                </div>
              </div>

              {failedNames.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  <p className="font-semibold">
                    Failed ({failedNames.length}): {failedNames.join(", ")}
                  </p>
                </div>
              )}
            </div>
          )}

          {status === "error" && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Download failed</p>
                <p className="mt-0.5">{errorDetail}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            {status === "running" ? (
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0f5c3e] hover:bg-[#1a8a5a] transition cursor-pointer"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
