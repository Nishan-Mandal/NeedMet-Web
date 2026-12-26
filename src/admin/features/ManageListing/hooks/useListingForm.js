import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createListing,
  generateListingId,
  getListingById,
  updateListing,
} from "../services/listingService";
import { uploadSingleListingImage } from "../../../../services/firebase/storage/listingImageService";
import { Listing, Geo, DaySchedule, ImageFile } from "../../../../data/model/listingModel";
import {
  WEEK_DAYS,
  createDefaultBusinessHours,
} from "../utils/listingUtils";

const CURRENT_YEAR = new Date().getFullYear();

const DEFAULT_FORM = {
  name: "",
  category: "Restaurant & Cafe",
  categoryId: "",
  address: "",
  phone: "",
  alternatePhone: "",
  email: "",
  description: "",
  since: String(CURRENT_YEAR),
  tags: [],
  detailFields: [],
  lat: "26.8467",
  lng: "80.9462",
  isVerified: true,
  isPremium: false,
  isClaimed: false,
  claimStatus: "unclaimed",
  ownerId: "",
  ownerName: "Verified Merchant",
  whatsapp: "",
  instagram: "",
  facebook: "",
  linkedin: "",
  website: "",
  businessHours: createDefaultBusinessHours(),
};

function makeId(prefix = "img") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeExistingImages(images) {
  if (!Array.isArray(images)) return [];
  return images
    .map((img) => {
      if (typeof img === "string") {
        const trimmed = img.trim();
        if (!trimmed) return null;
        return {
          id: makeId("ext"),
          type: "existing",
          url: trimmed,
          raw: new ImageFile({ fileId: "", fullUrl: trimmed, thumbUrl: trimmed }).toJson(),
        };
      }
      if (img && typeof img === "object") {
        const url = img.fullUrl || img.thumbUrl || "";
        if (!url) return null;
        return {
          id: img.fileId || makeId("ext"),
          type: "existing",
          url,
          raw: ImageFile.fromJson(img).toJson(),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function normalizeHoursForForm(businessHours = {}) {
  const defaults = createDefaultBusinessHours();
  if (!businessHours || typeof businessHours !== "object") return defaults;

  const result = { ...defaults };
  for (const day of WEEK_DAYS) {
    const matchKey = Object.keys(businessHours).find(
      (k) => k.toLowerCase() === day.toLowerCase()
    );
    if (matchKey && businessHours[matchKey]) {
      const parsed = DaySchedule.fromJson(businessHours[matchKey]);
      result[day] = parsed.toJson();
    }
  }
  return result;
}

function normalizeDetailsToFields(details = {}, detailsOrder = []) {
  if (!details || typeof details !== "object") return [];
  const orderedKeys = [
    ...(Array.isArray(detailsOrder) ? detailsOrder : []).filter((k) => k in details),
    ...Object.keys(details).filter(
      (k) => !(Array.isArray(detailsOrder) && detailsOrder.includes(k))
    ),
  ];
  return orderedKeys.map((key) => ({
    key,
    value: details[key] !== undefined && details[key] !== null ? String(details[key]) : "",
  }));
}

/**
 * Shared hook powering the unified ListingForm for both Create & Edit modes.
 * Aligned strictly with src/data/model/listingModel.js.
 * Defers all image uploads to Firebase Storage until the user submits the form.
 */
export function useListingForm(listingId = null) {
  const isEditMode = Boolean(listingId);
  const navigate = useNavigate();

  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [existingMeta, setExistingMeta] = useState(null);
  const [imageItems, setImageItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [uploadProgress, setUploadProgress] = useState(null); // { done, total }
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const objectUrlsRef = useRef(new Set());
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!listingId) {
      setFetching(false);
      setExistingMeta(null);
      setFormData(DEFAULT_FORM);
      setImageItems([]);
      return;
    }

    let cancelled = false;
    const loadListing = async () => {
      try {
        setFetching(true);
        setErrorMsg("");
        const res = await getListingById(listingId);
        const rawItem = res?.listing;
        if (!rawItem) throw new Error("Listing not found.");
        if (cancelled) return;

        const model = Listing.fromJson(rawItem);

        // Preserve read-only / internal fields so edits never wipe them
        setExistingMeta({
          contributionId: rawItem.contributionId || model.contributionId || "",
          addedBy: rawItem.addedBy || model.addedBy || "",
          verifiedBy: rawItem.verifiedBy || null,
          categoryId: model.categoryId || "",
          ownerId: model.ownerId || "",
          isClaimed: Boolean(model.isClaimed),
          claimStatus: model.claimStatus || (model.isClaimed ? "claimed" : "unclaimed"),
          reviews: model.reviews,
          ratingCount: model.ratingCount,
          rating: model.rating,
          likes: model.likes,
          views: model.views,
          ratingStats: model.ratingStats,
          factorAvgRatings: model.factorAvgRatings,
        });

        setFormData({
          name: rawItem.name || model.name || "",
          category: model.category || "Restaurant & Cafe",
          categoryId: model.categoryId || "",
          address: rawItem.address || model.address || "",
          phone: model.phone || "",
          alternatePhone: model.alternatePhone || "",
          email: model.email || "",
          description: model.description || "",
          since: String(model.since || CURRENT_YEAR),
          tags: Array.isArray(model.tags) ? model.tags : [],
          detailFields: normalizeDetailsToFields(model.details, model.detailsOrder),
          lat:
            rawItem.geo?.lat !== undefined
              ? String(model.geo.lat)
              : rawItem.lat !== undefined
              ? String(rawItem.lat)
              : "26.8467",
          lng:
            rawItem.geo?.lng !== undefined
              ? String(model.geo.lng)
              : rawItem.lng !== undefined
              ? String(rawItem.lng)
              : "80.9462",
          isVerified: Boolean(rawItem.verifiedBy || rawItem.isVerified),
          isPremium: Boolean(model.isPremium),
          isClaimed: Boolean(model.isClaimed),
          claimStatus: model.claimStatus || (model.isClaimed ? "claimed" : "unclaimed"),
          ownerId: model.ownerId || "",
          ownerName: rawItem.ownerName || model.ownerName || "Verified Merchant",
          whatsapp: model.social.whatsapp || rawItem.whatsapp || "",
          instagram: model.social.instagram || rawItem.instagram || "",
          facebook: model.social.facebook || rawItem.facebook || "",
          linkedin: model.social.linkedin || rawItem.linkedin || "",
          website: model.social.website || rawItem.website || "",
          businessHours: normalizeHoursForForm(rawItem.businessHours),
        });

        setImageItems(normalizeExistingImages(rawItem.images));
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

  const addImageFiles = (files) => {
    const fileList = Array.from(files || []).filter(Boolean);
    if (fileList.length === 0) return;

    const newItems = fileList.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(previewUrl);
      return {
        id: makeId("file"),
        type: "file",
        file,
        name: file.name,
        size: file.size,
        url: previewUrl,
      };
    });

    setImageItems((prev) => [...prev, ...newItems]);
  };

  const addImageUrl = (rawUrl) => {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return;
    setImageItems((prev) => [
      ...prev,
      {
        id: makeId("url"),
        type: "url",
        url: trimmed,
      },
    ]);
  };

  const removeImageItem = (id) => {
    setImageItems((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.type === "file" && target.url) {
        URL.revokeObjectURL(target.url);
        objectUrlsRef.current.delete(target.url);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  const setCoverImage = (id) => {
    setImageItems((prev) => {
      const index = prev.findIndex((img) => img.id === id);
      if (index <= 0) return prev;
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      copy.unshift(selected);
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    if (!formData.name.trim()) {
      setErrorMsg("Business name is required.");
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg("Primary phone number is required.");
      return;
    }
    if (!formData.address.trim()) {
      setErrorMsg("Full address is required.");
      return;
    }

    const latStr = String(formData.lat ?? "").trim();
    const lngStr = String(formData.lng ?? "").trim();
    let parsedLat = 0;
    let parsedLng = 0;

    if (latStr !== "") {
      parsedLat = Number(latStr);
      if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        setErrorMsg("Latitude must be a valid number between -90 and 90.");
        return;
      }
    }
    if (lngStr !== "") {
      parsedLng = Number(lngStr);
      if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
        setErrorMsg("Longitude must be a valid number between -180 and 180.");
        return;
      }
    }

    isSubmittingRef.current = true;
    try {
      setLoading(true);
      setErrorMsg("");

      const targetListingId = isEditMode ? listingId : generateListingId();
      const pendingFiles = imageItems.filter((item) => item.type === "file");

      if (pendingFiles.length > 0) {
        setUploadProgress({ done: 0, total: pendingFiles.length });
      }

      let doneCount = 0;
      const finalImages = await Promise.all(
        imageItems.map(async (item) => {
          if (item.type === "file") {
            const uploaded = await uploadSingleListingImage(item.file, targetListingId);
            doneCount += 1;
            setUploadProgress({ done: doneCount, total: pendingFiles.length });
            return ImageFile.fromJson(uploaded);
          }
          if (item.type === "existing") {
            return ImageFile.fromJson(item.raw);
          }
          return new ImageFile({
            fileId: "",
            fullUrl: item.url,
            thumbUrl: item.url,
          });
        })
      );

      setUploadProgress(null);

      // Build ordered details map + detailsOrder array
      const cleanDetailFields = (formData.detailFields || []).filter(
        (f) => f.key.trim() && f.value.trim()
      );
      const details = Object.fromEntries(
        cleanDetailFields.map((f) => [f.key.trim(), f.value.trim()])
      );
      const detailsOrder = cleanDetailFields.map((f) => f.key.trim());

      // Build exact Listing model payload
      const listingModel = new Listing({
        listingId: targetListingId,
        contributionId: existingMeta?.contributionId || "",
        name: formData.name.trim(),
        address: formData.address.trim(),
        description: formData.description.trim(),
        details,
        detailsOrder,
        geo: new Geo({
          lat: parsedLat,
          lng: parsedLng,
        }),
        phone: formData.phone.trim(),
        alternatePhone: formData.alternatePhone.trim(),
        email: formData.email.trim(),
        category: formData.category,
        categoryId: existingMeta?.categoryId || "",
        tags: (formData.tags || []).map((t) => t.trim()).filter(Boolean),
        addedBy: existingMeta?.addedBy || "",
        updatedBy: "",
        isClaimed: Boolean(existingMeta?.isClaimed),
        isPremium: Boolean(formData.isPremium),
        ownerId: existingMeta?.ownerId || "",
        ownerName: formData.ownerName.trim() || "Unknown",
        claimStatus: existingMeta?.claimStatus || "unclaimed",
        verifiedBy: formData.isVerified ? existingMeta?.verifiedBy || null : null,
        images: finalImages,
        reviews: existingMeta?.reviews ?? 0,
        ratingCount: existingMeta?.ratingCount ?? 0,
        rating: existingMeta?.rating ?? 0,
        since: Number(formData.since) || CURRENT_YEAR,
        likes: existingMeta?.likes ?? 0,
        views: existingMeta?.views ?? 0,
        social: {
          instagram: formData.instagram.trim(),
          facebook: formData.facebook.trim(),
          website: formData.website.trim(),
          linkedin: formData.linkedin.trim(),
          whatsapp: formData.whatsapp.trim(),
        },
        ratingStats: existingMeta?.ratingStats || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        factorAvgRatings: existingMeta?.factorAvgRatings || {
          behaviour: 0,
          quality: 0,
          value: 0,
        },
        businessHours: Object.fromEntries(
          Object.entries(formData.businessHours || {}).map(([day, val]) => [
            day,
            DaySchedule.fromJson(val),
          ])
        ),
      });

      const payload = {
        ...listingModel.toJson(),
        isVerified: Boolean(formData.isVerified),
      };

      const res = isEditMode
        ? await updateListing(listingId, payload)
        : await createListing(payload, targetListingId);

      if (res?.success) {
        setSuccessMsg(
          isEditMode
            ? "Business listing updated successfully!"
            : "Business listing created and published!"
        );
        setTimeout(() => {
          navigate("/admin/listings");
        }, 1100);
      }
    } catch (err) {
      console.error(isEditMode ? "Update error:" : "Creation error:", err);
      setErrorMsg(
        err.message ||
          (isEditMode ? "Failed to update listing." : "Failed to create listing.")
      );
    } finally {
      isSubmittingRef.current = false;
      setUploadProgress(null);
      setLoading(false);
    }
  };

  return {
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
    setErrorMsg,
    successMsg,
    handleSubmit,
  };
}

export default useListingForm;
