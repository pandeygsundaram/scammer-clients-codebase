"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { humanize } from "../lib/format";

type Tone = "success" | "warning" | "info" | "danger" | "neutral" | "accent";

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  info: "bg-blue-100 text-blue-700",
  danger: "bg-red-100 text-red-600",
  neutral: "bg-zinc-100 text-zinc-600",
  accent: "bg-indigo-100 text-indigo-700",
};

/**
 * Status tints for every dashboard status enum in docs/dashboard-api.md.
 * Unknown values fall back to neutral rather than rendering unstyled.
 */
const STATUS_TONE: Record<string, Tone> = {
  // shared / booking
  confirmed: "success",
  pending: "warning",
  closed: "neutral",
  cancelled: "neutral",
  in_use: "info",
  returned: "neutral",
  // project
  planning: "warning",
  in_progress: "info",
  finished: "success",
  // marketing order + campaign
  draft: "neutral",
  live: "success",
  completed: "neutral",
  paused: "warning",
  // invoice
  paid: "success",
  partial: "warning",
  overdue: "danger",
};

export function StatusPill({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const tone = STATUS_TONE[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONE_CLASS[tone],
        className,
      )}
    >
      {label ?? humanize(status)}
    </span>
  );
}

/** Neutral category/medium chip (Equipment, Talent, Hoarding, TV, ...). */
export function CategoryChip({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 whitespace-nowrap",
        className,
      )}
    >
      {label ?? humanize(value)}
    </span>
  );
}
