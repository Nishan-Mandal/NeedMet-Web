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
import { TeamMember } from "../../../../data/model/HomeModel";

/**
 * Service to manage the `team` array inside the active Firestore `home` document.
 * Fields: id, name, designation, photo, isActive, order.
 */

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

  const team = (Array.isArray(data.team) ? data.team : [])
    .map((item, index) => {
      const member = TeamMember.fromJson(item);
      if (!member.id) member.id = item.id || `team_${Date.now()}_${index}`;
      if (typeof item.order !== "number") member.order = index;
      return member;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return {
    docId: docSnap.id,
    team,
  };
}

export async function saveTeamMembers({ docId, items }) {
  if (!docId) {
    throw new Error("Missing Home document ID");
  }

  const nowIso = new Date().toISOString();
  const serialized = items.map((item, index) => {
    const id =
      item.id || `team_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`;
    const isActive =
      item.isActive !== undefined
        ? item.isActive
        : item.active !== undefined
        ? item.active
        : true;
    const order = typeof item.order === "number" ? item.order : index;

    return {
      id,
      name: (item.name || "").trim(),
      designation: (item.designation || "").trim(),
      photo: (item.photo || item.photoUrl || item.imageUrl || "").trim(),
      isActive: Boolean(isActive),
      order: Number(order),
      updatedAt: nowIso,
      createdAt: item.createdAt || nowIso,
    };
  });

  const targetDoc = doc(firestore, "home", docId);
  await updateDoc(targetDoc, {
    team: serialized,
    updatedAt: serverTimestamp(),
  });

  return serialized.map((item) => TeamMember.fromJson(item));
}

export async function toggleTeamMemberStatus({ docId, items, memberId, newStatus }) {
  const updated = items.map((m) => (m.id === memberId ? { ...m, isActive: newStatus } : m));
  return await saveTeamMembers({ docId, items: updated });
}

export async function reorderTeamMembers({ docId, items }) {
  const indexed = items.map((item, index) => ({
    ...item,
    order: index,
  }));
  return await saveTeamMembers({ docId, items: indexed });
}

export async function deleteTeamMember({ docId, items, memberId }) {
  const filtered = items
    .filter((m) => m.id !== memberId)
    .map((item, index) => ({
      ...item,
      order: index,
    }));
  return await saveTeamMembers({ docId, items: filtered });
}
