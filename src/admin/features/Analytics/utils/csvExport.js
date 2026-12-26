/**
 * CSV Export Utility for Listing Leads & Visitor Records
 * Uses UTF-8 BOM so Microsoft Excel and Google Sheets open special characters cleanly.
 */

const PLAIN_NUMBER_OR_PHONE_RE = /^[+-]?(?:\d+(?:\.\d+)?)$|^\+?[0-9\s()-]{6,}$/;

function neutralizeFormulaCell(str) {
  if (!str) return str;
  const first = str[0];
  if (first === "=" || first === "@" || first === "\t" || first === "\r") {
    return `'${str}`;
  }
  if ((first === "+" || first === "-") && !PLAIN_NUMBER_OR_PHONE_RE.test(str.trim())) {
    return `'${str}`;
  }
  return str;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  const str = neutralizeFormulaCell(String(value));
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateParts(date) {
  if (!date || !(date instanceof Date) || Number.isNaN(date.getTime())) {
    return { dateStr: "", timeStr: "" };
  }
  return {
    dateStr: date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }),
    timeStr: date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
}

/**
 * Downloads an array of visit/lead records as an Excel-compatible CSV file.
 */
export function exportLeadsToCsv(visits = [], filenamePrefix = "needmet-listing-leads") {
  if (!Array.isArray(visits) || visits.length === 0) return false;

  const headers = [
    "Listing Name",
    "Listing ID",
    "Visitor Name",
    "Phone Number",
    "Visitor Type",
    "Lead Actions",
    "Action Count",
    "Visited Date",
    "Visited Time",
    "Visitor ID",
  ];

  const rows = visits.map((v) => {
    const actions = Array.isArray(v.actions) && v.actions.length > 0 ? v.actions : ["view"];
    const { dateStr, timeStr } = formatDateParts(
      v.visitedAt instanceof Date ? v.visitedAt : new Date(v.visitedAt)
    );

    return [
      v.listingName || "Unknown Listing",
      v.listingId || "",
      v.userName || "Guest",
      v.userPhone || "",
      v.isAuthenticated ? "Registered User" : "Guest",
      actions.join(" | "),
      actions.length,
      dateStr,
      timeStr,
      v.visitorId || "",
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const safePrefix = String(filenamePrefix)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${safePrefix || "needmet-leads"}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
