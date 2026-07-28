"use client";

import React from "react";
import { Eye, IndianRupee, Users } from "lucide-react";
import {
  SectionCard,
  inrCompact,
  type CastCrewDashboard,
} from "@/features/dashboard";

type Performance = CastCrewDashboard["performance"];

/** Decorative sparkline - a gentle polyline, no data binding. */
function Sparkline({ color }: { color: string }) {
  const points = [2, 6, 4, 9, 7, 12, 10, 15];
  const width = 72;
  const height = 24;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  const coords = points
    .map((p, i) => {
      const x = i * step;
      const y = height - ((p - min) / span) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <polyline
        points={coords}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InsightTile({
  icon: Icon,
  label,
  value,
  caption,
  sparkColor,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  caption: string;
  sparkColor: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
          <Icon className="h-4 w-4" />
        </span>
        <Sparkline color={sparkColor} />
      </div>
      <p className="mt-3 text-[13px] font-medium text-zinc-500">{label}</p>
      <p className="mt-0.5 text-[22px] font-bold leading-tight text-zinc-900">
        {value}
      </p>
      <p className="mt-1 text-[12px] text-zinc-400">{caption}</p>
    </div>
  );
}

/** Signed percent -> "+12% from last week". */
function deltaCaption(percent: number): string {
  const value = Number(percent) || 0;
  const sign = value >= 0 ? "+" : "-";
  return `${sign}${Math.abs(value)}% from last week`;
}

export function PerformanceInsights({
  performance,
}: {
  performance: Performance;
}) {
  const { profile_views, total_earnings, connections } = performance;
  return (
    <SectionCard title="Performance Insights">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <InsightTile
          icon={Eye}
          label="Profile Views"
          value={Number(profile_views.value) || 0}
          caption={deltaCaption(profile_views.delta_percent)}
          sparkColor="#16A34A"
        />
        <InsightTile
          icon={IndianRupee}
          label="Total Earnings"
          value={inrCompact(total_earnings.amount)}
          caption={total_earnings.fy_label || "This year"}
          sparkColor="#2563EB"
        />
        <InsightTile
          icon={Users}
          label="Connections"
          value={Number(connections.value) || 0}
          caption="Casting Directors & Peers"
          sparkColor="#71717A"
        />
      </div>
    </SectionCard>
  );
}
