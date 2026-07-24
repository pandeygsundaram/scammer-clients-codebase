"use client";

import React from "react";
import {
  PeriodToggle,
  RevenueChart,
  SectionCard,
  type DashboardPeriod,
  type SeriesPoint,
} from "@/features/dashboard";

/**
 * Full-width "Billings & Revenue" card. The toggle drives the query period;
 * the hook keeps the previous payload as placeholder data, so the chart stays
 * mounted while the next period is in flight.
 */
export function BillingsCard({
  points,
  period,
  onPeriodChange,
  isFetching,
}: {
  points: SeriesPoint[];
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  isFetching?: boolean;
}) {
  return (
    <SectionCard
      title="Billings & Revenue"
      headerRight={
        <PeriodToggle
          value={period}
          onChange={onPeriodChange}
          disabled={isFetching}
        />
      }
    >
      <div
        className={isFetching ? "opacity-60 transition-opacity" : "transition-opacity"}
        aria-busy={isFetching ? "true" : undefined}
      >
        <RevenueChart points={points ?? []} />
      </div>
    </SectionCard>
  );
}
