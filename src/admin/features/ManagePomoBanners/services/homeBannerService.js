import { firestore } from "../../../../firebase/firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  runTransaction,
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

function normalizeBannersArray(rawBanners) {
  return (Array.isArray(rawBanners) ? rawBanners : [])
    .filter((item) => item && typeof item === "object")
    .map((item, index) => {
      const b = Banner.fromJson(item);
      if (!b.id) b.id = item.id || `banner_${Date.now()}_${index}`;
      if (typeof item.order !== "number") b.order = index;
      return b;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function serializeBannersArray(items) {
  const nowIso = new Date().toISOString();
  return items.map((item, index) => {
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
}

async function mutateBannersInTransaction({ docId, mutate }) {
  if (!docId) {
    throw new Error("Missing Home document ID");
  }

  const targetDoc = doc(firestore, "home", docId);
  return await runTransaction(firestore, async (tx) => {
    const snap = await tx.get(targetDoc);
    if (!snap.exists()) {
      throw new Error("Home document not found.");
    }
    const current = normalizeBannersArray(snap.data()?.banners);
    const next = mutate(current);
    const serialized = serializeBannersArray(next);
    tx.update(targetDoc, {
      banners: serialized,
      updatedAt: serverTimestamp(),
    });
    return serialized;
  });
}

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

  return {
    docId: docSnap.id,
    banners: normalizeBannersArray(data.banners),
  };
}

export async function saveHomeBanners({ docId, items }) {
  return await mutateBannersInTransaction({
    docId,
    mutate: () => items,
  });
}

export async function toggleHomeBannerStatus({ docId, bannerId, newStatus }) {
  return await mutateBannersInTransaction({
    docId,
    mutate: (current) =>
      current.map((b) =>
        b.id === bannerId ? { ...b, isActive: Boolean(newStatus) } : b
      ),
  });
}

export async function reorderHomeBanners({ docId, items }) {
  return await mutateBannersInTransaction({
    docId,
    mutate: (current) => {
      const currentById = new Map(current.map((b) => [b.id, b]));
      const ordered = [];
      for (const item of items) {
        const match = currentById.get(item.id);
        if (match) {
          ordered.push(match);
          currentById.delete(item.id);
        }
      }
      for (const remaining of currentById.values()) {
        ordered.push(remaining);
      }
      return ordered.map((item, index) => ({
        ...item,
        order: index,
      }));
    },
  });
}

export async function deleteHomeBanner({ docId, bannerId }) {
  return await mutateBannersInTransaction({
    docId,
    mutate: (current) =>
      current
        .filter((b) => b.id !== bannerId)
        .map((item, index) => ({
          ...item,
          order: index,
        })),
  });
}

export default {
  getHomeBanners,
  saveHomeBanners,
  toggleHomeBannerStatus,
  reorderHomeBanners,
  deleteHomeBanner,
};
