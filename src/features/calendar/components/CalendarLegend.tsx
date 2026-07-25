"use client";

import { cn } from "@/lib/utils";
import { statusStyle, typeStyle } from "../config";
import type { CalendarFilterOption } from "../types";

/**
 * The type + status key under the toolbar.
 *
 * Type chips double as one-click filters (clicking "Equipment" is the same as
 * picking it in the dropdown); status entries are a legend only, since the
 * colours already appear on every event.
 */
export function CalendarLegend({
  legendLabel,
  typeOptions,
  statusOptions,
  activeType,
  onTypeChange,
}: {
  legendLabel: string;
  typeOptions: CalendarFilterOption[];
  statusOptions: CalendarFilterOption[];
  activeType: string;
  onTypeChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
      {typeOptions.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider">
            {legendLabel}:
          </span>
          {typeOptions.map((option) => {
            const style = typeStyle(option.key);
            const Icon = style.icon;
            const active = activeType === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => onTypeChange(active ? "all" : option.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-[12px] transition-colors cursor-pointer",
                  active
                    ? cn(style.bg, style.color, "ring-1 ring-inset", style.border)
                    : "text-zinc-500 hover:bg-zinc-50",
                )}
                style={{ fontWeight: active ? 600 : 400 }}
              >
                <Icon className={cn("h-3.5 w-3.5", style.color)} />
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      {statusOptions.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider">STATUS:</span>
          {statusOptions.map((option) => (
            <span
              key={option.key}
              className="inline-flex items-center gap-1.5 text-[12px] text-zinc-500"
            >
              <span className={cn("h-2 w-2 rounded-full", statusStyle(option.key).dot)} />
              {option.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
