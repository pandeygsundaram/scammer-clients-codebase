import { useEffect } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAssetsDetails,
  getAgencyPortfolio,
  getRentalPricing,
  type RentalPricingParams,
} from ".";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

export const useAssetDetails = (id: string) => {
  return useQuery({
    queryKey: ["asset-details", id],
    queryFn: () => getAssetsDetails(id),
    enabled: !!id,
    select: (res) => res?.data,
  });
};

/**
 * Backend-driven pricing for the current rental selection.
 *
 * Replaces the frontend `calculateCommercials` estimate (which hardcoded an
 * 18% GST): the server prices the selected service/rate/variant/quantity and
 * returns the authoritative breakdown. `keepPreviousData` avoids the summary
 * blanking out while a new selection is priced.
 */
export const useRentalPricing = (
  id: string,
  params: RentalPricingParams,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: ["rental-pricing", id, params],
    queryFn: () => getRentalPricing(id, params),
    enabled: enabled && !!id,
    select: (res) => res?.data,
    placeholderData: keepPreviousData,
  });
};

/**
 * Budget list source for every "Add to Budget List" popover / picker.
 *
 * Previously this hit the legacy `/api/budget/` endpoint via
 * `getBudgetDetails` and returned a different shape than the rest of the
 * app — that showed up as a "dummy"/stale set of budget options in the
 * various drawers (Business tab, rental widget, marketing detail
 * drawers, etc.). It is now backed by the shared `useBudgetStore` which
 * hits `/api/budget-v2/?movie=<id>` (the same data the sidebar / cards
 * use), so every consumer sees the real project budgets immediately.
 *
 * The return value preserves the legacy `{ data: { data: [{ id, title }] } }`
 * envelope so existing call sites work unchanged. `title` is mapped from
 * the store's `name`; the rest of the BudgetList shape is spread through
 * for forward-compatibility.
 */
export const useBudgetDetails = () => {
  const { lists, fetchLists } = useBudgetStore();
  const movieId = useSelectedMovieId();

  // Ensure the store is populated. Cheap when lists are already in
  // memory; first-load case (e.g. user opens a rental drawer without
  // having visited the budget dashboard first) triggers the fetch.
  useEffect(() => {
    if (movieId && lists.length === 0) {
      fetchLists(movieId);
    }
  }, [movieId, lists.length, fetchLists]);

  return {
    data: {
      data: lists.map((l) => ({ ...l, title: l.name })),
    },
    isLoading: false,
  };
};

export const useAgencyPortfolio = (agencyId: string) => {
  return useQuery({
    queryKey: ["agency-portfolio", agencyId],
    queryFn: () => getAgencyPortfolio(agencyId),
    enabled: !!agencyId,
    select: (res) => res?.data || res,
  });
};
