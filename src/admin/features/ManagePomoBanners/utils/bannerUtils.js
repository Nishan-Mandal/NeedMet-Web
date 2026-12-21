/**
 * Home Banners Feature Utilities & Constants
 */

export const PRESET_ROUTES = [
  { label: "All Categories", route: "/all_categories" },
  { label: "Recommended", route: "/listings/recommended" },
  { label: "Newly Added", route: "/listings/newly_added" },
  { label: "Restaurants", route: "/listings/category/restaurants" },
  { label: "Salons & Spa", route: "/listings/category/salons" },
  { label: "Doctors & Health", route: "/listings/category/doctors" },
];

export const validateBannerForm = (data, pendingDesktopFile = null, pendingMobileFile = null) => {
  const errors = {};
  if (!data.title || !data.title.trim()) {
    errors.title = "Banner title is required.";
  }
  if (!data.imageUrl && !data.webUrl && !pendingDesktopFile && !pendingMobileFile) {
    errors.image = "At least one image (desktop or mobile) is required.";
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
