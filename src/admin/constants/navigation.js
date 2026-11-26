import {
  LayoutDashboard,
  BarChart3,
  Store,
  ListFilter,
  PlusCircle,
  Images,
  Sparkles,
  Layers,
  Handshake,
  MessageSquareQuote,
} from "lucide-react";

/**
 * Hierarchical tree navigation configuration for NeedMet Admin Panel
 */
export const navTree = [
  {
    type: "link",
    to: "/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview & Operations",
  },
  {
    type: "link",
    to: "/admin/analytics",
    label: "Analytics & Insights",
    icon: BarChart3,
    description: "Search, traffic & lead metrics",
  },
  {
    type: "group",
    id: "listings",
    label: "Manage Listing",
    icon: Store,
    description: "Directory management",
    children: [
      {
        to: "/admin/listings",
        label: "All Listings",
        icon: ListFilter,
        description: "Search, verify & edit",
      },
      {
        to: "/admin/listings/new",
        label: "Add Listing",
        icon: PlusCircle,
        description: "Provision business record",
      },
    ],
  },
  {
    type: "group",
    id: "promoBanner",
    label: "Promo & Banner",
    icon: Images,
    description: "Promo banners, home dividers & posters",
    children: [
      {
        to: "/admin/banners",
        label: "Promo Banners",
        icon: Sparkles,
        description: "Promotional hero & section banners",
      },
      {
        to: "/admin/home-banners",
        label: "Home Banners",
        icon: Images,
        description: "Category showcase banners",
      },
      {
        to: "/admin/posters",
        label: "Posters",
        icon: Layers,
        description: "Spotlight promotional posters",
      },
    ],
  },
  {
    type: "link",
    to: "/admin/partners",
    label: "Partner Management",
    icon: Handshake,
    description: "Homepage brand partner marquee",
  },
  {
    type: "link",
    to: "/admin/reviews",
    label: "Reviews & Feedback",
    icon: MessageSquareQuote,
    description: "Moderate homepage customer testimonials",
  },
];
