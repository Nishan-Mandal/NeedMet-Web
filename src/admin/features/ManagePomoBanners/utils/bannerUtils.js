import { Sparkles, Images, Layers } from "lucide-react";

/**
 * ManagePomoBanners Feature Utilities & Constants
 */

export const TAB_CONFIG = [
  {
    id: "promoBanners",
    label: "Promo Banners",
    description: "Promotional hero & high-impact event banners",
    icon: Sparkles,
  },
  {
    id: "banners",
    label: "Home Banners",
    description: "Category dividers & homepage showcase banners",
    icon: Images,
  },
  {
    id: "posters",
    label: "Posters",
    description: "Spotlight cards & vertical marketing posters",
    icon: Layers,
  },
];

export const validateBannerForm = (data) => {
  const errors = {};
  if (!data.title || !data.title.trim()) {
    errors.title = "Banner title is required.";
  }
  if (!data.imageUrl && !data.webUrl) {
    errors.image = "At least one image (mobile or desktop) is required.";
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
