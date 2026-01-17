// app/auditions/hooks/useAuditionFilters.ts
"use client";

import { useCallback } from "react";
import { useAuditions } from "./useAuditions";

export const useAuditionFilters = () => {
  const { filters, setFilters, loadAuditions } = useAuditions();

  const updateFilter = useCallback(
    (key: string, value: any) => {
      const newFilters = { ...filters, [key]: value };
      setFilters(newFilters);
      loadAuditions(newFilters);
    },
    [filters, setFilters, loadAuditions]
  );

  const updateSearch = useCallback(
    (search: string) => updateFilter("search", search),
    [updateFilter]
  );

  const updateStatus = useCallback(
    (status: string) => updateFilter("status", status),
    [updateFilter]
  );

  const updateSort = useCallback(
    (sort: string) => updateFilter("sort", sort),
    [updateFilter]
  );

  return {
    filters,
    updateFilter,
    updateSearch,
    updateStatus,
    updateSort,
  };
};
