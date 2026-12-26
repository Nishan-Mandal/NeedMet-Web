import { Store, Handshake, Users, MessageSquareQuote, Images } from "lucide-react";
import KpiCard from "../../../Components/KpiCard";
import { formatMetricValue } from "../utils/dashboardUtils";

const hasNumber = (val) => typeof val === "number" && !Number.isNaN(val);

/**
 * KPI Metrics Section for Admin Dashboard
 */
export default function DashboardKpiSection({ stats, loading = false }) {
  const listings = stats?.listings;
  const partners = stats?.partners;
  const team = stats?.team;
  const reviews = stats?.reviews;
  const banners = stats?.banners;

  const kpis = [
    {
      label: "Listings",
      value: formatMetricValue(listings?.total),
      subValue: loading
        ? "Loading..."
        : hasNumber(listings?.verified)
          ? `${listings.verified.toLocaleString()} verified`
          : "Unavailable",
      icon: Store,
      variant: "primary",
      link: "/admin/listings",
    },
    {
      label: "Partners",
      value: formatMetricValue(partners?.total),
      subValue: loading
        ? "Loading..."
        : hasNumber(partners?.active)
          ? `${partners.active.toLocaleString()} active on homepage`
          : "Unavailable",
      icon: Handshake,
      variant: "emerald",
      link: "/admin/partners",
    },
    {
      label: "Team Members",
      value: formatMetricValue(team?.total),
      subValue: loading
        ? "Loading..."
        : hasNumber(team?.active)
          ? `${team.active.toLocaleString()} active on homepage`
          : "Unavailable",
      icon: Users,
      variant: "indigo",
      link: "/admin/team",
    },
    {
      label: "Reviews",
      value: formatMetricValue(reviews?.total),
      subValue: loading
        ? "Loading..."
        : hasNumber(reviews?.approved) && hasNumber(reviews?.pending)
          ? `${reviews.approved.toLocaleString()} approved · ${reviews.pending.toLocaleString()} pending`
          : "Unavailable",
      icon: MessageSquareQuote,
      variant: "amber",
      link: "/admin/reviews",
    },
    {
      label: "Home Banners",
      value: formatMetricValue(banners?.total),
      subValue: loading
        ? "Loading..."
        : hasNumber(banners?.active)
          ? `${banners.active.toLocaleString()} active on homepage`
          : "Unavailable",
      icon: Images,
      variant: "teal",
      link: "/admin/home-banners",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <KpiCard
          key={kpi.label}
          to={kpi.link}
          title={kpi.label}
          value={kpi.value}
          subtitle={kpi.subValue}
          icon={kpi.icon}
          variant={kpi.variant}
          loading={loading}
        />
      ))}
    </div>
  );
}
