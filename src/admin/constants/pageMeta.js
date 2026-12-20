import {
  LayoutDashboard,
  BarChart3,
  Eye,
  PhoneCall,
  Store,
  PlusCircle,
  Images,
  Sparkles,
  Layers,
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
  "/admin/banners": {
    title: "Promo & Banner Management",
    description: "Configure promotional hero graphics, viewport assets, and redirect routing.",
    icon: Sparkles,
  },
  "/admin/home-banners": {
    title: "Promo & Banner Management",
    description: "Manage homepage category divider banners and display priorities.",
    icon: Images,
  },
  "/admin/posters": {
    title: "Promo & Banner Management",
    description: "Configure spotlight posters and vertical marketing displays.",
    icon: Layers,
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
