import React from "react";
import { ListPlus, Plus, Trash2 } from "lucide-react";

const QUICK_DETAIL_KEYS = [
  "Accept Online Payments",
  "Parking",
  "Home Delivery",
  "Wi-Fi",
  "GST Registered",
];

export default function AdditionalDetailsSection({ formData, setFormData }) {
  const fields = formData.detailFields || [];

  const updateField = (index, key, value) => {
    const next = fields.map((item, i) => (i === index ? { ...item, [key]: value } : item));
    setFormData((prev) => ({ ...prev, detailFields: next }));
  };

  const addField = (presetKey = "") => {
    setFormData((prev) => ({
      ...prev,
      detailFields: [...(prev.detailFields || []), { key: presetKey, value: "" }],
    }));
  };

  const removeField = (index) => {
    setFormData((prev) => ({
      ...prev,
      detailFields: (prev.detailFields || []).filter((_, i) => i !== index),
    }));
  };

  const usedKeys = new Set(fields.map((f) => f.key.trim().toLowerCase()));

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
            <ListPlus size={16} />
            <span>5. Additional Details &amp; Attributes</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5 m-0">
            Saved in order as <code className="font-mono text-slate-700">details</code> &amp;{" "}
            <code className="font-mono text-slate-700">detailsOrder</code> on the listing model.
          </p>
        </div>

        <button
          type="button"
          onClick={() => addField("")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e8f5ee] hover:bg-[#d1fae5] text-[#0f5c3e] border border-[#d1fae5] text-[11px] font-bold transition cursor-pointer self-start sm:self-center"
        >
          <Plus size={13} />
          <span>Add Attribute</span>
        </button>
      </div>

      {/* Quick Preset Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] text-slate-400">Quick add:</span>
        {QUICK_DETAIL_KEYS.filter((k) => !usedKeys.has(k.toLowerCase())).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => addField(preset)}
            className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-[#e8f5ee] hover:text-[#0f5c3e] text-[11px] text-slate-600 transition cursor-pointer"
          >
            + {preset}
          </button>
        ))}
      </div>

      {fields.length === 0 ? (
        <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
          No extra attributes added yet. Use “Add Attribute” or a quick preset above.
        </div>
      ) : (
        <div className="space-y-2.5">
          {fields.map((field, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                placeholder="Label (e.g. Parking)"
                value={field.key}
                onChange={(e) => updateField(index, "key", e.target.value)}
                className="col-span-5 bg-[#f7faf8] border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
              />
              <input
                type="text"
                placeholder="Value (e.g. Free Street Parking)"
                value={field.value}
                onChange={(e) => updateField(index, "value", e.target.value)}
                className="col-span-6 bg-[#f7faf8] border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
              />
              <button
                type="button"
                onClick={() => removeField(index)}
                className="col-span-1 p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition flex items-center justify-center cursor-pointer"
                title="Remove attribute"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
