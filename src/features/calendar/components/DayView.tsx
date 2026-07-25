"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { HOUR_ROW_HEIGHT, statusStyle, typeStyle } from "../config";
import { GRID_HEIGHT, GRID_HOURS, hourLabel, layoutDayEvents, nowLineOffset } from "../timeGrid";
import type { CalendarEventRow } from "../types";
import { formatCurrency, formatFullDate, formatTimeRange, isSameDay, toISODate } from "../utils";

export function DayView({
  date,
  today,
  events,
  itemNoun,
  onOpenEvent,
}: {
  date: Date;
  today: Date;
  events: CalendarEventRow[];
  itemNoun: { singular: string; plural: string };
  onOpenEvent: (event: CalendarEventRow) => void;
}) {
  const iso = toISODate(date);
  const positioned = layoutDayEvents(events, iso);
  const nowOffset = isSameDay(date, today) ? nowLineOffset(new Date()) : null;

  // Per-day share, so a multi-day booking does not inflate a single day.
  const revenue = events.reduce(
    (sum, e) => sum + (e.duration_days ? e.amount / e.duration_days : e.amount),
    0,
  );

  return (
    <Card className="rounded-2xl border-zinc-200/80 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-zinc-100 bg-[#007FFF]/[0.03]">
          <div>
            <p className="text-[14px] text-zinc-900" style={{ fontWeight: 600 }}>
              {formatFullDate(iso)}
            </p>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {events.length} {events.length === 1 ? itemNoun.singular : itemNoun.plural} scheduled
              {isSameDay(date, today) ? " · Today" : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider">Day revenue</p>
            <p className="text-[16px] text-zinc-900" style={{ fontWeight: 700 }}>
              {formatCurrency(revenue)}
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-[84px_minmax(0,1fr)] relative"
          style={{ height: GRID_HEIGHT }}
        >
          <div className="relative border-r border-zinc-100">
            {GRID_HOURS.map((hour, i) => (
              <div
                key={hour}
                className="absolute left-0 right-2 text-[11px] text-zinc-400 text-right -translate-y-1/2"
                style={{ top: i * HOUR_ROW_HEIGHT }}
              >
                {hourLabel(hour).replace(" ", ":00 ")}
              </div>
            ))}
          </div>

          <div className="relative">
            {GRID_HOURS.map((hour, i) => (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-zinc-50"
                style={{ top: i * HOUR_ROW_HEIGHT }}
              />
            ))}

            {positioned.map(({ event, top, height, column, columns }) => {
              const sStyle = statusStyle(event.status);
              const tStyle = typeStyle(event.type_key);
              const TypeIcon = tStyle.icon;
              const width = 100 / columns;

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onOpenEvent(event)}
                  className={cn(
                    "absolute rounded-xl border p-3 text-left overflow-hidden cursor-pointer hover:brightness-95 transition",
                    sStyle.block,
                  )}
                  style={{
                    top,
                    height,
                    left: `calc(${column * width}% + 4px)`,
                    width: `calc(${width}% - 8px)`,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <TypeIcon className={cn("h-3.5 w-3.5 shrink-0", tStyle.color)} />
                    <span className={cn("text-[13px] truncate", sStyle.text)} style={{ fontWeight: 600 }}>
                      {event.title}
                    </span>
                  </div>

                  {height > 56 && (
                    <p className="text-[11px] text-zinc-500 mt-1">{formatTimeRange(event)}</p>
                  )}
                  {height > 82 && event.project && (
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">{event.project}</p>
                  )}
                  {height > 110 && (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge
                        variant="outline"
                        className={cn("text-[9px] px-1.5 py-0", sStyle.className)}
                      >
                        {event.status_label}
                      </Badge>
                      {event.amount > 0 && (
                        <span className="text-[11px] text-zinc-700" style={{ fontWeight: 600 }}>
                          {formatCurrency(event.amount)}
                        </span>
                      )}
                    </div>
                  )}
                  {height > 140 && event.counterparty && (
                    <p className="text-[11px] text-zinc-500 mt-2 truncate">
                      {event.counterparty.name}
                    </p>
                  )}
                </button>
              );
            })}

            {nowOffset !== null && (
              <div className="absolute left-0 right-0 pointer-events-none z-10" style={{ top: nowOffset }}>
                <div className="relative h-px bg-red-500">
                  <span className="absolute -left-1 -top-[3px] h-[7px] w-[7px] rounded-full bg-red-500" />
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
