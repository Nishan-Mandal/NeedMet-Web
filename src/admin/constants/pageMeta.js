import {
  LayoutDashboard,
  BarChart3,
  Eye,
  PhoneCall,
  Store,
  PlusCircle,
  Images,
  Handshake,
  MessageSquareQuote,
  Users,
} from "lucide-react";

/**
 * Route-based Page Header Metadata for Top Navbar
 */
export const PAGE_META = {
  "/admin": {
    title: "Dashboard",
    description: "Platform overview, metrics and real-time activity",
    icon: LayoutDashboard,
  },
  "/admin/dashboard": {
    title: "Dashboard",
    description: "Platform overview, metrics and real-time activity",
    icon: LayoutDashboard,
  },
  "/admin/analytics": {
    title: "Analytics & Insights",
    description: "Viewer behavior, search telemetry, and listing lead performance",
    icon: BarChart3,
  },
  "/admin/analytics/viewers": {
    title: "Viewer Analytics",
    description: "Listing views, search discovery, traffic sources, and visitor behavior",
    icon: Eye,
  },
  "/admin/analytics/leads": {
    title: "Listing Leads",
    description: "Outbound leads, conversion rates, channel sources, and listing performance",
    icon: PhoneCall,
  },
  "/admin/listings": {
    title: "Manage Listings",
    description: "Audit merchant records, moderate content, and verify business claims.",
    icon: Store,
  },
  "/admin/all_listings": {
    title: "Manage Listings",
    description: "Audit merchant records, moderate content, and verify business claims.",
    icon: Store,
  },
  "/admin/listings/new": {
    title: "Add Business Listing",
    description: "Securely provision and verify a merchant profile directly from the admin console.",
    icon: PlusCircle,
  },
  "/admin/home-banners": {
    title: "Home Banners",
    description: "Manage responsive banners displayed across the homepage.",
    icon: Images,
  },
  "/admin/banners": {
    title: "Home Banners",
    description: "Manage responsive banners displayed across the homepage.",
    icon: Images,
  },
  "/admin/partners": {
    title: "Partner Management",
    description: "Configure brand partners and live marquee for the homepage.",
    icon: Handshake,
  },
  "/admin/home-partners": {
    title: "Partner Management",
    description: "Manage homepage brand partners and preview the interactive marquee.",
    icon: Handshake,
  },
  "/admin/team": {
    title: "Team Management",
    description: "Manage team member photos, names, and designations shown on the homepage.",
    icon: Users,
  },
  "/admin/reviews": {
    title: "Reviews & Feedback",
    description: "Moderate submitted customer feedback before it appears in homepage testimonials.",
    icon: MessageSquareQuote,
  },
};

export const DEFAULT_PAGE_META = {
  title: "Admin Console",
  description: "NeedMet Management Suite",
  icon: Store,
};

/**
 * Resolve page metadata for exact and dynamic admin routes.
 */
export function getPageMeta(pathname = "") {
  if (PAGE_META[pathname]) {
    return PAGE_META[pathname];
  }
  if (pathname.startsWith("/admin/analytics/leads/")) {
    return PAGE_META["/admin/analytics/leads"];
  }
  if (/^\/admin\/listings\/[^/]+\/edit\/?$/.test(pathname)) {
    return {
      title: "Edit Listing",
      description: "Update merchant details, verification status, and business hours.",
      icon: Store,
    };
  }
  return DEFAULT_PAGE_META;
}
