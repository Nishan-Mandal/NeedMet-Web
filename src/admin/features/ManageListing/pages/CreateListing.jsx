import { Link } from "react-router-dom";
import { useCreateListing } from "../hooks/useCreateListing";
import BusinessIdentitySection from "../sections/BusinessIdentitySection";
import ContactInfoSection from "../sections/ContactInfoSection";
import LocationSection from "../sections/LocationSection";
import MediaSocialSection from "../sections/MediaSocialSection";
import AdminFlagsSection from "../sections/AdminFlagsSection";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";

export default function CreateListing() {
  const {
    formData,
    setFormData,
    loading,
    errorMsg,
    setErrorMsg,
    successMsg,
    handleImageChange,
    addImageField,
    removeImageField,
    handleSubmit,
  } = useCreateListing();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-2">
        <div>
          <Link
            to="/admin/listings"
            className="text-xs font-semibold text-[#0f5c3e] hover:underline flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft size={14} />
            Back to listings
          </Link>
          <h1 className="text-xl font-bold font-heading text-slate-900">
            Create Business Listing
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manually add and provision verified merchant records for the NeedMet directory.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm shadow-xs">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-2 text-sm shadow-xs">
          <AlertCircle size={18} className="text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Core Business Identity */}
        <BusinessIdentitySection formData={formData} setFormData={setFormData} />

        {/* 2. Direct Contact Information */}
        <ContactInfoSection formData={formData} setFormData={setFormData} />

        {/* 3. Geographic Coordinates & Location */}
        <LocationSection formData={formData} setFormData={setFormData} />

        {/* 4. Media & Social Handles */}
        <MediaSocialSection
          formData={formData}
          setFormData={setFormData}
          handleImageChange={handleImageChange}
          addImageField={addImageField}
          removeImageField={removeImageField}
        />

        {/* 5. Administrative Trust & Verification Flags */}
        <AdminFlagsSection formData={formData} setFormData={setFormData} />

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <Link
            to="/admin/listings"
            className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-[#0f5c3e] hover:bg-[#1a8a5a] text-white text-sm font-semibold shadow-md shadow-emerald-900/10 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Publishing Listing..." : "Create & Verify Listing"}
          </button>
        </div>
      </form>
    </div>
  );
}
