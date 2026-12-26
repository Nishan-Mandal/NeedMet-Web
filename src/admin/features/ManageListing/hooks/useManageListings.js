import { useState, useEffect, useCallback } from "react";
import {
  getListings,
  toggleVerifyListing,
  deleteListing,
} from "../services/listingService";

/**
 * Custom hook to manage listings listing, search, pagination, and status operations.
 */
export function useManageListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [selectedListingsMap, setSelectedListingsMap] = useState({});

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getListings({
        page,
        limit: 15,
        search: debouncedSearch,
        category: categoryFilter,
        status: statusFilter,
      });

      if (res?.success) {
        setListings(res.listings || []);
        setTotalPages(res.pagination?.totalPages || 1);
        setTotalCount(res.pagination?.total || 0);
      }
    } catch (err) {
      console.error("Failed to load listings:", err);
      setErrorMsg(err.message || "Failed to load listings from server.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, categoryFilter, statusFilter]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleToggleVerify = async (id) => {
    try {
      setActionLoadingId(id);
      const res = await toggleVerifyListing(id);
      if (res?.success) {
        setSuccessMsg(res.message || "Verification updated.");
        setListings((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, verifiedBy: res.isVerified ? "admin" : null } : l
          )
        );
        setTimeout(() => setSuccessMsg(""), 3500);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to update verification status.");
      setTimeout(() => setErrorMsg(""), 4000);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteListing = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${name || "this listing"}"?`
    );
    if (!confirmed) return;

    try {
      setActionLoadingId(id);
      const res = await deleteListing(id);
      if (res?.success) {
        setSuccessMsg(res.message || "Listing archived successfully.");
        setListings((prev) => prev.filter((l) => l.id !== id));
        setTotalCount((c) => Math.max(0, c - 1));
        setSelectedListingsMap((prev) => {
          if (!prev[id]) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
        setTimeout(() => setSuccessMsg(""), 3500);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to archive listing.");
      setTimeout(() => setErrorMsg(""), 4000);
    } finally {
      setActionLoadingId(null);
    }
  };

  const toggleSelectListing = useCallback((listing) => {
    if (!listing?.id) return;
    setSelectedListingsMap((prev) => {
      const next = { ...prev };
      if (next[listing.id]) {
        delete next[listing.id];
      } else {
        next[listing.id] = listing;
      }
      return next;
    });
  }, []);

  const toggleSelectAllOnPage = useCallback((pageListings = []) => {
    if (!pageListings.length) return;
    setSelectedListingsMap((prev) => {
      const allSelected = pageListings.every((l) => Boolean(prev[l.id]));
      const next = { ...prev };
      if (allSelected) {
        pageListings.forEach((l) => {
          delete next[l.id];
        });
      } else {
        pageListings.forEach((l) => {
          if (l?.id) next[l.id] = l;
        });
      }
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedListingsMap({});
  }, []);

  const selectedListings = Object.values(selectedListingsMap);
  const selectedIds = new Set(Object.keys(selectedListingsMap));

  return {
    listings,
    loading,
    page,
    setPage,
    totalPages,
    totalCount,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    searchQuery,
    setSearchQuery,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    actionLoadingId,
    selectedIds,
    selectedListings,
    toggleSelectListing,
    toggleSelectAllOnPage,
    clearSelection,
    loadListings,
    handleToggleVerify,
    handleDeleteListing,
  };
}

export default useManageListings;
