import { auth, firestore } from "../../../../firebase/firebaseConfig";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  limit,
  startAfter,
  serverTimestamp,
} from "firebase/firestore";
import { apiRequest, isApiConfigured } from "../../../services/apiClient";

export const getListings = async ({
  page = 1,
  limit: pageSize = 20,
  search = "",
  category = "",
  status = "all",
} = {}) => {
  if (isApiConfigured) {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
        search,
        category,
        status,
      });
      return await apiRequest(`/listings?${params.toString()}`, { method: "GET" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const snap = await getDocs(query(collection(firestore, "listings"), limit(200)));
    let listings = snap.docs
      .map((d) => ({ id: d.id, listingId: d.id, ...d.data() }))
      .filter((l) => !l.isDeleted);

    if (category) {
      listings = listings.filter((l) => l.category === category);
    }
    if (status === "verified") {
      listings = listings.filter((l) => Boolean(l.verifiedBy));
    } else if (status === "unverified") {
      listings = listings.filter((l) => !l.verifiedBy);
    } else if (status === "claimed") {
      listings = listings.filter((l) => Boolean(l.isClaimed));
    }

    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      listings = listings.filter(
        (l) =>
          (l.name && l.name.toLowerCase().includes(s)) ||
          (l.phone && l.phone.includes(s)) ||
          (l.address && l.address.toLowerCase().includes(s)) ||
          (l.category && l.category.toLowerCase().includes(s))
      );
    }

    const total = listings.length;
    const startIndex = (page - 1) * pageSize;
    const paginated = listings.slice(startIndex, startIndex + pageSize);

    return {
      success: true,
      listings: paginated,
      pagination: {
        total,
        page,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  } catch (err) {
    console.error("Error loading listings from Firestore:", err);
    throw err;
  }
};

export const getAllListingsForExport = async ({
  search = "",
  category = "",
  status = "all",
  maxDocs = 2000,
} = {}) => {
  if (isApiConfigured) {
    try {
      const all = [];
      let currentPage = 1;
      let totalPages = 1;
      const batchSize = 200;

      while (currentPage <= totalPages && currentPage <= 50) {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(batchSize),
          search,
          category,
          status,
        });
        const res = await apiRequest(`/listings?${params.toString()}`, { method: "GET" });
        const batch = Array.isArray(res?.listings) ? res.listings : [];
        all.push(...batch);
        totalPages = Number(res?.pagination?.totalPages) || 1;
        if (batch.length < batchSize) break;
        currentPage += 1;
      }

      return { success: true, listings: all };
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const batchSize = 250;
    const rawDocs = [];
    let lastDoc = null;

    while (rawDocs.length < maxDocs) {
      const remaining = maxDocs - rawDocs.length;
      const currentLimit = Math.min(batchSize, remaining);
      const q = lastDoc
        ? query(collection(firestore, "listings"), startAfter(lastDoc), limit(currentLimit))
        : query(collection(firestore, "listings"), limit(currentLimit));
      const snap = await getDocs(q);
      if (snap.empty) break;

      rawDocs.push(...snap.docs);
      lastDoc = snap.docs[snap.docs.length - 1];
      if (snap.docs.length < currentLimit) break;
    }

    let listings = rawDocs
      .map((d) => ({ id: d.id, listingId: d.id, ...d.data() }))
      .filter((l) => !l.isDeleted);

    if (category) {
      listings = listings.filter((l) => l.category === category);
    }
    if (status === "verified") {
      listings = listings.filter((l) => Boolean(l.verifiedBy));
    } else if (status === "unverified") {
      listings = listings.filter((l) => !l.verifiedBy);
    } else if (status === "claimed") {
      listings = listings.filter((l) => Boolean(l.isClaimed));
    }

    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      listings = listings.filter(
        (l) =>
          (l.name && l.name.toLowerCase().includes(s)) ||
          (l.phone && l.phone.includes(s)) ||
          (l.address && l.address.toLowerCase().includes(s)) ||
          (l.category && l.category.toLowerCase().includes(s))
      );
    }

    return { success: true, listings };
  } catch (err) {
    console.error("Error exporting listings from Firestore:", err);
    throw err;
  }
};

export const generateListingId = () => doc(collection(firestore, "listings")).id;

export const createListing = async (listingData, customId = null) => {
  if (isApiConfigured) {
    try {
      return await apiRequest("/listings", {
        method: "POST",
        body: JSON.stringify(listingData),
      });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const docRef = customId
      ? doc(firestore, "listings", customId)
      : doc(collection(firestore, "listings"));
    const uid = auth.currentUser?.uid || "admin";
    const { isVerified, ...rest } = listingData;
    const payload = {
      ...rest,
      listingId: docRef.id,
      verifiedBy: isVerified ? uid : null,
      addedBy: listingData.addedBy || uid,
      updatedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(docRef, payload);
    return { success: true, listingId: docRef.id, listing: payload };
  } catch (err) {
    console.error("Error creating listing in Firestore:", err);
    throw err;
  }
};

export const getListingById = async (id) => {
  if (isApiConfigured) {
    try {
      return await apiRequest(`/listings/${id}`, { method: "GET" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const docRef = doc(firestore, "listings", id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      throw new Error("Listing not found.");
    }
    return {
      success: true,
      listing: { id: snap.id, listingId: snap.id, ...snap.data() },
    };
  } catch (err) {
    console.error("Error loading listing by ID from Firestore:", err);
    throw err;
  }
};

export const updateListing = async (id, listingData) => {
  if (isApiConfigured) {
    try {
      return await apiRequest(`/listings/${id}`, {
        method: "PUT",
        body: JSON.stringify(listingData),
      });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const docRef = doc(firestore, "listings", id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      throw new Error("Listing not found.");
    }
    const existing = snap.data() || {};
    const uid = auth.currentUser?.uid || "admin";

    const { isVerified, ...rest } = listingData;
    const payload = {
      ...rest,
      listingId: id,
      verifiedBy: isVerified ? existing.verifiedBy || uid : null,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };

    await updateDoc(docRef, payload);
    return { success: true, listingId: id, listing: { id, ...existing, ...payload } };
  } catch (err) {
    console.error("Error updating listing in Firestore:", err);
    throw err;
  }
};

export const toggleVerifyListing = async (id) => {
  if (isApiConfigured) {
    try {
      return await apiRequest(`/listings/${id}/verify`, { method: "PATCH" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const docRef = doc(firestore, "listings", id);
    const snap = await getDoc(docRef);
    const isVerified = Boolean(snap.data()?.verifiedBy);
    const nextVerifiedBy = isVerified ? null : auth.currentUser?.uid || "admin";
    await updateDoc(docRef, { verifiedBy: nextVerifiedBy, updatedAt: serverTimestamp() });
    return {
      success: true,
      isVerified: !isVerified,
      message: isVerified ? "Listing unverified." : "Listing verified successfully.",
    };
  } catch (err) {
    console.error("Error toggling verification in Firestore:", err);
    throw err;
  }
};

export const deleteListing = async (id) => {
  if (isApiConfigured) {
    try {
      return await apiRequest(`/listings/${id}`, { method: "DELETE" });
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  try {
    const docRef = doc(firestore, "listings", id);
    await updateDoc(docRef, { isDeleted: true, updatedAt: serverTimestamp() });
    return { success: true, message: "Listing archived successfully." };
  } catch (err) {
    console.error("Error archiving listing in Firestore:", err);
    throw err;
  }
};

export default {
  generateListingId,
  getListings,
  getAllListingsForExport,
  getListingById,
  createListing,
  updateListing,
  toggleVerifyListing,
  deleteListing,
};
