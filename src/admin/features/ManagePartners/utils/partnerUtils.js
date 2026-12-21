/**
 * ManagePartners Feature Utilities & Helpers
 */

export const validatePartnerForm = (data) => {
  const errors = {};
  if (!data.name || !data.name.trim()) {
    errors.name = "Partner name is required.";
  }
  if (!data.logo || !data.logo.trim()) {
    errors.logo = "Partner logo image is required.";
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const filterPartners = (partners, statusFilter = "all", searchQuery = "") => {
  let list = Array.isArray(partners) ? partners : [];

  if (statusFilter === "active") {
    list = list.filter((p) => p.isActive !== false);
  } else if (statusFilter === "inactive") {
    list = list.filter((p) => p.isActive === false);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter((p) => (p.name && p.name.toLowerCase().includes(q)) || (p.id && p.id.includes(q)));
  }

  return list;
};
