/**
 * ManageReviews Feature Utilities & Helpers
 */

export const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "approved":
      return "bg-[#e8f5ee] text-[#0f5c3e] border-[#d1fae5]";
    case "rejected":
      return "bg-red-50 text-red-700 border-red-200";
    case "pending":
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

export const formatRatingStars = (rating) => {
  const num = Number(rating) || 5;
  return Math.min(Math.max(num, 1), 5);
};
