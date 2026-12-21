import * as authService from "./Auth";
import * as dashboardService from "../features/Dashboard/services/dashboardService";
import * as listingService from "../features/ManageListing/services/listingService";
import * as partnerService from "../features/ManagePartners/services/partnerService";
import * as bannerService from "../features/ManagePomoBanners/services/homeBannerService";
import * as reviewService from "../features/ManageReviews/services/reviewService";

/**
 * NeedMet Admin API Unified Gateway.
 * Aggregates specialized domain services for backwards compatibility and single-point access.
 */
export const adminApi = {
  // Auth & Session Verification
  ...authService,

  // Dashboard & Metrics
  ...dashboardService,

  // Listings Management
  ...listingService,

  // Partners Management
  ...partnerService,

  // Banner Management
  ...bannerService,

  // Review Moderation & Management
  ...reviewService,
};

export default adminApi;
