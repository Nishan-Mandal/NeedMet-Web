import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Plus, LayoutGrid, LogOut, Gauge, BookOpen, Phone, Mail, User } from "lucide-react";
import { useAuth } from "../../contexts/authContext.jsx";
import { useToast } from "../../contexts/toastContext.jsx";
import { SEO } from "../../components";

export default function ProfilePage() {
  const { userData, currentUser, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const displayName = userData?.name || currentUser?.displayName || "NeedMet Member";
  const email = userData?.email || currentUser?.email || "";
  const phone = userData?.phone || currentUser?.phoneNumber || "";
  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  const handleLogout = async () => {
    try {
      await logout();
      showToast("Logged out successfully", "regular");
      navigate("/");
    } catch (error) {
      console.error(error);
      showToast("Failed to log out. Please try again.", "error");
    }
  };

  const quickLinks = [
    ...(isAdmin
      ? [
          {
            to: "/admin/dashboard",
            label: "Admin Dashboard",
            description: "Manage listings, banners, reviews & analytics",
            icon: Gauge,
          },
        ]
      : []),
    {
      to: "/contribute/listing",
      label: "Add a Business",
      description: "Submit a shop or local service to NeedMet",
      icon: Plus,
    },
    {
      to: "/all_categories",
      label: "Browse Categories",
      description: "Explore local services across your neighborhood",
      icon: LayoutGrid,
    },
    {
      to: "/blogs",
      label: "Local Guides & Blogs",
      description: "Read tips, checklists, and area spotlights",
      icon: BookOpen,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-background-secondary font-primary py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <SEO
        title="My Profile | NeedMet"
        description="View your NeedMet account details and quick links."
        canonicalUrl="https://needmet.in/profile"
      />

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Account Overview Card */}
        <section className="bg-white border border-border rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary to-primary-light text-white flex items-center justify-center font-heading font-extrabold text-2xl sm:text-3xl shrink-0 shadow-sm">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-heading font-extrabold text-xl sm:text-2xl text-text m-0 truncate">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-surface text-primary border border-primary/20 text-[11px] font-bold">
                  {isAdmin ? <ShieldCheck size={12} /> : <User size={12} />}
                  {isAdmin ? "Admin" : "Member"}
                </span>
              </div>

              <div className="mt-2 space-y-1 text-xs sm:text-sm text-slate-600">
                {phone && (
                  <p className="m-0 flex items-center gap-2">
                    <Phone size={14} className="text-primary shrink-0" />
                    <span className="truncate">{phone}</span>
                  </p>
                )}
                {email && (
                  <p className="m-0 flex items-center gap-2">
                    <Mail size={14} className="text-primary shrink-0" />
                    <span className="truncate">{email}</span>
                  </p>
                )}
                {!phone && !email && (
                  <p className="m-0 text-slate-500">Signed in to your NeedMet account</p>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <LogOut size={15} />
            <span>Log out</span>
          </button>
        </section>

        {/* Quick Links */}
        <section className="space-y-3">
          <h2 className="font-heading font-bold text-base sm:text-lg text-text m-0 px-1">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group bg-white border border-border hover:border-primary/40 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-start gap-3.5 no-underline"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary-surface text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading font-bold text-sm sm:text-[15px] text-text group-hover:text-primary m-0 transition-colors">
                      {item.label}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 m-0 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
