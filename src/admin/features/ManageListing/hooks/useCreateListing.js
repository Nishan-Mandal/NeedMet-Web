import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createListing,
  getListingById,
  updateListing,
} from "../services/listingService";

const DEFAULT_FORM = {
  name: "",
  category: "Restaurant & Cafe",
  address: "",
  phone: "",
  alternatePhone: "",
  email: "",
  description: "",
  lat: "26.8467",
  lng: "80.9462",
  images: [""],
  isVerified: true,
  isPremium: false,
  ownerName: "Verified Merchant",
  whatsapp: "",
  instagram: "",
  facebook: "",
  website: "",
};

function normalizeImages(images) {
  if (!Array.isArray(images) || images.length === 0) return [""];
  const urls = images
    .map((img) => (typeof img === "string" ? img : img?.fullUrl || img?.thumbUrl || ""))
    .filter(Boolean);
  return urls.length > 0 ? urls : [""];
}

export function useCreateListing(listingId = null) {
  const isEditMode = Boolean(listingId);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [formData, setFormData] = useState(DEFAULT_FORM);

  useEffect(() => {
    if (!listingId) {
      setFetching(false);
      setFormData(DEFAULT_FORM);
      return;
    }

    let cancelled = false;
    const loadListing = async () => {
      try {
        setFetching(true);
        setErrorMsg("");
        const res = await getListingById(listingId);
        const item = res?.listing;
        if (!item) throw new Error("Listing not found.");
        if (cancelled) return;

        setFormData({
          name: item.name || "",
          category: item.category || "Restaurant & Cafe",
          address: item.address || "",
          phone: item.phone || "",
          alternatePhone: item.alternatePhone || "",
          email: item.email || "",
          description: item.description || "",
          lat: item.lat !== undefined && item.lat !== null ? String(item.lat) : "26.8467",
          lng: item.lng !== undefined && item.lng !== null ? String(item.lng) : "80.9462",
          images: normalizeImages(item.images),
          isVerified: Boolean(item.verifiedBy || item.isVerified),
          isPremium: Boolean(item.isPremium),
          ownerName: item.ownerName || "Verified Merchant",
          whatsapp: item.whatsapp || "",
          instagram: item.instagram || "",
          facebook: item.facebook || "",
          website: item.website || "",
        });
      } catch (err) {
        if (!cancelled) {
          console.error("Error loading listing for edit:", err);
          setErrorMsg(err.message || "Failed to load listing details.");
        }
      } finally {
        if (!cancelled) setFetching(false);
      }
    };

    loadListing();
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const handleImageChange = (index, val) => {
    const updated = [...formData.images];
    updated[index] = val;
    setFormData({ ...formData, images: updated });
  };

  const addImageField = () => {
    setFormData({ ...formData, images: [...formData.images, ""] });
  };

  const removeImageField = (index) => {
    const updated = formData.images.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      images: updated.length ? updated : [""],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("Business name is required.");
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg("Primary phone number is required.");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const cleanImages = formData.images
        .map((url) => url.trim())
        .filter(Boolean);

      const payload = {
        ...formData,
        images: cleanImages,
        lat: parseFloat(formData.lat) || 26.8467,
        lng: parseFloat(formData.lng) || 80.9462,
      };

      const res = isEditMode
        ? await updateListing(listingId, payload)
        : await createListing(payload);

      if (res?.success) {
        setSuccessMsg(
          isEditMode
            ? "Business listing updated successfully!"
            : "Business listing successfully created and published!"
        );
        setTimeout(() => {
          navigate("/admin/listings");
        }, 1200);
      }
    } catch (err) {
      console.error(isEditMode ? "Update error:" : "Creation error:", err);
      setErrorMsg(
        err.message || (isEditMode ? "Failed to update listing." : "Failed to create listing.")
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    isEditMode,
    formData,
    setFormData,
    loading,
    fetching,
    errorMsg,
    setErrorMsg,
    successMsg,
    handleImageChange,
    addImageField,
    removeImageField,
    handleSubmit,
  };
}

export default useCreateListing;
