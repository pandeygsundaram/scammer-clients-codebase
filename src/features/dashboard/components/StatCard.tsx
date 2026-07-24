"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";
import { clampPercent } from "../lib/format";

export type StatCardTone = "default" | "warning" | "danger";

const TONE: Record<StatCardTone, { card: string; value: string; icon: string }> =
  {
    default: {
      card: "border-zinc-200/80 bg-white",
      value: "text-zinc-900",
      icon: "bg-indigo-50 text-indigo-600",
    },
    warning: {
      card: "border-amber-200 bg-amber-50/60",
      value: "text-amber-700",
      icon: "bg-amber-100 text-amber-700",
    },
    danger: {
      card: "border-red-200 bg-red-50/60",
      value: "text-red-600",
      icon: "bg-red-100 text-red-600",
    },
  };

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  /** Small muted line under the value, e.g. "36 selected, 15% conv." */
  caption?: React.ReactNode;
  icon?: React.ElementType;
  tone?: StatCardTone;
  /** Signed change rendered as a green/red trend chip. Omit to hide. */
  trend?: { value: string; direction: "up" | "down" };
  /** Renders a thin progress bar under the value. 0-100. */
  progress?: number;
}

export function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  tone = "default",
  trend,
  progress,
}: StatCardProps) {
  const styles = TONE[tone];

  return (
    <Card className={cn("rounded-xl shadow-sm", styles.card)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            {label}
          </p>
          {Icon ? (
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                styles.icon,
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
          ) : null}
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className={cn("text-[28px] font-bold leading-none", styles.value)}>
            {value}
          </span>
          {trend ? (
            <span
              className={cn(
                "flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                trend.direction === "up"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600",
              )}
            >
              {trend.direction === "up" ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {trend.value}
            </span>
          ) : null}
        </div>

        {typeof progress === "number" ? (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${clampPercent(progress)}%` }}
            />
          </div>
        ) : null}

        {caption ? (
          <p className="mt-2 text-xs leading-snug text-zinc-500">{caption}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
