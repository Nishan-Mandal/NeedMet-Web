import { Link } from "react-router-dom";
import {
  PlusCircle,
  ListFilter,
  Handshake,
  Sparkles,
  Images,
  MessageSquareQuote,
  TrendingUp,
} from "lucide-react";

/**
 * Quick Action Hub Section for Admin Operations
 */
export default function QuickActionHub() {
  const actions = [
    {
      title: "New Listing",
      link: "/admin/listings/new",
      icon: PlusCircle,
      iconColor: "text-[#0f5c3e]",
      hoverBg: "hover:bg-[#e8f5ee]",
      hoverBorder: "hover:border-[#0f5c3e]/30",
    },
    {
      title: "All Listings",
      link: "/admin/listings",
      icon: ListFilter,
      iconColor: "text-blue-600",
      hoverBg: "hover:bg-blue-50",
      hoverBorder: "hover:border-blue-500/30",
    },
    {
      title: "Manage Partners",
      link: "/admin/partners",
      icon: Handshake,
      iconColor: "text-emerald-700",
      hoverBg: "hover:bg-emerald-50",
      hoverBorder: "hover:border-emerald-500/30",
    },
    {
      title: "Promo Banners",
      link: "/admin/banners",
      icon: Sparkles,
      iconColor: "text-amber-600",
      hoverBg: "hover:bg-amber-50",
      hoverBorder: "hover:border-amber-500/30",
    },
    {
      title: "Home Banners",
      link: "/admin/home-banners",
      icon: Images,
      iconColor: "text-teal-600",
      hoverBg: "hover:bg-teal-50",
      hoverBorder: "hover:border-teal-500/30",
    },
    {
      title: "Moderate Reviews",
      link: "/admin/reviews",
      icon: MessageSquareQuote,
      iconColor: "text-purple-600",
      hoverBg: "hover:bg-purple-50",
      hoverBorder: "hover:border-purple-500/30",
    },
  ];

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
      <h2 className="text-xs font-bold uppercase tracking-wider text-[#0f5c3e] mb-4 flex items-center gap-2">
        <TrendingUp size={16} />
        Quick Actions & Operations
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              to={act.link}
              className={`p-3.5 rounded-xl bg-[#f7faf8] ${act.hoverBg} border border-slate-200/70 ${act.hoverBorder} transition text-center group ${act.className || ""}`}
            >
              <Icon
                size={20}
                className={`mx-auto mb-2 ${act.iconColor} group-hover:scale-110 transition`}
              />
              <div className="text-xs font-semibold text-slate-800">
                {act.title}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
