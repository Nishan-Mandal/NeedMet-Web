import React, { useState } from "react";
import { Store, Plus, X } from "lucide-react";

export const POPULAR_CATEGORIES = [
  "Restaurant & Cafe",
  "Doctor & Healthcare",
  "Salons & Spa",
  "Fitness & Gym",
  "Education & Coaching",
  "Real Estate",
  "Automotive & Garage",
  "Shopping & Retail",
  "Home Services",
  "Hotels & Stays",
];

export default function BusinessIdentitySection({ formData, setFormData }) {
  const [tagDraft, setTagDraft] = useState("");
  const tags = Array.isArray(formData.tags) ? formData.tags : [];

  const categoryOptions =
    formData.category && !POPULAR_CATEGORIES.includes(formData.category)
      ? [formData.category, ...POPULAR_CATEGORIES]
      : POPULAR_CATEGORIES;

  const handleAddTag = () => {
    const cleaned = tagDraft.trim();
    if (!cleaned) return;
    if (tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTagDraft("");
      return;
    }
    setFormData((prev) => ({ ...prev, tags: [...(prev.tags || []), cleaned] }));
    setTagDraft("");
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tagToRemove),
    }));
  };

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
        <Store size={16} />
        <span>1. Business Identity</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Business Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Royal Grand Bakery"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Since (Year)
          </label>
          <input
            type="number"
            min="1900"
            max={new Date().getFullYear()}
            placeholder="2025"
            value={formData.since}
            onChange={(e) => setFormData({ ...formData, since: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 font-mono focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Owner / Contact Person
          </label>
          <input
            type="text"
            placeholder="e.g. Rajesh Sharma"
            value={formData.ownerName}
            onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div className="md:col-span-7">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Search Tags
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="Add tag & press Enter"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              className="flex-1 min-w-0 bg-[#f7faf8] border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:bg-white transition"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-2.5 rounded-xl bg-[#e8f5ee] hover:bg-[#d1fae5] text-[#0f5c3e] border border-[#d1fae5] transition cursor-pointer shrink-0"
              title="Add tag"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                aria-label={`Remove tag ${tag}`}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-700 m-0">
            Business Description
          </label>
          <span className="text-[10px] font-mono text-slate-400">
            {(formData.description || "").length} chars
          </span>
        </div>
        <textarea
          rows="3"
          placeholder="Describe products, services, amenities, and specialties..."
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition resize-y"
        />
      </div>
    </section>
  );
}
