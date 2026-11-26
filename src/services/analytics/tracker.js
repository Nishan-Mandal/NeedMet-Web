import { analytics } from "../../firebase/firebaseConfig";
import { logEvent } from "firebase/analytics";
import { getVisitorId } from "../../utils/visitorIdentity";

const ALGOLIA_APP_ID = import.meta.env.VITE_ALGOLIA_APP_ID;
const ALGOLIA_SEARCH_KEY = import.meta.env.VITE_ALGOLIA_SEARCH_KEY;
const IS_DEV = import.meta.env.DEV;

/**
 * Dispatches an event to Firebase Analytics / GA4 safely
 */
export function trackEvent(eventName, params = {}) {
  try {
    if (analytics) {
      logEvent(analytics, eventName, params);
    }
    if (IS_DEV) {
      console.debug(`[Analytics Event: ${eventName}]`, params);
    }
  } catch (err) {
    if (IS_DEV) {
      console.warn(`[Analytics Error] Failed to log ${eventName}:`, err);
    }
  }
}

/**
 * Tracks SPA page view transitions
 */
export function trackPageView(pagePath, pageTitle) {
  trackEvent("page_view", {
    page_path: pagePath,
    page_title: pageTitle || document.title,
    page_location: window.location.href,
  });
}

/**
 * Tracks individual listing view on detail page
 */
export function trackListingView(listing) {
  if (!listing) return;

  const listingId = listing.listingId || listing.id || "";
  const listingName = listing.name || "Unknown Business";
  const category = listing.category || "General";

  trackEvent("view_item", {
    item_id: listingId,
    item_name: listingName,
    item_category: category,
    content_type: "listing",
    listing_id: listingId,
    listing_name: listingName,
    listing_category: category,
  });
}

/**
 * Tracks outbound high-intent lead actions (Phone call, WhatsApp chat, Directions, Website)
 */
export function trackOutboundAction({ listing, actionType, targetValue = "" }) {
  if (!listing) return;

  const listingId = listing.listingId || listing.id || "";
  const listingName = listing.name || "Unknown Business";
  const category = listing.category || "General";

  trackEvent("listing_lead_action", {
    action_type: actionType, // 'phone' | 'whatsapp' | 'website' | 'directions'
    target_value: targetValue,
    listing_id: listingId,
    listing_name: listingName,
    listing_category: category,
  });
}

/**
 * Sends search result click telemetry to Algolia Insights and GA4
 */
export async function trackSearchClick({ queryID, objectID, position, listingName, category }) {
  // 1. Dispatch to GA4
  trackEvent("select_item", {
    item_id: objectID,
    item_name: listingName || "",
    item_category: category || "",
    search_query_id: queryID || null,
    search_position: position || 1,
  });

  // 2. Dispatch to Algolia Insights API if queryID and objectID exist
  if (!queryID || !objectID || !ALGOLIA_APP_ID || !ALGOLIA_SEARCH_KEY) {
    return;
  }

  const userToken = getVisitorId();
  const eventPayload = {
    events: [
      {
        eventType: "click",
        eventName: "Listing Clicked After Search",
        index: "Listings",
        userToken,
        queryID,
        objectIDs: [objectID.toString()],
        positions: [Number(position) || 1],
        timestamp: Date.now(),
      },
    ],
  };

  try {
    const res = await fetch("https://insights.algolia.io/1/events", {
      method: "POST",
      headers: {
        "X-Algolia-Application-Id": ALGOLIA_APP_ID,
        "X-Algolia-API-Key": ALGOLIA_SEARCH_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventPayload),
    });

    if (IS_DEV) {
      console.debug("[Algolia Insights Click]", { status: res.status, objectID, queryID });
    }
  } catch (err) {
    if (IS_DEV) {
      console.warn("[Algolia Insights Error]", err);
    }
  }
}

export default {
  trackEvent,
  trackPageView,
  trackListingView,
  trackOutboundAction,
  trackSearchClick,
};
