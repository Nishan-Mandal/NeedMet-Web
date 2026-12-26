import { lazy } from "react";
import { Navigate } from "react-router-dom";

const Dashboard = lazy(() => import("../features/Dashboard/pages/Dashboard.jsx"));
const AnalyticsDashboard = lazy(() => import("../features/Analytics/pages/AnalyticsDashboard.jsx"));
const ListingLeadsDetailPage = lazy(() => import("../features/Analytics/pages/ListingLeadsDetailPage.jsx"));
const ManageListings = lazy(() => import("../features/ManageListing/pages/ManageListings.jsx"));
const CreateListing = lazy(() => import("../features/ManageListing/pages/CreateListing.jsx"));
const EditListing = lazy(() => import("../features/ManageListing/pages/EditListing.jsx"));
const ManageBanners = lazy(() => import("../features/ManagePomoBanners/pages/ManageBanners.jsx"));
const ManagePartners = lazy(() => import("../features/ManagePartners/pages/ManagePartners.jsx"));
const ManageReviews = lazy(() => import("../features/ManageReviews/pages/ManageReviews.jsx"));
const ManageTeam = lazy(() => import("../features/ManageTeam/pages/ManageTeam.jsx"));

/**
 * Modular route manifests for NeedMet Admin Panel
 * Mounted inside the Admin sub-application shell (<Admin /> in src/admin/admin.jsx)
 */
export const adminRoutes = [
  {
    path: "admin",
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: "admin/dashboard",
    element: <Dashboard />,
  },
  {
    path: "admin/analytics",
    element: <Navigate to="/admin/analytics/viewers" replace />,
  },
  {
    path: "admin/analytics/viewers",
    element: <AnalyticsDashboard mode="viewers" />,
  },
  {
    path: "admin/analytics/leads",
    element: <AnalyticsDashboard mode="leads" />,
  },
  {
    path: "admin/analytics/leads/:listingId",
    element: <ListingLeadsDetailPage />,
  },
  {
    path: "admin/listings",
    element: <ManageListings />,
  },
  {
    path: "admin/all_listings",
    element: <ManageListings />,
  },
  {
    path: "admin/listings/new",
    element: <CreateListing />,
  },
  {
    path: "admin/listings/:id/edit",
    element: <EditListing />,
  },
  {
    path: "admin/home-banners",
    element: <ManageBanners />,
  },
  {
    path: "admin/banners",
    element: <Navigate to="/admin/home-banners" replace />,
  },
  {
    path: "admin/partners",
    element: <ManagePartners />,
  },
  {
    path: "admin/home-partners",
    element: <ManagePartners />,
  },
  {
    path: "admin/reviews",
    element: <ManageReviews />,
  },
  {
    path: "admin/team",
    element: <ManageTeam />,
  },
];
