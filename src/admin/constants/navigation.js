import {
  LayoutDashboard,
  BarChart3,
  Eye,
  PhoneCall,
  Store,
  ListFilter,
  PlusCircle,
  Images,
  Handshake,
  MessageSquareQuote,
  Users,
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
    type: "group",
    id: "analytics",
    label: "Analytics & Insights",
    icon: BarChart3,
    description: "Viewer telemetry & listing leads",
    children: [
      {
        to: "/admin/analytics/viewers",
        label: "Viewer Analytics",
        icon: Eye,
        description: "Views, search & traffic trends",
      },
      {
        to: "/admin/analytics/leads",
        label: "Listing Leads",
        icon: PhoneCall,
        description: "Conversions, calls & lead sources",
      },
    ],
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
    type: "link",
    to: "/admin/home-banners",
    label: "Home Banners",
    icon: Images,
    description: "Homepage showcase & divider banners",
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
    to: "/admin/team",
    label: "Team Members",
    icon: Users,
    description: "Homepage team showcase",
  },
  {
    type: "link",
    to: "/admin/reviews",
    label: "Reviews & Feedback",
    icon: MessageSquareQuote,
    description: "Moderate homepage customer testimonials",
  },
];
