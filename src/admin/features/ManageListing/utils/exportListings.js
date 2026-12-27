import { generateSlug } from "../../../../utils/slugify";
import { TimeSlot } from "../../../../data/model/listingModel";

const WEEK_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const SHORT_DAY = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export const LISTING_EXPORT_HEADERS = [
  "Listing ID",
  "Business Name",
  "Category",
  "Status",
  "Claimed",
  "Claim Status",
  "Premium",
  "Owner Name",
  "Phone",
  "Alternate Phone",
  "Email",
  "WhatsApp",
  "Website",
  "Instagram",
  "Facebook",
  "LinkedIn",
  "Address",
  "Latitude",
  "Longitude",
  "Google Maps Link",
  "Description",
  "Opening Hours",
  "Tags",
  "Additional Details",
  "Rating",
  "Rating Count",
  "Reviews",
  "Views",
  "Likes",
  "In Business Since",
  "Images Count",
  "Cover Image URL",
  "Live Listing URL",
  "Added By",
  "Verified By",
  "Created At",
  "Updated At",
];

const SAFE_PHONE_RE = /^\+?[0-9\s()-]{6,}$/;
const SAFE_NUMBER_RE = /^[+-]?\d+(\.\d+)?$/;

function sanitizeSpreadsheetCell(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return value;
  const str = String(value);
  // Mitigate spreadsheet formula injection for untrusted text
  if (/^[=@\t\r]/.test(str)) {
    return `'${str}`;
  }
  if (/^[+-]/.test(str)) {
    const trimmed = str.trim();
    if (!SAFE_NUMBER_RE.test(trimmed) && !SAFE_PHONE_RE.test(trimmed)) {
      return `'${str}`;
    }
  }
  return str;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  const str = String(sanitizeSpreadsheetCell(value));
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toDateObj(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value?.toDate === "function") {
    const d = value.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  if (typeof value?.seconds === "number") {
    return new Date(value.seconds * 1000);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateTime(value) {
  const date = toDateObj(value);
  if (!date) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function extractGeo(geo) {
  if (!geo) return { lat: "", lng: "" };
  const lat = geo.latitude ?? geo.lat;
  const lng = geo.longitude ?? geo.lng;
  const latNum = typeof lat === "number" ? lat : Number(lat);
  const lngNum = typeof lng === "number" ? lng : Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || (latNum === 0 && lngNum === 0)) {
    return { lat: "", lng: "" };
  }
  return { lat: latNum, lng: lngNum };
}

function getSocialValue(listing, keys = []) {
  const social = listing?.social || {};
  for (const key of keys) {
    const val = social[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function formatBusinessHours(businessHours) {
  if (!businessHours || typeof businessHours !== "object") return "";
  const entries = WEEK_ORDER.map((day) => {
    const raw =
      businessHours[day] ||
      businessHours[day.toLowerCase()] ||
      Object.entries(businessHours).find(
        ([k]) => k.toLowerCase() === day.toLowerCase() || k.toLowerCase().startsWith(day.toLowerCase().slice(0, 3))
      )?.[1];

    if (!raw) return null;
    if (raw.is24Hours || raw.is24hours || raw.isOpen24Hours) {
      return `${SHORT_DAY[day]}: 24 Hours`;
    }
    if (raw.isClosed) {
      return `${SHORT_DAY[day]}: Closed`;
    }
    const slots = Array.isArray(raw.slots)
      ? raw.slots
          .filter((s) => s?.open && s?.close)
          .map((s) => `${TimeSlot.to12(s.open)} - ${TimeSlot.to12(s.close)}`)
      : [];
    if (slots.length === 0) return null;
    return `${SHORT_DAY[day]}: ${slots.join(", ")}`;
  }).filter(Boolean);

  return entries.join(" | ");
}

function formatDetails(details, detailsOrder) {
  if (!details || typeof details !== "object") return "";
  const orderedKeys =
    Array.isArray(detailsOrder) && detailsOrder.length > 0
      ? [
          ...detailsOrder.filter((k) => k in details),
          ...Object.keys(details).filter((k) => !detailsOrder.includes(k)),
        ]
      : Object.keys(details);

  return orderedKeys
    .map((key) => {
      const val = details[key];
      if (!key || val === undefined || val === null || String(val).trim() === "") return null;
      return `${key}: ${String(val).trim()}`;
    })
    .filter(Boolean)
    .join(" | ");
}

function getCoverImageUrl(images) {
  if (!Array.isArray(images) || images.length === 0) return "";
  const first = images[0];
  if (typeof first === "string") return first;
  return first?.fullUrl || first?.thumbUrl || "";
}

function buildSafeFilename(prefix, ext) {
  const safePrefix = String(prefix || "needmet-listings")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const dateStamp = new Date().toISOString().slice(0, 10);
  return `${safePrefix || "needmet-listings"}-${dateStamp}.${ext}`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Converts a single listing object into an ordered array matching LISTING_EXPORT_HEADERS.
 */
export function buildListingExportRow(listing = {}) {
  const id = listing.listingId || listing.id || "";
  const name = (listing.name || "").trim();
  const slug = name ? generateSlug(name) : "";
  const liveUrl = id
    ? `https://needmet.in/listing/${id}${slug ? `/${slug}` : ""}`
    : "";

  const { lat, lng } = extractGeo(listing.geo);
  const mapsUrl = lat !== "" && lng !== "" ? `https://www.google.com/maps?q=${lat},${lng}` : "";

  const images = Array.isArray(listing.images) ? listing.images : [];
  const tags = Array.isArray(listing.tags)
    ? listing.tags.map((t) => String(t).trim()).filter(Boolean).join(", ")
    : "";

  const website =
    getSocialValue(listing, ["Website", "website", "web", "site", "url"]) ||
    (listing.website || listing.websiteUrl || "").trim();

  return [
    id,
    name || "Untitled Listing",
    listing.category || "",
    listing.verifiedBy ? "Verified" : "Unverified",
    listing.isClaimed ? "Yes" : "No",
    listing.claimStatus || (listing.isClaimed ? "claimed" : "unclaimed"),
    listing.isPremium ? "Yes" : "No",
    listing.ownerName || "",
    listing.phone || "",
    listing.alternatePhone || "",
    listing.email || "",
    getSocialValue(listing, ["WhatsApp", "whatsapp", "wa"]),
    website,
    getSocialValue(listing, ["Instagram", "instagram", "insta", "ig"]),
    getSocialValue(listing, ["Facebook", "facebook", "fb"]),
    getSocialValue(listing, ["LinkedIn", "linkedin"]),
    listing.address || "",
    lat,
    lng,
    mapsUrl,
    listing.description || "",
    formatBusinessHours(listing.businessHours),
    tags,
    formatDetails(listing.details, listing.detailsOrder),
    Number(listing.rating || 0),
    Number(listing.ratingCount || 0),
    Number(listing.reviews || 0),
    Number(listing.views || 0),
    Number(listing.likes || 0),
    listing.since ?? "",
    images.length,
    getCoverImageUrl(images),
    liveUrl,
    listing.addedBy || "",
    listing.verifiedBy || "",
    formatDateTime(listing.createdAt),
    formatDateTime(listing.updatedAt),
  ];
}

/**
 * Exports listings as a UTF-8 BOM CSV file compatible with Excel & Google Sheets.
 */
export function exportListingsToCsv(listings = [], filenamePrefix = "needmet-listings") {
  if (!Array.isArray(listings) || listings.length === 0) return false;

  const headerRow = LISTING_EXPORT_HEADERS.map(escapeCsvCell).join(",");
  const dataRows = listings.map((item) =>
    buildListingExportRow(item).map(escapeCsvCell).join(",")
  );

  const csvContent = "\uFEFF" + [headerRow, ...dataRows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, buildSafeFilename(filenamePrefix, "csv"));
  return true;
}

/**
 * Exports listings as a real Excel (.xlsx) workbook using SheetJS (dynamically imported).
 */
export async function exportListingsToExcel(listings = [], filenamePrefix = "needmet-listings") {
  if (!Array.isArray(listings) || listings.length === 0) return false;

  const XLSX = await import("xlsx");
  const rows = [
    LISTING_EXPORT_HEADERS.map(sanitizeSpreadsheetCell),
    ...listings.map((item) => buildListingExportRow(item).map(sanitizeSpreadsheetCell)),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(rows);

  // Auto-size columns within sane bounds so sheets open cleanly
  worksheet["!cols"] = LISTING_EXPORT_HEADERS.map((header, colIdx) => {
    let maxLen = header.length;
    for (let r = 1; r < rows.length && r <= 200; r++) {
      const cell = rows[r][colIdx];
      const len = cell === null || cell === undefined ? 0 : String(cell).length;
      if (len > maxLen) maxLen = len;
    }
    return { wch: Math.min(Math.max(maxLen + 2, 12), 48) };
  });

  // Enable Excel AutoFilter across the header row
  const lastCol = XLSX.utils.encode_col(LISTING_EXPORT_HEADERS.length - 1);
  worksheet["!autofilter"] = { ref: `A1:${lastCol}${rows.length}` };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Listings");

  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerDownload(blob, buildSafeFilename(filenamePrefix, "xlsx"));
  return true;
}
