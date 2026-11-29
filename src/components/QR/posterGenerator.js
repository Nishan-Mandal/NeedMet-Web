import QRCode from "qrcode";
import html2canvas from "html2canvas";
import { generateSlug } from "../../utils/slugify.js";

/**
 * Build the public links-modal URL encoded inside a listing's main QR code.
 */
export function getListingPosterUrl(listing) {
  const listingId = listing?.listingId || listing?.id;
  const slug = generateSlug(listing?.name);
  const baseUrl =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : "https://needmet.in";

  return listingId
    ? `${baseUrl}/listing/${listingId}/${slug}?show=links_modal`
    : baseUrl;
}

/**
 * Generate a high-resolution PNG data URL for a listing's main QR code.
 */
export async function generateMainQrDataUrl(listing) {
  const url = getListingPosterUrl(listing);
  return QRCode.toDataURL(url, {
    width: 1000,
    margin: 1,
    errorCorrectionLevel: "H",
  });
}

/**
 * Derive a clean download filename for a listing poster.
 */
export function getPosterFilename(listing) {
  const slug = generateSlug(listing?.name);
  const fallback = listing?.id || listing?.listingId || "listing";
  return `${slug || fallback}-poster.png`;
}

/**
 * Wait until all <img> elements inside a container are loaded and decoded.
 */
async function waitForImages(root) {
  const imgs = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return typeof img.decode === "function"
          ? img.decode().catch(() => {})
          : Promise.resolve();
      }
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
    })
  );
}

/**
 * Clone a rendered poster DOM node offscreen at 768x1152 and render it to a PNG Blob.
 */
export async function capturePosterElement(sourceElement) {
  if (!sourceElement) {
    throw new Error("Poster element not found for capture.");
  }

  const container = document.createElement("div");
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: -9999px;
    width: 768px;
    height: auto;
    z-index: -1;
    background: #ffffff;
    pointer-events: none;
  `;

  const clone = sourceElement.cloneNode(true);
  clone.style.transform = "none";
  clone.style.width = "768px";
  clone.style.minHeight = "1152px";
  clone.style.overflow = "visible";

  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r))
    );
    await waitForImages(clone);

    const actualWidth = clone.scrollWidth || 768;
    const actualHeight = clone.scrollHeight || 1152;

    const canvas = await html2canvas(clone, {
      scale: 3,
      useCORS: true,
      backgroundColor: "#ffffff",
      width: actualWidth,
      height: actualHeight,
      windowWidth: actualWidth,
      windowHeight: actualHeight,
      scrollX: 0,
      scrollY: 0,
    });

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) {
      throw new Error("Failed to encode poster PNG.");
    }
    return blob;
  } finally {
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }
}

/**
 * Trigger a browser download for a Blob.
 */
export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
