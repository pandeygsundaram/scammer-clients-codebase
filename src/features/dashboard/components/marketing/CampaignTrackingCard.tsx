"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CategoryChip,
  SectionCard,
  SectionEmpty,
  StatusPill,
  clampPercent,
  inrCompact,
  type MarketingCampaign,
} from "@/features/dashboard";
import { mediumLabel, pct } from "./mediums";

function endsIn(days: number | null | undefined): string {
  const n = Number(days);
  if (!Number.isFinite(n)) return "End date not set";
  if (n <= 0) return "Ends today";
  return `Ends in ${n} day${n === 1 ? "" : "s"}`;
}

function CampaignRow({ campaign }: { campaign: MarketingCampaign }) {
  const percent = clampPercent(campaign.spent_percent);
  const mediums = campaign.mediums ?? [];

  return (
    <div className="rounded-xl border border-zinc-200/80 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 text-sm font-semibold text-blue-600">
          {campaign.name || "Untitled campaign"}
        </p>
        <StatusPill status={campaign.status} />
      </div>

      {mediums.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {mediums.map((medium) => (
            <CategoryChip
              key={medium}
              value={medium}
              label={mediumLabel(medium)}
            />
          ))}
        </div>
      ) : null}

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-xs text-zinc-500">
          Budget Spent:{" "}
          <span className="font-medium text-zinc-700">
            {inrCompact(campaign.spent)}
          </span>{" "}
          / {inrCompact(campaign.budget)}
        </p>
        <span className="shrink-0 text-xs font-semibold text-zinc-700">
          {pct(percent)}%
        </span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            campaign.at_risk ? "bg-amber-500" : "bg-blue-600",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p
        className={cn(
          "mt-2 text-xs",
          campaign.at_risk ? "text-amber-600" : "text-zinc-500",
        )}
      >
        {campaign.at_risk
          ? `Approaching budget limit (${endsIn(campaign.ends_in_days)})`
          : endsIn(campaign.ends_in_days)}
      </p>
    </div>
  );
}

export function CampaignTrackingCard({
  campaigns,
}: {
  campaigns: MarketingCampaign[];
}) {
  const rows = campaigns ?? [];

  return (
    <SectionCard
      title="Active Campaign Tracking"
      headerRight={<BarChart3 className="h-4 w-4 text-zinc-400" aria-hidden />}
    >
      {rows.length === 0 ? (
        <SectionEmpty message="No active campaigns right now." />
      ) : (
        <div className="space-y-3">
          {rows.map((campaign) => (
            <CampaignRow key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
