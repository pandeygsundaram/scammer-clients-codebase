"use client";

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import {
  SectionCard,
  clampPercent,
  type ProfileStrengthItem,
} from "@/features/dashboard";
import { cn } from "@/lib/utils";

function ProgressRing({ percent }: { percent: number }) {
  const value = clampPercent(percent);
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 72 72">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="#E4E4E7"
          strokeWidth="7"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="#2563EB"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[17px] font-bold text-zinc-900">
        {Math.round(value)}%
      </span>
    </div>
  );
}

export function ProfileStrengthCard({
  percent,
  label,
  subtitle,
  items,
}: {
  percent: number;
  label: string;
  subtitle: string;
  items: ProfileStrengthItem[];
}) {
  return (
    <SectionCard title="Profile Strength">
      <div className="flex items-center gap-4">
        <ProgressRing percent={percent} />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-zinc-900">
            {label || "Keep going"}
          </p>
          {subtitle ? (
            <p className="mt-0.5 text-[13px] text-zinc-500">{subtitle}</p>
          ) : null}
        </div>
      </div>

      {items.length > 0 ? (
        // Same section list the Settings ProfileStrengthCard shows (cast: 12,
        // crew: 4). Scrolls so a long list does not blow out the card height.
        <ul className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.name} className="flex items-center gap-2.5">
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-zinc-300" />
              )}
              <span
                className={cn(
                  "flex-1 text-[13px] font-medium",
                  item.done ? "text-zinc-400 line-through" : "text-zinc-700",
                )}
              >
                {item.name}
              </span>
              {!item.done ? (
                <span className="shrink-0 text-[11px] font-semibold text-zinc-400">
                  {Math.round(clampPercent(item.percentage))}%
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </SectionCard>
  );
}
