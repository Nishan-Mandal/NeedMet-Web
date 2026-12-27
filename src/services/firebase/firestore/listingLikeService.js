import { firestore } from "../../../firebase/firebaseConfig";
import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";

const COLLECTION_NAME = "listings";

/**
 * Checks whether a specific user has liked a listing.
 * Reads `listings/{listingId}/likedBy/{userId}` (shared with the Flutter app).
 */
export const checkUserListingLike = async (listingId, userId) => {
  if (!listingId || listingId === "preview-listing" || !userId) return false;

  try {
    const likeDocRef = doc(firestore, COLLECTION_NAME, listingId, "likedBy", userId);
    const snap = await getDoc(likeDocRef);
    return snap.exists();
  } catch (error) {
    console.error("Error checking listing like status:", error);
    return false;
  }
};

/**
 * Atomically toggles like status for an authenticated user.
 * Updates both `listings/{listingId}/likedBy/{userId}` (using the Flutter app's
 * `{ userId, createdAt }` schema) and the integer `likes` count on the parent doc.
 */
export const toggleListingLike = async ({ listingId, userId }) => {
  if (!listingId || listingId === "preview-listing") {
    throw new Error("A valid listing ID is required to like a listing.");
  }
  if (!userId) {
    throw new Error("You must be logged in to like this listing.");
  }

  const listingRef = doc(firestore, COLLECTION_NAME, listingId);
  const likeDocRef = doc(firestore, COLLECTION_NAME, listingId, "likedBy", userId);

  return await runTransaction(firestore, async (transaction) => {
    const [listingSnap, likeSnap] = await Promise.all([
      transaction.get(listingRef),
      transaction.get(likeDocRef),
    ]);

    if (!listingSnap.exists()) {
      throw new Error("Listing does not exist.");
    }

    const rawLikes = listingSnap.data()?.likes;
    const currentLikes =
      typeof rawLikes === "number" && Number.isFinite(rawLikes) && rawLikes >= 0
        ? Math.trunc(rawLikes)
        : 0;
    const isCurrentlyLiked = likeSnap.exists();

    if (isCurrentlyLiked) {
      transaction.delete(likeDocRef);
      const nextLikes = Math.max(0, currentLikes - 1);
      transaction.update(listingRef, { likes: nextLikes });
      return { liked: false, likes: nextLikes };
    }

    transaction.set(likeDocRef, {
      userId,
      createdAt: serverTimestamp(),
    });
    const nextLikes = currentLikes + 1;
    transaction.update(listingRef, { likes: nextLikes });
    return { liked: true, likes: nextLikes };
  });
};
