import {
  collection,
  query,
  where,
  getDocs, 
  setDoc, 
  getDoc, 
  doc, 
  updateDoc, 
  serverTimestamp,
} from "firebase/firestore";
import { UserModel } from "../../../data/model/userModel";
import { firestore } from "../../../firebase/firebaseConfig";

const ADMIN_ROLES = new Set(["admin", "superadmin", "salesadmin"]);
const STAFF_ROLES = new Set(["admin", "superadmin", "salesadmin", "sales", "staff"]);

export const isAdminUser = (userData) => {
  if (!userData) return false;
  const role = String(userData.role || "").toLowerCase();
  return ADMIN_ROLES.has(role) || userData.isAdmin === true;
};

export const isStaffUser = (userData) => {
  if (!userData) return false;
  const role = String(userData.role || "").toLowerCase();
  return isAdminUser(userData) || STAFF_ROLES.has(role) || userData.isSalesAdmin === true;
};

export const getUserByUid = async (uid) => {
  if (!uid) return null;
  const docSnap = await getDoc(doc(firestore, "users", uid));
  if (!docSnap.exists()) {
    return null;
  }
  return UserModel.fromFirestore(docSnap);
};

export const getUserByPhone = async (phone) => {
  const q = query(
    collection(firestore, "users"),
    where("phone", "==", phone)
  );

  const snapshot = await getDocs(q);

  if (snapshot.size > 1) {
    console.error(`Data integrity issue: ${snapshot.size} users found with same phone: ${phone}`);
  }

  if (snapshot.empty) {
    return null;
  }

  const docSnap = snapshot.docs[0];

  return UserModel.fromFirestore(docSnap);
};

export const saveUserData = async (user, name, phone) => {
  const userRef = doc(firestore, "users", user.uid);

  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    const userModel = new UserModel({
      userId: user.uid,
      name,
      phone,
      role: "customer",
      kudos: 0,
      fcmToken: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      plans: [],
    });

    await setDoc(userRef, userModel.toFirestore());
  }
};