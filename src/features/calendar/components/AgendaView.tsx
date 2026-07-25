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
  formatTimeRange,
  fromISODate,
  groupEventsByStartDate,
} from "../utils";

/** Chronological list, grouped by day, two cards per row - the Agenda tab. */
export function AgendaView({
  events,
  todayIso,
  itemNoun,
  onOpenEvent,
}: {
  events: CalendarEventRow[];
  todayIso: string;
  itemNoun: { singular: string; plural: string };
  onOpenEvent: (event: CalendarEventRow) => void;
}) {
  const groups = groupEventsByStartDate(events);

  if (groups.length === 0) {
    return (
      <Card className="rounded-2xl border-zinc-200/80">
        <CardContent className="py-16 flex flex-col items-center gap-2 text-center">
          <div className="h-12 w-12 rounded-2xl bg-zinc-100 flex items-center justify-center">
            <CalendarDays className="h-6 w-6 text-zinc-300" />
          </div>
          <p className="text-[13px] text-zinc-500" style={{ fontWeight: 500 }}>
            Nothing scheduled
          </p>
          <p className="text-[12px] text-zinc-400">
            No {itemNoun.plural} in the next 30 days.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map(({ date, events: dayEvents }) => {
        const isToday = date === todayIso;
        const total = dayEvents.reduce((sum, e) => sum + e.amount, 0);
        const parsed = fromISODate(date);

        return (
          <div key={date}>
            <div className="flex items-center gap-3 mb-3">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3 py-1.5 shrink-0",
                  isToday ? "bg-[#007FFF]/10" : "bg-zinc-100/70",
                )}
              >
                <CalendarDays
                  className={cn("h-3.5 w-3.5", isToday ? "text-[#007FFF]" : "text-zinc-400")}
                />
                <span
                  className={cn("text-[13px]", isToday ? "text-[#007FFF]" : "text-zinc-700")}
                  style={{ fontWeight: 600 }}
                >
                  {isToday
                    ? "Today"
                    : parsed.toLocaleDateString("en-IN", { weekday: "long" })}
                </span>
                <span className="text-[12px] text-zinc-400">
                  {parsed.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              <div className="flex-1 h-px bg-zinc-100" />

              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className="text-[11px] rounded-lg border-zinc-200 text-zinc-600">
                  {dayEvents.length}{" "}
                  {dayEvents.length === 1 ? itemNoun.singular : itemNoun.plural}
                </Badge>
                {total > 0 && (
                  <span className="text-[12px] text-zinc-700" style={{ fontWeight: 600 }}>
                    {formatCurrency(total)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {dayEvents.map((event) => {
                const sStyle = statusStyle(event.status);
                const tStyle = typeStyle(event.type_key);
                const TypeIcon = tStyle.icon;

                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => onOpenEvent(event)}
                    className="text-left rounded-xl border border-zinc-200/80 bg-white p-3.5 hover:border-[#007FFF]/30 hover:bg-[#007FFF]/[0.02] transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", sStyle.dot)} />
                      <span className="text-[12px] text-zinc-600" style={{ fontWeight: 500 }}>
                        {formatTimeRange(event)}
                      </span>
                      {event.duration_hours ? (
                        <span className="text-[11px] text-zinc-300">
                          ({formatDuration(event.duration_hours)})
                        </span>
                      ) : null}
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] px-2 py-0 ml-auto shrink-0", sStyle.className)}
                      >
                        {event.status_label}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                          tStyle.bg,
                          tStyle.border,
                        )}
                      >
                        <TypeIcon className={cn("h-4 w-4", tStyle.color)} />
                      </div>
                      <p className="text-[14px] text-zinc-900 truncate" style={{ fontWeight: 600 }}>
                        {event.title}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2 pl-[42px]">
                      {event.counterparty ? (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="h-4 w-4 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                            <span className="text-[7px] text-zinc-500" style={{ fontWeight: 600 }}>
                              {event.counterparty.initials}
                            </span>
                          </div>
                          <span className="text-[11px] text-zinc-500 truncate">
                            {event.counterparty.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-zinc-400 truncate">
                          {event.project || event.type_label}
                        </span>
                      )}
                      {event.amount > 0 && (
                        <span className="text-[13px] text-zinc-900 shrink-0" style={{ fontWeight: 600 }}>
                          {formatCurrency(event.amount)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
