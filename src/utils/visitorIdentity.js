/**
 * Visitor Identity Utility for Anonymous & Authenticated User Tracking
 * Generates and stores a pseudonymous UUID in localStorage for Algolia Insights & GA4 client alignment.
 */

const STORAGE_KEY = "nm_anon_uid";

export function getVisitorId() {
  if (typeof window === "undefined" || !window.localStorage) {
    return "anonymous_server_client";
  }

  let uid = localStorage.getItem(STORAGE_KEY);
  if (!uid) {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      uid = `anon_${crypto.randomUUID()}`;
    } else {
      uid = `anon_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    }
    try {
      localStorage.setItem(STORAGE_KEY, uid);
    } catch {
      // Storage quota or private browsing fallback
    }
  }

  return uid;
}

export default getVisitorId;
