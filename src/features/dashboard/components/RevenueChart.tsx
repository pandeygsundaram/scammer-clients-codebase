"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { compactAxis, inrFull } from "../lib/format";
import type { DashboardPeriod, SeriesPoint } from "../types";

const ACCENT = "#2563EB";

export function PeriodToggle({
  value,
  onChange,
  disabled,
}: {
  value: DashboardPeriod;
  onChange: (period: DashboardPeriod) => void;
  disabled?: boolean;
}) {
  const options: DashboardPeriod[] = ["weekly", "monthly"];
  return (
    <div className="inline-flex rounded-lg bg-zinc-100 p-0.5" role="group">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          disabled={disabled}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors disabled:opacity-60",
            value === option
              ? "bg-white text-blue-600 shadow-sm"
              : "text-zinc-500 hover:text-zinc-700",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-md">
      <p className="text-[11px] uppercase tracking-wide text-zinc-400">
        {label}
      </p>
      <p className="text-sm font-semibold text-zinc-900">
        {inrFull(payload[0].value)}
      </p>
    </div>
  );
}

export function RevenueChart({
  points,
  height = 260,
}: {
  points: SeriesPoint[];
  height?: number;
}) {
  if (!points.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-zinc-400"
        style={{ height }}
      >
        No revenue recorded for this period yet.
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACCENT} stopOpacity={0.18} />
              <stop offset="100%" stopColor={ACCENT} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E9EBEF"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#717182", fontSize: 12 }}
            dy={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: "#717182", fontSize: 12 }}
            tickFormatter={compactAxis}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#C7D2FE" }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={ACCENT}
            strokeWidth={3}
            fill="url(#revenueFill)"
            dot={false}
            activeDot={{ r: 4, fill: ACCENT }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
