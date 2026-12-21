import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Store,
  Phone,
  MapPin,
  ShieldCheck,
  Sparkles,
  Check,
  Info,
} from "lucide-react";
import { useListingForm } from "../hooks/useListingForm";
import ListingImagesSection from "../sections/ListingImagesSection";
import BusinessIdentitySection from "../sections/BusinessIdentitySection";
import ContactInfoSection from "../sections/ContactInfoSection";
import LocationSection from "../sections/LocationSection";
import BusinessHoursSection from "../sections/BusinessHoursSection";
import AdditionalDetailsSection from "../sections/AdditionalDetailsSection";
import AdminFlagsSection from "../sections/AdminFlagsSection";

/**
 * Single full-width reusable form component for both adding and editing listings.
 */
export default function ListingForm({ listingId = null }) {
  const {
    isEditMode,
    formData,
    setFormData,
    imageItems,
    addImageFiles,
    addImageUrl,
    removeImageItem,
    setCoverImage,
    loading,
    fetching,
    uploadProgress,
    errorMsg,
    successMsg,
    handleSubmit,
  } = useListingForm(listingId);

  if (fetching) {
    return (
      <div className="w-full py-24 text-center">
        <Loader2 size={30} className="animate-spin text-[#0f5c3e] mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-600">Loading listing details...</p>
      </div>
    );
  }

  const coverUrl = imageItems[0]?.url || "";
  const submitLabel = loading
    ? uploadProgress
      ? `Uploading images (${uploadProgress.done}/${uploadProgress.total})...`
      : isEditMode
      ? "Saving Changes..."
      : "Publishing Listing..."
    : isEditMode
    ? "Save Changes"
    : formData.isVerified
    ? "Create & Verify Listing"
    : "Create Listing";

  return (
    <div className="w-full space-y-5 font-primary">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            to="/admin/listings"
            className="text-xs font-semibold text-[#0f5c3e] hover:underline inline-flex items-center gap-1.5 mb-1.5"
          >
            <ArrowLeft size={14} />
            <span>Back to listings</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 m-0">
            {isEditMode ? "Edit Business Listing" : "Create Business Listing"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 m-0">
            {isEditMode
              ? "Update photos, business details, contact channels, location, and visibility."
              : "Add a new merchant profile to the NeedMet directory with photos and location."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin/listings"
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            form="needmet-listing-form"
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs font-bold shadow-sm transition disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-xs sm:text-sm shadow-xs">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-2 text-xs sm:text-sm shadow-xs">
          <AlertCircle size={18} className="text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Unified Full-Width Form */}
      <form id="needmet-listing-form" onSubmit={handleSubmit} className="space-y-5 w-full">
        {/* TOP FULL-WIDTH: Image Upload & Live Gallery Preview */}
        <ListingImagesSection
          imageItems={imageItems}
          onAddFiles={addImageFiles}
          onAddUrl={addImageUrl}
          onRemoveItem={removeImageItem}
          onSetCover={setCoverImage}
          disabled={loading}
        />

        {/* MAIN 2-COLUMN FULL-WIDTH GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Column (8 cols) */}
          <div className="xl:col-span-8 space-y-5">
            <BusinessIdentitySection formData={formData} setFormData={setFormData} />
            <ContactInfoSection formData={formData} setFormData={setFormData} />
            <LocationSection formData={formData} setFormData={setFormData} />
            <BusinessHoursSection formData={formData} setFormData={setFormData} />
            <AdditionalDetailsSection formData={formData} setFormData={setFormData} />
          </div>

          {/* Right Column (4 cols): Sticky Live Card Preview + Admin Flags */}
          <div className="xl:col-span-4 space-y-5 xl:sticky xl:top-5">
            {/* Live Directory Card Preview */}
            <section className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Live Card Preview
              </h2>

              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs">
                <div className="relative aspect-16/9 w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={formData.name || "Business cover"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <Store size={28} className="mx-auto mb-1 opacity-60" />
                      <span className="text-[11px] font-medium">No cover photo</span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {formData.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0f5c3e] text-white text-[10px] font-bold shadow-xs">
                        <ShieldCheck size={10} />
                        Verified
                      </span>
                    )}
                    {formData.isPremium && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-xs">
                        <Sparkles size={10} />
                        PRO
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#e8f5ee] text-[#0f5c3e] text-[10px] font-bold">
                    {formData.category || "Category"}
                  </span>
                  <h3 className="font-heading font-bold text-slate-900 text-base truncate m-0">
                    {formData.name.trim() || "Business Name"}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 truncate m-0">
                    <MapPin size={12} className="shrink-0 text-slate-400" />
                    <span className="truncate">
                      {formData.address.trim() || "Business address will appear here"}
                    </span>
                  </p>
                  <p className="text-xs text-slate-700 font-medium flex items-center gap-1.5 m-0">
                    <Phone size={12} className="shrink-0 text-[#0f5c3e]" />
                    <span>{formData.phone.trim() || "+91 XXXXXXXXXX"}</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Trust & Visibility Flags */}
            <AdminFlagsSection formData={formData} setFormData={setFormData} />

            {/* Helpful Note */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-600">
              <Info size={15} className="text-[#0f5c3e] shrink-0 mt-0.5" />
              <p className="leading-relaxed m-0">
                Photos are stored locally for preview and only compressed &amp; uploaded to Firebase Storage when you click{" "}
                <strong className="text-slate-800">
                  {isEditMode ? "Save Changes" : "Create Listing"}
                </strong>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500 m-0">
            Fields marked with <span className="text-rose-500 font-bold">*</span> are required.
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Link
              to="/admin/listings"
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-900/10 transition disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              <span>{submitLabel}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
