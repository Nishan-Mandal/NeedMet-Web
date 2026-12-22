import React from "react";
import { Phone, Mail, Globe, MessageCircle } from "lucide-react";

export default function ContactInfoSection({ formData, setFormData }) {
  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] flex items-center gap-2 m-0">
        <Phone size={16} />
        <span>2. Contact &amp; Social Presence</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Primary Phone <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            required
            placeholder="e.g. +91 9876543210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Alternate Phone
          </label>
          <input
            type="tel"
            placeholder="Optional backup phone"
            value={formData.alternatePhone}
            onChange={(e) =>
              setFormData({ ...formData, alternatePhone: e.target.value })
            }
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
            <MessageCircle size={12} className="text-emerald-600" />
            <span>WhatsApp</span>
          </label>
          <input
            type="tel"
            placeholder="+91 9876543210"
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
            <Mail size={12} className="text-slate-400" />
            <span>Business Email</span>
          </label>
          <input
            type="email"
            placeholder="contact@business.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
            <Globe size={12} className="text-slate-400" />
            <span>Website URL</span>
          </label>
          <input
            type="url"
            placeholder="https://example.com"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Instagram
          </label>
          <input
            type="text"
            placeholder="https://instagram.com/..."
            value={formData.instagram}
            onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Facebook
          </label>
          <input
            type="text"
            placeholder="https://facebook.com/..."
            value={formData.facebook}
            onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            LinkedIn
          </label>
          <input
            type="text"
            placeholder="https://linkedin.com/company/..."
            value={formData.linkedin}
            onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
            className="w-full bg-[#f7faf8] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0f5c3e] focus:ring-2 focus:ring-[#0f5c3e]/15 focus:bg-white transition"
          />
        </div>
      </div>
    </section>
  );
}
