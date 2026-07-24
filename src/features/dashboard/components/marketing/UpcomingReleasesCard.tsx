"use client";

import React from "react";
import {
  SectionCard,
  SectionEmpty,
  type MarketingDashboard,
} from "@/features/dashboard";
import { mediumDot, mediumLabel } from "./mediums";

type Release = MarketingDashboard["upcoming_releases"][number];

/** "2026-10-12" -> { day: "12", month: "OCT" } for the small date tile. */
function dateTile(iso: string | null | undefined): { day: string; month: string } {
  if (!iso) return { day: "--", month: "" };
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return { day: "--", month: "" };
  return {
    day: String(parsed.getDate()),
    month: parsed
      .toLocaleDateString("en-US", { month: "short" })
      .toUpperCase(),
  };
}

export function UpcomingReleasesCard({ releases }: { releases: Release[] }) {
  const rows = releases ?? [];

  return (
    <SectionCard title="Upcoming Releases">
      {rows.length === 0 ? (
        <SectionEmpty message="Nothing scheduled to go live yet." />
      ) : (
        <div className="space-y-3">
          {rows.map((release) => {
            const tile = dateTile(release.date);
            return (
              <div key={release.id} className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-zinc-50 ring-1 ring-zinc-200/80">
                  <span className="text-sm font-bold leading-none text-zinc-900">
                    {tile.day}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium uppercase leading-none tracking-wide text-zinc-500">
                    {tile.month}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {release.title || "Untitled release"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${mediumDot(
                        release.medium,
                      )}`}
                    />
                    <span className="truncate">
                      {mediumLabel(release.medium)}
                      {release.detail ? ` (${release.detail})` : ""}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
