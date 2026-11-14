import { lazy } from "react";
import { Navigate } from "react-router-dom";

const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard.jsx"));
const ManageListings = lazy(() => import("../pages/ManageListings/ManageListings.jsx"));
const CreateListing = lazy(() => import("../pages/CreateListing/CreateListing.jsx"));
const ManageBanners = lazy(() => import("../pages/ManageBanners/ManageBanners.jsx"));
const ManagePartners = lazy(() => import("../pages/ManagePartners/ManagePartners.jsx"));
const ManageReviews = lazy(() => import("../pages/ManageReviews/ManageReviews.jsx"));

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
    path: "admin/banners",
    element: <ManageBanners />,
  },
  {
    path: "admin/home-banners",
    element: <ManageBanners />,
  },
  {
    path: "admin/posters",
    element: <ManageBanners />,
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
];
