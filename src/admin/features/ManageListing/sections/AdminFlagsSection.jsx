import React from "react";
import { ShieldCheck, ToggleLeft, ToggleRight, Sparkles } from "lucide-react";

export default function AdminFlagsSection({ formData, setFormData }) {
  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-[#e8f5ee]/55 border border-[#d1fae5] space-y-3.5">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
        <ShieldCheck size={16} />
        <span>Trust &amp; Visibility</span>
      </h2>

      <button
        type="button"
        onClick={() => setFormData({ ...formData, isVerified: !formData.isVerified })}
        className="w-full p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#0f5c3e]/40 flex items-center justify-between gap-3 text-left transition cursor-pointer"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <ShieldCheck
            size={18}
            className={
              formData.isVerified
                ? "text-[#0f5c3e] mt-0.5 shrink-0"
                : "text-slate-400 mt-0.5 shrink-0"
            }
          />
          <div>
            <div className="text-xs font-bold text-slate-900">Verified Business</div>
            <div className="text-[11px] text-slate-500">
              Shows the trusted checkmark and displays on Home.
            </div>
          </div>
        </div>
        {formData.isVerified ? (
          <ToggleRight size={28} className="text-[#0f5c3e] shrink-0" />
        ) : (
          <ToggleLeft size={28} className="text-slate-400 shrink-0" />
        )}
      </button>

      <button
        type="button"
        onClick={() => setFormData({ ...formData, isPremium: !formData.isPremium })}
        className="w-full p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-amber-300 flex items-center justify-between gap-3 text-left transition cursor-pointer"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <Sparkles
            size={18}
            className={
              formData.isPremium
                ? "text-amber-500 mt-0.5 shrink-0"
                : "text-slate-400 mt-0.5 shrink-0"
            }
          />
          <div>
            <div className="text-xs font-bold text-slate-900">Pro / Featured Badge</div>
            <div className="text-[11px] text-slate-500">
              Highlights the listing with a PRO badge.
            </div>
          </div>
        </div>
        {formData.isPremium ? (
          <ToggleRight size={28} className="text-amber-500 shrink-0" />
        ) : (
          <ToggleLeft size={28} className="text-slate-400 shrink-0" />
        )}
      </button>
    </section>
  );
}
