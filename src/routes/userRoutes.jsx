import { lazy } from "react";
import { ListingDetails } from "../pages";

const AddListing = lazy(() => import("../pages/AddListing.jsx"));
const ProfilePage = lazy(() => import("../pages/Profile/ProfilePage.jsx"));

export const userRoutes = [
  {
    path: "profile",
    element: <ProfilePage />,
  },
  {
    path: "contribute/listing",
    element: <AddListing />,
  },
  {
    path: "contribute/listing/preview",
    element: <ListingDetails />,
  },
];