import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/authContext.jsx";
import {
  checkUserListingLike,
  toggleListingLike,
} from "../services/firebase/firestore/listingLikeService.js";

export const LISTING_LIKE_QUERY_KEYS = {
  status: (listingId, userId) => ["listingLikeStatus", listingId, userId],
  detail: (listingId) => ["listingById", listingId],
};

/**
 * Checks if the currently signed-in user has liked the given listing.
 */
export const useListingLikeStatus = (listingId) => {
  const { currentUser } = useAuth() || {};
  const userId = currentUser?.uid;

  return useQuery({
    queryKey: LISTING_LIKE_QUERY_KEYS.status(listingId, userId),
    queryFn: () => checkUserListingLike(listingId, userId),
    enabled: Boolean(listingId && listingId !== "preview-listing" && userId),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Toggles listing like status with optimistic cache updates shared across
 * both mobile and desktop ActionBar instances.
 */
export const useToggleListingLike = () => {
  const queryClient = useQueryClient();
  const { currentUser } = useAuth() || {};

  return useMutation({
    mutationFn: ({ listingId }) => {
      const userId = currentUser?.uid;
      if (!userId) {
        throw new Error("You must be logged in to like this listing.");
      }
      return toggleListingLike({ listingId, userId });
    },
    onMutate: async ({ listingId }) => {
      const userId = currentUser?.uid;
      if (!userId || !listingId || listingId === "preview-listing") return undefined;

      const statusKey = LISTING_LIKE_QUERY_KEYS.status(listingId, userId);
      const detailKey = LISTING_LIKE_QUERY_KEYS.detail(listingId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: statusKey }),
        queryClient.cancelQueries({ queryKey: detailKey }),
      ]);

      const prevStatus = queryClient.getQueryData(statusKey);
      const prevListing = queryClient.getQueryData(detailKey);
      const nextLiked = !prevStatus;

      queryClient.setQueryData(statusKey, nextLiked);

      if (prevListing) {
        const delta = nextLiked ? 1 : -1;
        queryClient.setQueryData(detailKey, {
          ...prevListing,
          likes: Math.max(0, Number(prevListing.likes || 0) + delta),
        });
      }

      return { prevStatus, prevListing, statusKey, detailKey };
    },
    onError: (_err, _variables, context) => {
      if (context?.statusKey !== undefined && context?.prevStatus !== undefined) {
        queryClient.setQueryData(context.statusKey, context.prevStatus);
      }
      if (context?.detailKey && context?.prevListing) {
        queryClient.setQueryData(context.detailKey, context.prevListing);
      }
    },
    onSuccess: (data, { listingId }) => {
      const userId = currentUser?.uid;
      if (userId) {
        queryClient.setQueryData(
          LISTING_LIKE_QUERY_KEYS.status(listingId, userId),
          Boolean(data?.liked)
        );
      }
      if (typeof data?.likes === "number") {
        queryClient.setQueryData(LISTING_LIKE_QUERY_KEYS.detail(listingId), (prev) =>
          prev ? { ...prev, likes: data.likes } : prev
        );
      }
    },
    onSettled: (_data, _error, { listingId }) => {
      const userId = currentUser?.uid;
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: LISTING_LIKE_QUERY_KEYS.status(listingId, userId),
        });
      }
      queryClient.invalidateQueries({
        queryKey: LISTING_LIKE_QUERY_KEYS.detail(listingId),
      });
    },
  });
};
