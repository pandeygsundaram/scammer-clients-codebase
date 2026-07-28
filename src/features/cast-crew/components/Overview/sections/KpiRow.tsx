"use client";

import React from "react";
import { Briefcase, Calendar, Film, MessageSquare } from "lucide-react";
import { StatCard, type CastCrewDashboard } from "@/features/dashboard";

type Kpis = CastCrewDashboard["kpis"];

/** Signed delta -> the green/red trend chip StatCard renders. */
function deltaTrend(delta: number) {
  const value = Number(delta) || 0;
  if (value === 0) return undefined;
  return {
    value: `${value > 0 ? "+" : "-"}${Math.abs(value)}`,
    direction: value > 0 ? ("up" as const) : ("down" as const),
  };
}

export function KpiRow({ kpis }: { kpis: Kpis }) {
  const { active_projects, auditions, schedules, messages } = kpis;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Active Projects"
        value={active_projects.value}
        icon={Film}
        trend={deltaTrend(active_projects.delta)}
        caption="vs last month"
      />
      <StatCard
        label="Auditions"
        value={auditions.value}
        icon={Briefcase}
        trend={deltaTrend(auditions.delta)}
        caption="vs last month"
      />
      <StatCard
        label="Schedules"
        value={schedules.value}
        icon={Calendar}
        trend={deltaTrend(schedules.delta)}
        caption="vs last month"
      />
      <StatCard
        label="Messages"
        value={messages.value}
        icon={MessageSquare}
        trend={deltaTrend(messages.delta)}
        caption="vs last month"
      />
    </div>
  );
}
