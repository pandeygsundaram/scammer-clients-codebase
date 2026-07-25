"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { HOUR_ROW_HEIGHT, statusStyle } from "../config";
import { GRID_HEIGHT, GRID_HOURS, hourLabel, layoutDayEvents, nowLineOffset } from "../timeGrid";
import type { CalendarEventRow } from "../types";
import { WEEKDAY_LABELS, isSameDay, toISODate } from "../utils";

export function WeekView({
  days,
  today,
  eventsByDate,
  onOpenEvent,
}: {
  /** Mon..Sun of the visible week. */
  days: Date[];
  today: Date;
  eventsByDate: Record<string, CalendarEventRow[]>;
  onOpenEvent: (event: CalendarEventRow) => void;
}) {
  const nowOffset = days.some((d) => isSameDay(d, today)) ? nowLineOffset(new Date()) : null;

  return (
    <Card className="rounded-2xl border-zinc-200/80 overflow-hidden">
      <CardContent className="p-0">
        {/* Day headers, aligned to the 64px gutter the hour labels occupy. */}
        <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-zinc-100">
          <div />
          {days.map((day, i) => {
            const isToday = isSameDay(day, today);
            return (
              <div
                key={toISODate(day)}
                className={cn(
                  "py-2.5 text-center border-l border-zinc-100",
                  isToday && "bg-[#007FFF]/[0.04]",
                )}
              >
                <p className="text-[10px] text-zinc-400 uppercase tracking-wider" style={{ fontWeight: 500 }}>
                  {WEEKDAY_LABELS[i]}
                </p>
                <p
                  className={cn(
                    "mt-1 mx-auto text-[13px] h-6 w-6 rounded-full flex items-center justify-center",
                    isToday ? "bg-[#007FFF] text-white" : "text-zinc-700",
                  )}
                  style={{ fontWeight: isToday ? 600 : 500 }}
                >
                  {day.getDate()}
                </p>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <div
            className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] relative min-w-[820px]"
            style={{ height: GRID_HEIGHT }}
          >
            {/* Hour gutter + horizontal rules */}
            <div className="relative border-r border-zinc-100">
              {GRID_HOURS.map((hour, i) => (
                <div
                  key={hour}
                  className="absolute left-0 right-1.5 text-[10px] text-zinc-400 text-right -translate-y-1/2"
                  style={{ top: i * HOUR_ROW_HEIGHT }}
                >
                  {hourLabel(hour)}
                </div>
              ))}
            </div>

            {days.map((day) => {
              const iso = toISODate(day);
              const positioned = layoutDayEvents(eventsByDate[iso] || [], iso);

              return (
                <div key={iso} className="relative border-l border-zinc-100">
                  {GRID_HOURS.map((hour, i) => (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 border-t border-zinc-50"
                      style={{ top: i * HOUR_ROW_HEIGHT }}
                    />
                  ))}

                  {positioned.map(({ event, top, height, column, columns }) => {
                    const style = statusStyle(event.status);
                    const width = 100 / columns;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onOpenEvent(event)}
                        title={event.title}
                        className={cn(
                          "absolute rounded-lg border px-1.5 py-1 text-left overflow-hidden cursor-pointer hover:brightness-95 transition",
                          style.block,
                        )}
                        style={{
                          top,
                          height,
                          left: `calc(${column * width}% + 2px)`,
                          width: `calc(${width}% - 4px)`,
                        }}
                      >
                        <p
                          className={cn("text-[11px] leading-tight truncate", style.text)}
                          style={{ fontWeight: 600 }}
                        >
                          {event.title}
                        </p>
                        {height > 42 && (
                          <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                            {event.all_day ? "All day" : `${event.start_time?.slice(0, 5)}-${event.end_time?.slice(0, 5)}`}
                          </p>
                        )}
                        {height > 62 && event.counterparty && (
                          <p className="text-[10px] text-zinc-400 truncate">
                            {event.counterparty.name}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {nowOffset !== null && (
              <div
                className="absolute left-16 right-0 pointer-events-none z-10"
                style={{ top: nowOffset }}
              >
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
