import * as authService from "./Auth";
import * as dashboardService from "./Dashboard";
import * as listingService from "./Listing";
import * as partnerService from "./Partners";
import * as reviewService from "./Reviews";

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

  // Review Moderation & Management
  ...reviewService,
};

export default adminApi;
