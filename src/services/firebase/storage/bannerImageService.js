import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../../../firebase/firebaseConfig";
import { fileToOptimizedDataUrl } from "../../storage.service";

/**
 * Uploads a banner image to Firebase Storage under banners/ directory.
 * Supports fallback to optimized data URL if storage rules block direct upload.
 *
 * @param {File} file - Image file to upload
 * @param {Object} [options] - Options like target (desktop/mobile) and category
 * @returns {Promise<string>} Download URL or fallback data URL
 */
export async function uploadBannerImage(file, options = {}) {
  if (!file) throw new Error("No file provided for banner upload.");

  const category = options.category || "general";
  const target = options.target || "desktop";
  const sanitizedName = (file.name || "banner").replace(/[^a-zA-Z0-9.-]/g, "_");
  const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${sanitizedName}`;
  const storageRef = ref(storage, `banners/${category}/${target}/${uniqueName}`);

  return new Promise((resolve, reject) => {
    try {
      const uploadTask = uploadBytesResumable(storageRef, file, {
        contentType: file.type || "image/jpeg",
      });

      uploadTask.on(
        "state_changed",
        null,
        async (err) => {
          const isUnauthorized =
            err?.code === "storage/unauthorized" ||
            err?.message?.includes("unauthorized") ||
            err?.message?.includes("User does not have permission");

          if (isUnauthorized) {
            console.warn(
              "⚠️ Firebase Storage permission denied. Using optimized fallback."
            );
            try {
              const fallbackUrl = await fileToOptimizedDataUrl(file);
              resolve(fallbackUrl);
            } catch (fallbackErr) {
              reject(fallbackErr);
            }
            return;
          }
          reject(err);
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadUrl);
          } catch (e) {
            reject(e);
          }
        }
      );
    } catch (err) {
      reject(err);
    }
  });
}
