import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createListing } from "../services/listingService";

export function useCreateListing() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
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
  });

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

      const res = await createListing(payload);
      if (res?.success) {
        setSuccessMsg("Business listing successfully created and published!");
        setTimeout(() => {
          navigate("/admin/listings");
        }, 1500);
      }
    } catch (err) {
      console.error("Creation error:", err);
      setErrorMsg(err.message || "Failed to create listing.");
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
}

export default useCreateListing;
