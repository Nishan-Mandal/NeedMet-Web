import React, { useEffect, useRef } from "react";
import { Store } from "lucide-react";
import ListingItemRow from "./ListingItemRow";

export default function ListingsTableSection({
  loading = false,
  listings = [],
  searchQuery = "",
  actionLoadingId = null,
  selectedIds = new Set(),
  onToggleSelect,
  onToggleSelectAll,
  onOpenPoster,
  onToggleVerify,
  onDeleteListing,
}) {
  const selectAllRef = useRef(null);
  const selectedOnPageCount = listings.filter((l) => selectedIds.has(l.id)).length;
  const allOnPageSelected =
    listings.length > 0 && selectedOnPageCount === listings.length;
  const someOnPageSelected =
    selectedOnPageCount > 0 && selectedOnPageCount < listings.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someOnPageSelected;
    }
  }, [someOnPageSelected]);
  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-sm animate-pulse">
        Loading listings...
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 shadow-xs text-slate-500">
        <Store size={40} className="mx-auto mb-3 text-slate-300" />
        <p className="font-semibold text-slate-800">No listings found</p>
        <p className="text-xs text-slate-400 mt-1">
          {searchQuery
            ? "Try searching with different terms."
            : "Create your first business listing to get started."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full text-left text-sm text-slate-700">
        <thead className="bg-[#f7faf8] text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200 font-bold">
          <tr>
            <th className="pl-4 pr-2 py-3 w-10">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allOnPageSelected}
                onChange={() => onToggleSelectAll?.(listings)}
                aria-label="Select all listings on this page"
                className="w-4 h-4 rounded border-slate-300 text-[#0f5c3e] focus:ring-[#0f5c3e] accent-[#0f5c3e] cursor-pointer"
              />
            </th>
            <th className="px-3 py-3">Business Name</th>
            <th className="px-3 py-3">Category</th>
            <th className="px-3 py-3">Contact &amp; Location</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 pr-4 py-3 text-right sticky right-0 bg-[#f7faf8] shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.08)]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {listings.map((item) => (
            <ListingItemRow
              key={item.id}
              item={item}
              isActionLoading={actionLoadingId === item.id}
              isSelected={selectedIds.has(item.id)}
              onToggleSelect={onToggleSelect}
              onOpenPoster={onOpenPoster}
              onToggleVerify={onToggleVerify}
              onDeleteListing={onDeleteListing}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
