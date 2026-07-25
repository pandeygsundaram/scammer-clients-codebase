"use client";

import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { statusStyle, typeStyle } from "../config";
import type { CalendarEventRow } from "../types";
import {
  formatCurrency,
  formatDuration,
  formatFullDate,
  formatTimeRange,
} from "../utils";

/**
 * The right-hand card in Month view: everything on the selected date, plus the
 * day's revenue / count. Week, Day and Agenda hide it and take the full width.
 */
export function DayEventsPanel({
  selectedDate,
  todayIso,
  events,
  itemNoun,
  onOpenEvent,
}: {
  selectedDate: string | null;
  todayIso: string;
  events: CalendarEventRow[];
  itemNoun: { singular: string; plural: string };
  onOpenEvent: (event: CalendarEventRow) => void;
}) {
  // A booking spanning the selected date contributes its per-day share, which
  // is how the month grid's tiles are counted too.
  const revenue = events.reduce(
    (sum, event) =>
      sum +
      (event.duration_days ? event.amount / event.duration_days : event.amount),
    0,
  );

  return (
    // Bounded to the viewport and sticky, so a long day never pushes the
    // totals card out of reach while the month grid scrolls beside it.
    <div className="flex flex-col gap-3 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)]">
      <Card className="rounded-2xl border-zinc-200/80 flex min-h-0 flex-col">
        <CardContent className="p-4 flex min-h-0 flex-col">
          <div className="flex items-start justify-between gap-2 mb-3 shrink-0">
            <div className="min-w-0">
              <p
                className="text-[13px] text-zinc-900"
                style={{ fontWeight: 600 }}
              >
                {selectedDate ? formatFullDate(selectedDate) : "Select a date"}
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {events.length}{" "}
                {events.length === 1 ? itemNoun.singular : itemNoun.plural}
              </p>
            </div>
            {selectedDate === todayIso && (
              <Badge className="text-[10px] bg-[#007FFF]/10 text-[#007FFF] border-[#007FFF]/20 rounded-lg shrink-0">
                Today
              </Badge>
            )}
          </div>

          {events.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-2 text-center">
              <div className="h-10 w-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                <CalendarDays className="h-5 w-5 text-zinc-300" />
              </div>
              <p className="text-[12px] text-zinc-400">
                No {itemNoun.plural} on this date
              </p>
            </div>
          ) : (
            // A plain overflow container, not ScrollArea: that primitive's
            // viewport is height:100%, which is indeterminate inside a
            // max-height-only parent, so it never actually clips.
            <div className="space-y-2 min-h-0 flex-1 overflow-y-auto max-h-[520px] pr-1 -mr-1">
              {events.map((event) => {
                const sStyle = statusStyle(event.status);
                const tStyle = typeStyle(event.type_key);
                const TypeIcon = tStyle.icon;

                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onOpenEvent(event)}
                    className="w-full text-left p-3 rounded-xl border border-zinc-200/80 hover:border-[#007FFF]/30 hover:bg-[#007FFF]/[0.02] transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0",
                          sStyle.dot,
                        )}
                      />
                      <span
                        className="text-[11px] text-zinc-500"
                        style={{ fontWeight: 500 }}
                      >
                        {formatTimeRange(event)}
                      </span>
                      {event.duration_hours ? (
                        <span className="text-[10px] text-zinc-300">
                          ({formatDuration(event.duration_hours)})
                        </span>
                      ) : null}
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[9px] px-1.5 py-0 ml-auto shrink-0",
                          sStyle.className,
                        )}
                      >
                        {event.status_label}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mb-1.5">
                      <div
                        className={cn(
                          "h-6 w-6 rounded-md flex items-center justify-center shrink-0 border",
                          tStyle.bg,
                          tStyle.border,
                        )}
                      >
                        <TypeIcon className={cn("h-3 w-3", tStyle.color)} />
                      </div>
                      <p
                        className="text-[12px] text-zinc-900 truncate"
                        style={{ fontWeight: 500 }}
                      >
                        {event.title}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-8">
                      {event.counterparty ? (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="h-4 w-4 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                            <span
                              className="text-[7px] text-zinc-500"
                              style={{ fontWeight: 600 }}
                            >
                              {event.counterparty.initials}
                            </span>
                          </div>
                          <span className="text-[10px] text-zinc-500 truncate">
                            {event.counterparty.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-zinc-400 truncate">
                          {event.type_label}
                        </span>
                      )}
                      {event.amount > 0 && (
                        <span
                          className="text-[11px] text-zinc-800 shrink-0"
                          style={{ fontWeight: 600 }}
                        >
                          {formatCurrency(event.amount)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {events.length > 0 && (
        <Card className="rounded-2xl border-zinc-200/80 shrink-0">
          <CardContent className="p-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 bg-zinc-50 rounded-xl text-center">
                <p className="text-[10px] text-zinc-400 uppercase tracking-wide">
                  Revenue
                </p>
                <p
                  className="text-[15px] text-zinc-900 mt-0.5"
                  style={{ fontWeight: 700 }}
                >
                  {formatCurrency(revenue)}
                </p>
              </div>
              <div className="p-2.5 bg-zinc-50 rounded-xl text-center">
                <p className="text-[10px] text-zinc-400 uppercase tracking-wide capitalize">
                  {itemNoun.plural}
                </p>
                <p
                  className="text-[15px] text-zinc-900 mt-0.5"
                  style={{ fontWeight: 700 }}
                >
                  {events.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
