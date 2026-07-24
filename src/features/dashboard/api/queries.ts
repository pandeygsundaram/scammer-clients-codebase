"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import type {
  CastCrewDashboard,
  DashboardPeriod,
  MarketingDashboard,
  ProducerDashboard,
  RentalDashboard,
} from "../types";

/**
 * One request paints one screen - see docs/dashboard-api.md.
 * apiClient prefixes /api and unwraps to the response envelope, so each
 * fetcher only has to reach into `.data`.
 */

type Envelope<T> = { status: boolean; message: string; data: T };

async function fetchDashboard<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const res = (await apiClient.get(path, { params })) as unknown as Envelope<T>;
  return res.data;
}

export const dashboardKeys = {
  all: ["dashboard"] as const,
  producer: () => [...dashboardKeys.all, "producer"] as const,
  rental: (period: DashboardPeriod) =>
    [...dashboardKeys.all, "rental", period] as const,
  marketing: (period: DashboardPeriod) =>
    [...dashboardKeys.all, "marketing", period] as const,
  castCrew: () => [...dashboardKeys.all, "cast-crew"] as const,
};

// Dashboards are read-heavy and tolerate mild staleness; this keeps a
// sidebar round-trip from refetching the whole screen.
const DASHBOARD_STALE_MS = 60_000;

export function useProducerDashboard() {
  return useQuery({
    queryKey: dashboardKeys.producer(),
    queryFn: () => fetchDashboard<ProducerDashboard>("/dashboard/producer/"),
    staleTime: DASHBOARD_STALE_MS,
  });
}

export function useRentalDashboard(period: DashboardPeriod = "monthly") {
  return useQuery({
    queryKey: dashboardKeys.rental(period),
    queryFn: () =>
      fetchDashboard<RentalDashboard>("/dashboard/rental/", { period }),
    staleTime: DASHBOARD_STALE_MS,
    // Only the chart changes on toggle - keep the old screen up while refetching.
    placeholderData: (previous) => previous,
  });
}

export function useMarketingDashboard(period: DashboardPeriod = "monthly") {
  return useQuery({
    queryKey: dashboardKeys.marketing(period),
    queryFn: () =>
      fetchDashboard<MarketingDashboard>("/dashboard/marketing/", { period }),
    staleTime: DASHBOARD_STALE_MS,
    placeholderData: (previous) => previous,
  });
}

export function useCastCrewDashboard() {
  return useQuery({
    queryKey: dashboardKeys.castCrew(),
    queryFn: () => fetchDashboard<CastCrewDashboard>("/dashboard/cast-crew/"),
    staleTime: DASHBOARD_STALE_MS,
  });
}
