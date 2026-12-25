import { Store, Handshake, MessageSquareQuote, Images } from "lucide-react";
import KpiCard from "../../../Components/KpiCard";

/**
 * KPI Metrics Section for Admin Dashboard
 */
export default function DashboardKpiSection({ stats, loading = false }) {
  const kpis = [
    {
      label: "Listings",
      value: stats?.listings?.total ?? "—",
      subValue: stats ? `${stats?.listings?.verified ?? 0} verified` : "Loading...",
      icon: Store,
      variant: "primary",
      link: "/admin/listings",
    },
    {
      label: "Partners",
      value: stats?.partners?.total ?? "—",
      subValue: stats ? `${stats?.partners?.active ?? 0} on homepage` : "Loading...",
      icon: Handshake,
      variant: "emerald",
      link: "/admin/partners",
    },
    {
      label: "Reviews",
      value: stats?.reviews?.total ?? "—",
      subValue: "Customer feedback",
      icon: MessageSquareQuote,
      variant: "amber",
      link: "/admin/reviews",
    },
    {
      label: "Home Banners",
      value: stats?.banners?.total ?? "—",
      subValue: "Homepage banners",
      icon: Images,
      variant: "teal",
      link: "/admin/home-banners",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, idx) => (
        <KpiCard
          key={idx}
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
