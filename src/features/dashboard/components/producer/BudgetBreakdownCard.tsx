"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  SectionEmpty,
  inrCompact,
  inrFull,
  type BudgetSegment,
  type ProducerDashboard,
} from "@/features/dashboard";

type Breakdown = ProducerDashboard["budget_breakdown"];

/** Segment colors from the approved design. */
const SEGMENT_COLOR: Record<string, string> = {
  cast_crew: "#1E3A8A",
  rental: "#93B4FB",
  marketing: "#030213",
};

/** Neutral fallbacks so an unexpected segment key still renders legibly. */
const FALLBACK_COLORS = ["#6B7280", "#A1A1AA", "#D4D4D8", "#52525B"];

function colorFor(key: string, index: number): string {
  return SEGMENT_COLOR[key] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function pct(n: number | null | undefined): string {
  const value = Number(n);
  if (!Number.isFinite(value)) return "0";
  return Number(value.toFixed(1)).toString();
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: BudgetSegment }[];
}) {
  if (!active || !payload?.length) return null;
  const segment = payload[0].payload;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] uppercase tracking-wide text-zinc-400">
        {segment.label}
      </p>
      <p className="text-sm font-semibold text-zinc-900">
        {inrFull(segment.amount)}
      </p>
    </div>
  );
}

export function BudgetBreakdownCard({ breakdown }: { breakdown: Breakdown }) {
  const segments = (breakdown?.segments ?? []).filter(
    (segment) => (Number(segment.amount) || 0) > 0,
  );

  return (
    <section aria-labelledby="budget-breakdown-title">
      <h3
        id="budget-breakdown-title"
        className="mb-4 text-[17px] font-semibold text-zinc-900"
      >
        Budget Breakdown
      </h3>

      {segments.length === 0 ? (
        <SectionEmpty message="No spend recorded across your productions yet." />
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
          <div className="relative h-[180px] w-[180px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments}
                  dataKey="amount"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {segments.map((segment, index) => (
                    <Cell
                      key={segment.key}
                      fill={colorFor(segment.key, index)}
                    />
                  ))}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wide text-zinc-500">
                Total Spent
              </span>
              <span className="text-lg font-bold text-zinc-900">
                {inrCompact(breakdown.total_spent)}
              </span>
            </div>
          </div>

          <ul className="w-full flex-1 space-y-3">
            {segments.map((segment, index) => (
              <li
                key={segment.key}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: colorFor(segment.key, index) }}
                  />
                  <span className="truncate text-sm text-zinc-600">
                    {segment.label}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-medium text-zinc-900">
                  {inrCompact(segment.amount)}
                  <span className="ml-1 font-normal text-zinc-400">
                    ({pct(segment.percent)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
