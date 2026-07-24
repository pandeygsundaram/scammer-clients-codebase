"use client";

import React from "react";
import Link from "next/link";
import { SectionCard, SectionEmpty } from "../SectionCard";
import { relativeTime } from "../../lib/format";
import type { RentalDashboard } from "../../types";

export function DisputesCard({
  disputes,
}: {
  disputes: RentalDashboard["disputes"];
}) {
  const items = disputes?.items ?? [];
  const openCount = Number(disputes?.open_count) || items.length;

  return (
    <SectionCard
      title="Disputes"
      badge={
        openCount > 0 ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-100 px-1.5 text-[11px] font-semibold text-red-600">
            {openCount}
          </span>
        ) : null
      }
    >
      {items.length === 0 ? (
        <SectionEmpty message="No open disputes. Everything looks settled." />
      ) : (
        <div className="divide-y divide-zinc-100">
          {items.map((dispute) => (
            <div
              key={dispute.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-900">
                  {dispute.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  Reported by: {dispute.reported_by || "Unknown"}
                  {relativeTime(dispute.created_at)
                    ? ` - ${relativeTime(dispute.created_at)}`
                    : ""}
                </p>
              </div>
              <Link
                href="/rental/orders"
                className="shrink-0 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
              >
                Resolve
              </Link>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
