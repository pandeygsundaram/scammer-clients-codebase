"use client";

import React from "react";
import { CalendarCheck, Clock, Gauge, IndianRupee } from "lucide-react";
import { StatCard } from "../StatCard";
import { clampPercent, inrCompact } from "../../lib/format";
import type { RentalDashboard } from "../../types";

/**
 * Rental KPI row: revenue, active bookings, pending approval (amber) and
 * utilization. Shape comes straight from `kpis` in docs/dashboard-api.md.
 */
export function KpiRow({ kpis }: { kpis: RentalDashboard["kpis"] }) {
  const revenue = kpis?.total_revenue;
  const delta = Number(revenue?.delta_percent) || 0;
  const utilization = clampPercent(kpis?.utilization_rate?.percent);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Revenue"
        value={inrCompact(revenue?.amount)}
        icon={IndianRupee}
        trend={
          delta
            ? {
                value: `${delta > 0 ? "+" : ""}${delta}%`,
                direction: delta >= 0 ? "up" : "down",
              }
            : undefined
        }
        caption="vs previous period"
      />

      <StatCard
        label="Active Bookings"
        value={Number(kpis?.active_bookings?.value) || 0}
        icon={CalendarCheck}
        caption="Currently on rent"
      />

      <StatCard
        label="Pending Approval"
        value={Number(kpis?.pending_approval?.value) || 0}
        icon={Clock}
        tone="warning"
        caption="Awaiting your action"
      />

      <StatCard
        label="Utilization Rate"
        value={`${utilization}%`}
        icon={Gauge}
        progress={utilization}
        caption="Booked units across inventory"
      />
    </div>
  );
}
