"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { ratioPercent } from "../lib/format";
import type { InventoryRow } from "../types";

/**
 * "Inventory Overview" / "Inventory by Medium" rows: icon, label, a
 * booked-vs-total mini bar and the raw counts. Bar turns amber once the
 * category is nearly exhausted, which is what the screenshots show for
 * Vehicles 9/10.
 */
export function InventoryBars({
  rows,
  icons,
  showUnit = false,
}: {
  rows: InventoryRow[];
  icons?: Record<string, React.ElementType>;
  showUnit?: boolean;
}) {
  return (
    <div className="space-y-4">
      {rows.map((row) => {
        const percent = ratioPercent(row.booked, row.total);
        const Icon = icons?.[row.key];
        const tight = percent >= 85;

        return (
          <div key={row.key} className="flex items-center gap-3">
            <span className="flex w-[110px] shrink-0 items-center gap-2 text-sm text-zinc-700">
              {Icon ? (
                <Icon className="h-4 w-4 shrink-0 text-zinc-400" />
              ) : null}
              <span className="truncate">{row.label}</span>
            </span>

            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  tight ? "bg-amber-500" : "bg-blue-600",
                )}
                style={{ width: `${percent}%` }}
              />
            </div>

            <span className="w-[86px] shrink-0 text-right text-xs font-medium text-zinc-600">
              {row.booked}/{row.total}
              {showUnit && row.unit ? (
                <span className="ml-1 font-normal text-zinc-400">
                  {row.unit}
                </span>
              ) : null}
            </span>
          </div>
        );
      })}
    </div>
  );
}
