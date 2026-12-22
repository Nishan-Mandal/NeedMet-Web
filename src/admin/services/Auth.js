import { auth } from "../../firebase/firebaseConfig";
import { getUserByUid, isAdminUser } from "../../services/firebase/firestore/userService";

/**
 * Verify admin session directly from Firebase Auth + Firestore `users/{uid}`.
 */
export const verifyAdminSession = async () => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No active authenticated session. Please sign in.");
  }

  const userData = await getUserByUid(user.uid);
  if (!isAdminUser(userData)) {
    throw new Error("Forbidden: Admin privileges required.");
  }

  return {
    success: true,
    user: {
      uid: user.uid,
      phone: userData.phone || user.phoneNumber || null,
      role: userData.role || "admin",
    },
  };
};

export default {
  verifyAdminSession,
};
