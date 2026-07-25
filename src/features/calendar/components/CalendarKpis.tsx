"use client";

import { ArrowDownRight, ArrowUpRight, CalendarCheck, CalendarDays, Target, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CalendarSummary } from "../types";
import { formatCurrency } from "../utils";

const UTILIZATION_LABEL: Record<CalendarSummary["utilization_today"]["level"], string> = {
  low: "Low",
  moderate: "Moderate",
  high: "High",
};

const UTILIZATION_TINT: Record<CalendarSummary["utilization_today"]["level"], string> = {
  low: "bg-red-50 text-red-600",
  moderate: "bg-amber-50 text-amber-600",
  high: "bg-emerald-50 text-emerald-600",
};

function Tile({
  label,
  value,
  icon: Icon,
  iconTint,
  children,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  iconTint: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className="rounded-xl border-zinc-200/80">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-zinc-400 uppercase tracking-wider">{label}</p>
            <p className="text-[26px] leading-tight text-zinc-900 mt-1" style={{ fontWeight: 700 }}>
              {value}
            </p>
          </div>
          <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", iconTint)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
        {children ? <div className="mt-2.5 flex items-center gap-1.5">{children}</div> : null}
      </CardContent>
    </Card>
  );
}

function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px]", tone)}
      style={{ fontWeight: 600 }}
    >
      {children}
    </span>
  );
}

/**
 * The four tiles above the toolbar. These always describe today / this week /
 * upcoming - they deliberately do NOT follow the visible month, so paging the
 * calendar never moves them.
 */
export function CalendarKpis({
  summary,
  itemNoun,
  showUtilization,
}: {
  summary: CalendarSummary;
  itemNoun: { singular: string; plural: string };
  showUtilization: boolean;
}) {
  const utilization = summary.utilization_today;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      <Tile
        label={`Today's ${itemNoun.plural}`}
        value={String(summary.today.bookings)}
        icon={CalendarCheck}
        iconTint="bg-blue-50 text-blue-600"
      >
        <Pill tone="bg-emerald-50 text-emerald-600">
          <ArrowUpRight className="h-3 w-3" />
          {formatCurrency(summary.today.amount)}
        </Pill>
        <span className="text-[11px] text-zinc-400">Scheduled today</span>
      </Tile>

      <Tile
        label="This week"
        value={String(summary.this_week.bookings)}
        icon={CalendarDays}
        iconTint="bg-violet-50 text-violet-600"
      >
        <Pill tone="bg-emerald-50 text-emerald-600">
          <ArrowUpRight className="h-3 w-3" />
          {formatCurrency(summary.this_week.amount)}
        </Pill>
        <span className="text-[11px] text-zinc-400">{itemNoun.plural} this week</span>
      </Tile>

      <Tile
        label="Upcoming"
        value={String(summary.upcoming.bookings)}
        icon={TrendingUp}
        iconTint="bg-emerald-50 text-emerald-600"
      >
        <span className="text-[11px] text-zinc-400">Future {itemNoun.plural}</span>
      </Tile>

      {showUtilization ? (
        <Tile
          label="Utilization today"
          value={`${utilization.percent}%`}
          icon={Target}
          iconTint="bg-amber-50 text-amber-600"
        >
          <Pill tone={UTILIZATION_TINT[utilization.level]}>
            {utilization.level === "high" ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {UTILIZATION_LABEL[utilization.level]}
          </Pill>
          <span className="text-[11px] text-zinc-400">of resources booked</span>
        </Tile>
      ) : (
        <Tile
          label="This week revenue"
          value={formatCurrency(summary.this_week.amount)}
          icon={Target}
          iconTint="bg-amber-50 text-amber-600"
        >
          <span className="text-[11px] text-zinc-400">Across {summary.this_week.bookings} {itemNoun.plural}</span>
        </Tile>
      )}
    </div>
  );
}
