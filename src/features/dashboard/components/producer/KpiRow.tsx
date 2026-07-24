"use client";

import React from "react";
import {
  CalendarDays,
  ClipboardList,
  FileWarning,
  FolderKanban,
  IndianRupee,
  Users,
} from "lucide-react";
import { StatCard, inrCompact, type ProducerDashboard } from "@/features/dashboard";

type Kpis = ProducerDashboard["kpis"];

/** Signed delta -> the green/red trend chip StatCard expects. */
function deltaTrend(delta: number) {
  const value = Number(delta) || 0;
  if (value === 0) return undefined;
  return {
    value: `${value > 0 ? "+" : "-"}${Math.abs(value)}`,
    direction: value > 0 ? ("up" as const) : ("down" as const),
  };
}

/** Round a 0-100 percent for captions without trailing ".0". */
function pct(n: number | null | undefined): string {
  const value = Number(n);
  if (!Number.isFinite(value)) return "0";
  return Number(value.toFixed(1)).toString();
}

export function KpiRow({ kpis }: { kpis: Kpis }) {
  const {
    active_projects,
    budget_allocated,
    shooting_days,
    audition_applications,
    total_bookings,
    outstanding,
  } = kpis;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      <StatCard
        label="Active Projects"
        value={active_projects.value}
        icon={FolderKanban}
        trend={deltaTrend(active_projects.delta)}
        caption={`Across ${active_projects.studios_count} studios`}
      />

      <StatCard
        label="Budget Allocated"
        value={inrCompact(budget_allocated.allocated)}
        icon={IndianRupee}
        progress={budget_allocated.spent_percent}
        caption={`${pct(budget_allocated.spent_percent)}% spent`}
      />

      <StatCard
        label="Shooting Days"
        value={shooting_days.value}
        icon={CalendarDays}
        caption="Scheduled this month"
      />

      <StatCard
        label="Audition Apps"
        value={audition_applications.value}
        icon={Users}
        caption={`${audition_applications.selected} selected, ${pct(
          audition_applications.conversion_percent,
        )}% conv.`}
      />

      <StatCard
        label="Total Bookings"
        value={total_bookings.value}
        icon={ClipboardList}
        caption={`${inrCompact(total_bookings.total_spend)} spend`}
      />

      <StatCard
        label="Outstanding"
        value={inrCompact(outstanding.amount)}
        icon={FileWarning}
        tone="danger"
        caption={`${outstanding.unpaid_invoices} unpaid invoices`}
      />
    </div>
  );
}
