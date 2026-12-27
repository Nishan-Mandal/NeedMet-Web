import { firestore } from "../../../../firebase/firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  runTransaction,
  query,
  where,
  limit,
  serverTimestamp,
  addDoc,
} from "firebase/firestore";
import { TeamMember } from "../../../../data/model/HomeModel";

/**
 * Service to manage the `team` array inside the active Firestore `home` document.
 * Fields: id, name, designation, photo, isActive, order.
 */

function notifyHomeChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("needmet:home_changed"));
  }
}

function toRawArray(value) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return [];
}

function normalizeTeamArray(rawTeam) {
  const seenIds = new Set();
  return toRawArray(rawTeam)
    .filter((item) => item && typeof item === "object")
    .map((item, index) => {
      const member = TeamMember.fromJson(item);
      let id = String(member.id || item.id || "").trim();
      if (!id || seenIds.has(id)) {
        id = `team_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`;
      }
      seenIds.add(id);
      member.id = id;

      const parsedOrder = Number(item.order);
      member.order = Number.isFinite(parsedOrder) ? parsedOrder : index;
      return member;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function serializeTeamArray(items) {
  const nowIso = new Date().toISOString();
  const seenIds = new Set();
  return items.map((item, index) => {
    let id = String(item.id || "").trim();
    if (!id || seenIds.has(id)) {
      id = `team_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`;
    }
    seenIds.add(id);

    const isActive =
      item.isActive !== undefined
        ? item.isActive
        : item.active !== undefined
        ? item.active
        : true;
    const parsedOrder = Number(item.order);
    const order = Number.isFinite(parsedOrder) ? parsedOrder : index;

    return {
      id,
      name: (item.name || "").trim(),
      designation: (item.designation || "").trim(),
      photo: (item.photo || item.photoUrl || item.imageUrl || "").trim(),
      isActive: isActive !== false,
      order,
      updatedAt: nowIso,
      createdAt: item.createdAt || nowIso,
    };
  });
}

export async function getHomeTeamMembers() {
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
      promoBanners: [],
      posters: [],
      categories: [],
      listings: [],
      team: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      docId: newDocRef.id,
      team: [],
    };
  }

  const docSnap = snapshot.docs[0];
  const data = docSnap.data();

  return {
    docId: docSnap.id,
    team: normalizeTeamArray(data.team),
  };
}

export async function saveTeamMembers({ docId, items }) {
  if (!docId) {
    throw new Error("Missing Home document ID");
  }

  const serialized = serializeTeamArray(items);
  const targetDoc = doc(firestore, "home", docId);
  await updateDoc(targetDoc, {
    team: serialized,
    updatedAt: serverTimestamp(),
  });

  notifyHomeChanged();
  return serialized.map((item) => TeamMember.fromJson(item));
}

async function mutateTeamInTransaction({ docId, mutate }) {
  if (!docId) {
    throw new Error("Missing Home document ID");
  }

  const targetDoc = doc(firestore, "home", docId);
  const serialized = await runTransaction(firestore, async (tx) => {
    const snap = await tx.get(targetDoc);
    if (!snap.exists()) {
      throw new Error("Home document not found.");
    }
    const current = normalizeTeamArray(snap.data()?.team);
    const next = mutate(current);
    const payload = serializeTeamArray(next);
    tx.update(targetDoc, {
      team: payload,
      updatedAt: serverTimestamp(),
    });
    return payload;
  });

  notifyHomeChanged();
  return serialized.map((item) => TeamMember.fromJson(item));
}

export async function addTeamMember({ docId, member }) {
  const newId = `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  return await mutateTeamInTransaction({
    docId,
    mutate: (current) => [
      ...current,
      {
        ...member,
        id: newId,
        order: current.length,
      },
    ],
  });
}

export async function updateTeamMember({ docId, memberId, updates }) {
  return await mutateTeamInTransaction({
    docId,
    mutate: (current) => {
      const exists = current.some((m) => m.id === memberId);
      if (!exists) {
        throw new Error("Team member no longer exists. Please refresh and try again.");
      }
      return current.map((m) => (m.id === memberId ? { ...m, ...updates, id: m.id } : m));
    },
  });
}

export async function toggleTeamMemberStatus({ docId, memberId, newStatus }) {
  return await mutateTeamInTransaction({
    docId,
    mutate: (current) =>
      current.map((m) => (m.id === memberId ? { ...m, isActive: Boolean(newStatus) } : m)),
  });
}

export async function reorderTeamMembers({ docId, items }) {
  const indexed = items.map((item, index) => ({
    ...item,
    order: index,
  }));
  return await saveTeamMembers({ docId, items: indexed });
}

export async function deleteTeamMember({ docId, memberId }) {
  return await mutateTeamInTransaction({
    docId,
    mutate: (current) =>
      current
        .filter((m) => m.id !== memberId)
        .map((item, index) => ({
          ...item,
          order: index,
        })),
  });
}
