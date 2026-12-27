import { TimeSlot } from "../data/model/listingModel.js";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getDayEntry(businessHours, dayName) {
  if (!businessHours || typeof businessHours !== "object") return null;
  if (businessHours[dayName]) return businessHours[dayName];
  const lower = dayName.toLowerCase();
  for (const [key, val] of Object.entries(businessHours)) {
    if (key.toLowerCase() === lower || key.toLowerCase().startsWith(lower.slice(0, 3))) {
      return val;
    }
  }
  return null;
}

export function hasConfiguredHours(businessHours) {
  if (!businessHours || typeof businessHours !== "object") return false;
  return Object.values(businessHours).some((entry) => {
    if (!entry || typeof entry !== "object") return false;
    if (entry.is24Hours || entry.is24hours || entry.isOpen24Hours) return true;
    if (Array.isArray(entry.slots) && entry.slots.some((s) => s?.open && s?.close)) {
      return true;
    }
    return false;
  });
}

/**
 * Unified open/closed evaluator used across listing cards, details view, and search filters.
 * Returns { status: 'open' | 'closed' | 'unknown', isOpen: true | false | null, statusText, closeText, label }
 */
export function getBusinessOpenStatus(businessHours, now = new Date()) {
  if (!hasConfiguredHours(businessHours)) {
    return {
      status: "unknown",
      isOpen: null,
      statusText: "Hours unavailable",
      closeText: "",
      label: "Hours unavailable",
    };
  }

  const todayName = DAY_NAMES[now.getDay()];
  const today = getDayEntry(businessHours, todayName);

  if (!today) {
    return {
      status: "unknown",
      isOpen: null,
      statusText: "Hours unavailable",
      closeText: "",
      label: "Hours unavailable",
    };
  }

  if (today.is24Hours || today.is24hours || today.isOpen24Hours) {
    return {
      status: "open",
      isOpen: true,
      statusText: "Open",
      closeText: "24 Hours",
      label: "Open 24 Hours",
    };
  }

  if (today.isClosed) {
    return {
      status: "closed",
      isOpen: false,
      statusText: "Closed",
      closeText: "Closed Today",
      label: "Closed Today",
    };
  }

  const slots = Array.isArray(today.slots) ? today.slots : [];
  const validSlots = slots.filter((s) => s?.open && s?.close);
  if (validSlots.length === 0) {
    return {
      status: "unknown",
      isOpen: null,
      statusText: "Hours unavailable",
      closeText: "",
      label: "Hours unavailable",
    };
  }

  const currentMin = now.getHours() * 60 + now.getMinutes();

  for (const slot of validSlots) {
    const [oh, om] = slot.open.split(":").map(Number);
    const [ch, cm] = slot.close.split(":").map(Number);
    const openMin = oh * 60 + (om || 0);
    const closeMin = ch * 60 + (cm || 0);

    if (currentMin >= openMin && currentMin < closeMin) {
      const formattedClose = TimeSlot.to12(slot.close);
      return {
        status: "open",
        isOpen: true,
        statusText: "Open",
        closeText: formattedClose ? `Closes ${formattedClose}` : "",
        label: formattedClose ? `Open · Closes ${formattedClose}` : "Open Now",
      };
    }
  }

  return {
    status: "closed",
    isOpen: false,
    statusText: "Closed",
    closeText: "Closed Now",
    label: "Closed Now",
  };
}
