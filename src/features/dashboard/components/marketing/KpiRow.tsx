"use client";

import React from "react";
import { Clock, IndianRupee, LayoutGrid, Megaphone, ShieldAlert } from "lucide-react";
import {
  StatCard,
  humanize,
  inrCompact,
  clampPercent,
  type MarketingDashboard,
} from "@/features/dashboard";
import { pct } from "./mediums";

type Kpis = MarketingDashboard["kpis"];

/** Signed number -> the green/red trend chip StatCard expects. */
function deltaTrend(delta: number | null | undefined, suffix = "") {
  const value = Number(delta) || 0;
  if (value === 0) return undefined;
  return {
    value: `${value > 0 ? "+" : "-"}${pct(Math.abs(value))}${suffix}`,
    direction: value > 0 ? ("up" as const) : ("down" as const),
  };
}

export function KpiRow({ kpis }: { kpis: Kpis }) {
  const totalRevenue = kpis?.total_revenue;
  const activeCampaigns = kpis?.active_campaigns;
  const pendingApproval = kpis?.pending_approval;
  const slots = kpis?.media_slots_available;

  const slotPercent = clampPercent(slots?.percent);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Revenue"
        value={inrCompact(totalRevenue?.amount)}
        icon={IndianRupee}
        trend={deltaTrend(totalRevenue?.delta_percent, "%")}
        caption="from last month"
      />

      <StatCard
        label="Active Campaigns"
        value={Number(activeCampaigns?.value) || 0}
        icon={Megaphone}
        trend={deltaTrend(activeCampaigns?.delta)}
        caption={
          activeCampaigns?.delta_scope
            ? humanize(activeCampaigns.delta_scope).toLowerCase()
            : undefined
        }
      />

      <StatCard
        label="Pending Approval"
        value={Number(pendingApproval?.value) || 0}
        icon={ShieldAlert}
        tone="warning"
        caption={
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 shrink-0" />
            Require action today
          </span>
        }
      />

      <StatCard
        label="Media Slots Available"
        value={`${pct(slotPercent)}%`}
        icon={LayoutGrid}
        progress={slotPercent}
      />
    </div>
  );
}
