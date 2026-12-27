import { useState, useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getReviews,
  updateReviewStatus,
  deleteReview,
} from "../services/reviewService";

export function useManageReviews() {
  const queryClient = useQueryClient();
  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const reviewsRef = useRef([]);

  useEffect(() => {
    reviewsRef.current = reviews;
  }, [reviews]);

  const invalidateHomepageTestimonials = useCallback(() => {
    try {
      localStorage.removeItem("needmet_approved_reviews_cache_v1");
      if (queryClient) {
        queryClient.invalidateQueries({ queryKey: ["testimonials"] });
      }
      window.dispatchEvent(new CustomEvent("needmet:reviews_changed"));
    } catch (e) {
      console.warn("Could not invalidate testimonials cache:", e);
    }
  }, [queryClient]);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await getReviews(statusFilter, searchQuery);
      if (res?.success) {
        setReviews(res.reviews || []);
        if (res.counts) setCounts(res.counts);
      }
    } catch (err) {
      console.error("Failed to load reviews:", err);
      setErrorMsg(err.message || "Failed to load reviews from server.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setActionLoadingId(id);
      setErrorMsg("");
      const res = await updateReviewStatus(id, newStatus);
      if (res?.success) {
        invalidateHomepageTestimonials();

        const oldStatus =
          reviewsRef.current.find((r) => r.id === id)?.status || "pending";

        setReviews((prev) => {
          const next = prev.map((r) =>
            r.id === id ? { ...r, status: newStatus } : r
          );
          reviewsRef.current = next;
          return next;
        });

        setSelectedReview((prev) =>
          prev && prev.id === id ? { ...prev, status: newStatus } : prev
        );

        if (oldStatus !== newStatus) {
          setCounts((prev) => ({
            ...prev,
            [oldStatus]: Math.max(0, (prev[oldStatus] || 0) - 1),
            [newStatus]: (prev[newStatus] || 0) + 1,
          }));
        }

        setSuccessMsg(`Review marked as ${newStatus}.`);
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (err) {
      console.error("Status update error:", err);
      setErrorMsg(err.message || "Failed to update review status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteReview = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this customer review?"
    );
    if (!confirmed) return;

    try {
      setActionLoadingId(id);
      setErrorMsg("");
      const res = await deleteReview(id);
      if (res?.success) {
        invalidateHomepageTestimonials();

        const deletedItem = reviewsRef.current.find((r) => r.id === id);
        setReviews((prev) => {
          const next = prev.filter((r) => r.id !== id);
          reviewsRef.current = next;
          return next;
        });
        setSelectedReview((prev) => (prev?.id === id ? null : prev));

        if (deletedItem) {
          const s = deletedItem.status || "pending";
          setCounts((prev) => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
            [s]: Math.max(0, (prev[s] || 0) - 1),
          }));
        }

        setSuccessMsg("Review deleted permanently.");
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (err) {
      console.error("Delete review error:", err);
      setErrorMsg(err.message || "Failed to delete review.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    reviews,
    counts,
    loading,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    actionLoadingId,
    selectedReview,
    setSelectedReview,
    errorMsg,
    setErrorMsg,
    successMsg,
    setSuccessMsg,
    loadReviews,
    handleStatusChange,
    handleDeleteReview,
  };
}

export default useManageReviews;
