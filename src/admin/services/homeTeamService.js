import { firestore } from "../../firebase/firebaseConfig";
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
import { TeamMember } from "../../data/model/HomeModel";

/**
 * Service to manage the `team` array inside the active Firestore `home` document.
 */

/**
 * Fetch the active Home document from Firestore, with fallback to the first document.
 */
export async function getHomeTeamMembers() {
  try {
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

    const team = (Array.isArray(data.team) ? data.team : []).map((item, index) => {
      const member = TeamMember.fromJson(item);
      if (!member.id) member.id = item.id || `team_${Date.now()}_${index}`;
      if (typeof item.order !== "number") member.order = index;
      return member;
    });

    return {
      docId: docSnap.id,
      team,
    };
  } catch (error) {
    console.error("Error fetching home document for team:", error);
    throw error;
  }
}

/**
 * Persist an updated `team` array into the active Home document without modifying other fields.
 *
 * @param {Object} params
 * @param {string} params.docId - Home document ID
 * @param {Array<TeamMember | Object>} params.items - List of team members to save
 */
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

/**
 * Toggle active status of a team member and save immediately.
 */
export async function toggleTeamMemberStatus({ docId, items, memberId, newStatus }) {
  const updated = items.map((m) => (m.id === memberId ? { ...m, isActive: newStatus } : m));
  return await saveTeamMembers({ docId, items: updated });
}

/**
 * Reorder team members and persist new ordering.
 */
export async function reorderTeamMembers({ docId, items }) {
  const indexed = items.map((item, index) => ({
    ...item,
    order: index,
  }));
  return await saveTeamMembers({ docId, items: indexed });
}

/**
 * Delete a team member by ID and re-index remaining items.
 */
export async function deleteTeamMember({ docId, items, memberId }) {
  const filtered = items
    .filter((m) => m.id !== memberId)
    .map((item, index) => ({
      ...item,
      order: index,
    }));
  return await saveTeamMembers({ docId, items: filtered });
}
