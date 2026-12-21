import { firestore } from "../../../../firebase/firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
  limit,
  serverTimestamp,
  addDoc,
} from "firebase/firestore";
import { Banner } from "../../../../data/model/HomeModel";

/**
 * Service to manage Home Banners inside the active Firestore `home` document (`banners` array).
 */

export async function getHomeBanners() {
  const homeRef = collection(firestore, "home");

  const activeQuery = query(homeRef, where("active", "==", true), limit(1));
  let snapshot = await getDocs(activeQuery);

  if (snapshot.empty) {
    const anyQuery = query(homeRef, limit(1));
    snapshot = await getDocs(anyQuery);
  }

  if (snapshot.empty) {
    const newDocRef = await addDoc(homeRef, {
      active: true,
      banners: [],
      categories: [],
      listings: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      docId: newDocRef.id,
      banners: [],
    };
  }

  const docSnap = snapshot.docs[0];
  const data = docSnap.data();

  const banners = (Array.isArray(data.banners) ? data.banners : [])
    .map((item, index) => {
      const b = Banner.fromJson(item);
      if (!b.id) b.id = item.id || `banner_${Date.now()}_${index}`;
      if (typeof item.order !== "number") b.order = index;
      return b;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return {
    docId: docSnap.id,
    banners,
  };
}

export async function saveHomeBanners({ docId, items }) {
  if (!docId) {
    throw new Error("Missing Home document ID");
  }

  const nowIso = new Date().toISOString();
  const serialized = items.map((item, index) => {
    const mobile = (item.imageUrl || item.image || "").trim();
    const desktop = (item.webUrl || item.weburl || "").trim();
    const redirect = (item.route || item.redirectUrl || "").trim();
    const title = (item.title || item.name || item.label || "").trim();
    const isActive =
      item.isActive !== undefined
        ? item.isActive
        : item.active !== undefined
        ? item.active
        : true;
    const order = typeof item.order === "number" ? item.order : index;
    const id =
      item.id || `b_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`;

    return {
      id,
      title,
      imageUrl: mobile,
      image: mobile,
      webUrl: desktop,
      weburl: desktop,
      route: redirect,
      redirectUrl: redirect,
      isActive: Boolean(isActive),
      order: Number(order),
      updatedAt: nowIso,
      createdAt: item.createdAt || nowIso,
    };
  });

  const targetDoc = doc(firestore, "home", docId);
  await updateDoc(targetDoc, {
    banners: serialized,
    updatedAt: serverTimestamp(),
  });

  return serialized;
}

export async function toggleHomeBannerStatus({ docId, items, bannerId, newStatus }) {
  const updated = items.map((b) =>
    b.id === bannerId ? { ...b, isActive: newStatus } : b
  );
  return await saveHomeBanners({ docId, items: updated });
}

export async function reorderHomeBanners({ docId, items }) {
  const indexed = items.map((item, index) => ({
    ...item,
    order: index,
  }));
  return await saveHomeBanners({ docId, items: indexed });
}

export async function deleteHomeBanner({ docId, items, bannerId }) {
  const filtered = items
    .filter((b) => b.id !== bannerId)
    .map((item, index) => ({
      ...item,
      order: index,
    }));
  return await saveHomeBanners({ docId, items: filtered });
}

export default {
  getHomeBanners,
  saveHomeBanners,
  toggleHomeBannerStatus,
  reorderHomeBanners,
  deleteHomeBanner,
};
