import React from "react";
import { MapPin, ExternalLink } from "lucide-react";

export default function LocationSection({ formData, setFormData }) {
  const hasCoords = Boolean(formData.lat && formData.lng);
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${formData.lat},${formData.lng}`)}`
    : null;

  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
          <MapPin size={16} />
          <span>3. Address &amp; Geographical Location</span>
        </h2>

        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5c3e] hover:underline"
          >
            <span>Open in Maps</span>
            <ExternalLink size={11} />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Shop 14, Hazratganj Main Market, Lucknow, UP 226001"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Latitude (lat)
          </label>
          <input
            type="text"
            value={formData.lat}
            onChange={(e) => setFormData({ ...formData, lat: e.target.value })}
            placeholder="26.8467"
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white font-mono transition"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Longitude (lng)
          </label>
          <input
            type="text"
            value={formData.lng}
            onChange={(e) => setFormData({ ...formData, lng: e.target.value })}
            placeholder="80.9462"
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white font-mono transition"
          />
        </div>
      </div>
    </section>
  );
}
