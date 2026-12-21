/**
 * ManageListing Feature Utilities & Helpers
 */

export const LISTING_CATEGORIES = [
  "Restaurant & Cafe",
  "Doctor & Hospital",
  "Salon & Spa",
  "Automotive",
  "Education & Coaching",
  "Real Estate",
  "Retail & Shopping",
  "Professional Services",
  "Hotels & Travel",
  "Home Services",
];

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
