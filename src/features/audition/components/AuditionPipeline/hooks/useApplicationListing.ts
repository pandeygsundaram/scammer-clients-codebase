"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { normalizeApplication } from "../domain/types";
import type { PipelineApplication } from "../domain/types";
import type { Dispatch, SetStateAction } from "react";

type SortBy = "latest" | "name_asc" | "age_asc";
type QuickFilter = "all" | "young" | "experienced";

type UseApplicationListingParams = {
  stageValue: string;
  selectedRole: string;
  selectedRoleType?: string | null;
  sortBy: SortBy;
  quickFilter: QuickFilter;
  searchTerm: string;
  setStats: Dispatch<SetStateAction<Record<string, number>>>;
};

export function useApplicationListing({
  stageValue,
  selectedRole,
  selectedRoleType,
  sortBy,
  quickFilter,
  searchTerm,
  setStats,
}: UseApplicationListingParams) {
  const [page, setPage] = useState(1);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [applications, setApplications] = useState<PipelineApplication[]>([]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    setPage(1);
    setApplications([]);
  }, [
    stageValue,
    selectedRole,
    selectedRoleType,
    sortBy,
    quickFilter,
    debouncedSearchTerm,
  ]);

  const query = useQuery({
    queryKey: [
      "application-listing",
      {
        status: stageValue,
        page,
        selectedRole,
        selectedRoleType,
        sortBy,
        quickFilter,
        search: debouncedSearchTerm,
      },
    ],
    queryFn: async () => {
      const params: Record<string, string | number | boolean> = {
        status: stageValue,
        page,
      };

      if (selectedRole && selectedRole !== "all") params.role = selectedRole;
      if (selectedRoleType) params.role_type = selectedRoleType;
      if (sortBy !== "latest") params.sort_by = sortBy;
      if (quickFilter === "young") params.max_age = 25;
      if (quickFilter === "experienced") params.is_experienced = true;
      if (debouncedSearchTerm) params.search = debouncedSearchTerm;

      const response = await apiClient.get(
        "/audition-projects/application-listing/",
        { params },
      );

      return (response as any)?.data?.data ?? (response as any)?.data ?? response;
    },
    enabled: Boolean(selectedRole),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 30_000,
  });

  useEffect(() => {
    const payload = query.data as any;
    setStats((previous) => ({
      ...previous,
      [stageValue]: payload?.count ?? payload?.total_count ?? 0,
    }));
  }, [query.data, setStats, stageValue]);

  useEffect(() => {
    const payload = query.data as any;
    const results = Array.isArray(payload?.results)
      ? payload.results.map(normalizeApplication)
      : [];

    if (page === 1) {
      setApplications(results);
      return;
    }

    setApplications((previous) => {
      const ids = new Set(previous.map((application) => application.id));
      const unique = results.filter((application: PipelineApplication) => !ids.has(application.id));
      return unique.length ? [...previous, ...unique] : previous;
    });
  }, [page, query.data]);

  const payload = query.data as any;
  const hasMore = Boolean(payload?.links?.next || payload?.page?.next || payload?.next);

  return {
    ...query,
    payload,
    applications,
    page,
    hasMore,
    loadMore: () => {
      if (hasMore && !query.isFetching) {
        setPage((current) => current + 1);
      }
    },
    resetApplications: () => {
      setPage(1);
      setApplications([]);
    },
  };
}
