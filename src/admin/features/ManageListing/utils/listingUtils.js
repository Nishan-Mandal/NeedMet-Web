/**
 * ManageListing Feature Utilities & Helpers
 */

export const POPULAR_CATEGORIES = [
  "Restaurant & Cafe",
  "Doctor & Healthcare",
  "Salons & Spa",
  "Fitness & Gym",
  "Education & Coaching",
  "Real Estate",
  "Automotive & Garage",
  "Shopping & Retail",
  "Home Services",
  "Hotels & Stays",
];

// Single source of truth alias
export const LISTING_CATEGORIES = POPULAR_CATEGORIES;

export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const createDefaultBusinessHours = () =>
  Object.fromEntries(
    WEEK_DAYS.map((day) => [
      day,
      {
        isClosed: day === "Sunday",
        is24Hours: false,
        slots: day === "Sunday" ? [] : [{ open: "09:00", close: "21:00" }],
      },
    ])
  );

export const formatListingAddress = (address, city = "") => {
  if (!address) return "No address provided";
  if (city && !address.toLowerCase().includes(city.toLowerCase())) {
    return `${address}, ${city}`;
  }
  return address;
};

export const validateListingPayload = (data) => {
  const errors = {};
  if (!data.name || !data.name.trim()) {
    errors.name = "Business name is required.";
  }
  if (!data.category) {
    errors.category = "Category is required.";
  }
  if (!data.phone || !data.phone.trim()) {
    errors.phone = "Primary contact number is required.";
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
