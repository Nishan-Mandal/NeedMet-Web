import { useState, useEffect, useRef } from "react";
import { Download, FileSpreadsheet, FileText, ChevronDown, Loader2 } from "lucide-react";

/**
 * Reusable Export dropdown button for CSV (.csv) and Excel (.xlsx) listing exports.
 */
export default function ExportListingsButton({
  label = "Export",
  onExportCsv,
  onExportExcel,
  disabled = false,
  exportingFormat = null, // null | 'csv' | 'xlsx'
  variant = "outline", // 'outline' | 'subtle'
  align = "right",
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const isBusy = Boolean(exportingFormat);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = async (format) => {
    setOpen(false);
    if (format === "csv") await onExportCsv?.();
    if (format === "xlsx") await onExportExcel?.();
  };

  const buttonClasses =
    variant === "subtle"
      ? "bg-white hover:bg-[#d1fae5]/60 text-[#0f5c3e] border border-[#0f5c3e]/25"
      : "bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0f5c3e] border border-slate-200/90 box-shadow";

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled || isBusy}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex items-center gap-1.5 px-3.5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${buttonClasses}`}
      >
        {isBusy ? (
          <Loader2 size={15} className="animate-spin text-[#0f5c3e]" />
        ) : (
          <Download size={15} />
        )}
        <span>{isBusy ? `Exporting ${exportingFormat.toUpperCase()}...` : label}</span>
        {!isBusy && (
          <ChevronDown
            size={14}
            className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute ${
            align === "left" ? "left-0" : "right-0"
          } mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-lg p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("xlsx")}
            className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-[#e8f5ee] transition cursor-pointer"
          >
            <FileSpreadsheet size={18} className="text-[#0f5c3e] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900">Excel (.xlsx)</div>
              <div className="text-[11px] text-slate-500">Auto-sized columns &amp; filters</div>
            </div>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("csv")}
            className="w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left hover:bg-[#e8f5ee] transition cursor-pointer"
          >
            <FileText size={18} className="text-slate-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900">CSV (.csv)</div>
              <div className="text-[11px] text-slate-500">UTF-8, Excel &amp; Sheets ready</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
