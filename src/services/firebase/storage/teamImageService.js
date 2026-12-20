import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { storage } from "../../../firebase/firebaseConfig";
import { compressImage } from "../../../utils/imageCompression";

/**
 * Compresses a team member photo to WebP using the existing image compression
 * utility and uploads it to Firebase Storage under `home/team/`.
 *
 * @param {File} file - The raw image file selected by the admin
 * @returns {Promise<string>} Public Firebase Storage download URL
 */
export async function uploadTeamMemberPhoto(file) {
  if (!file) {
    throw new Error("No image file provided.");
  }

  const fileId = uuidv4();

  const compressedPhoto = await compressImage(file, {
    maxSizeMB: 0.15,
    maxWidthOrHeight: 600,
    fileType: "image/webp",
    initialQuality: 0.82,
  });

  const storageRef = ref(storage, `home/team/${fileId}.webp`);
  await uploadBytes(storageRef, compressedPhoto, { contentType: "image/webp" });

  return await getDownloadURL(storageRef);
}
