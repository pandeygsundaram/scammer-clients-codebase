"use client";

import React from "react";
import { SectionCard } from "../SectionCard";
import { PeriodToggle, RevenueChart } from "../RevenueChart";
import type { DashboardPeriod, RevenueSeries } from "../../types";

/**
 * Full-width revenue chart. The toggle drives the dashboard query; the hook
 * keeps the previous payload on screen while refetching so the chart never
 * unmounts mid-toggle.
 */
export function RevenueCard({
  series,
  period,
  onPeriodChange,
  isFetching,
}: {
  series?: RevenueSeries;
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  isFetching?: boolean;
}) {
  const points = series?.points ?? [];

  return (
    <SectionCard
      title="Revenue Overview"
      headerRight={
        <PeriodToggle
          value={period}
          onChange={onPeriodChange}
          disabled={isFetching}
        />
      }
    >
      <RevenueChart points={points} />
    </SectionCard>
  );
}
