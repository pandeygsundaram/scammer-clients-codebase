"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { statusStyle } from "../config";
import type { CalendarEventRow } from "../types";
import { WEEKDAY_LABELS, isSameDay, toISODate } from "../utils";

/** How many event chips fit in a day cell before collapsing to "+N more". */
const MAX_CHIPS = 3;

export function MonthView({
  days,
  anchor,
  today,
  eventsByDate,
  selectedDate,
  onSelectDate,
  onOpenEvent,
}: {
  /** The 42 grid cells, Monday-first. */
  days: Date[];
  anchor: Date;
  today: Date;
  eventsByDate: Record<string, CalendarEventRow[]>;
  selectedDate: string | null;
  onSelectDate: (iso: string) => void;
  onOpenEvent: (event: CalendarEventRow) => void;
}) {
  return (
    <Card className="rounded-2xl border-zinc-200/80 overflow-hidden">
      <CardContent className="p-0">
        <div className="grid grid-cols-7 border-b border-zinc-100">
          {WEEKDAY_LABELS.map((day) => (
            <div
              key={day}
              className="text-[10px] text-zinc-400 text-center py-2.5 uppercase tracking-wider"
              style={{ fontWeight: 500 }}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day) => {
            const iso = toISODate(day);
            const dayEvents = eventsByDate[iso] || [];
            const inMonth = day.getMonth() === anchor.getMonth();
            const isToday = isSameDay(day, today);
            const isSelected = iso === selectedDate;
            const hidden = Math.max(dayEvents.length - MAX_CHIPS, 0);

            return (
              <div
                key={iso}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(iso)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDate(iso);
                  }
                }}
                className={cn(
                  "min-h-[112px] border-b border-r border-zinc-100 p-1.5 flex flex-col gap-1 text-left transition-colors cursor-pointer",
                  !inMonth && "bg-zinc-50/40",
                  isSelected
                    ? "bg-[#007FFF]/[0.06] ring-1 ring-inset ring-[#007FFF]/30"
                    : "hover:bg-zinc-50/70",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "text-[12px] h-6 w-6 rounded-full flex items-center justify-center",
                      isToday && "bg-[#007FFF] text-white",
                      !isToday && !inMonth && "text-zinc-300",
                      !isToday && inMonth && "text-zinc-700",
                    )}
                    style={{ fontWeight: isToday || isSelected ? 600 : 400 }}
                  >
                    {day.getDate()}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] text-zinc-400" style={{ fontWeight: 500 }}>
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                {dayEvents.slice(0, MAX_CHIPS).map((event) => {
                  const style = statusStyle(event.status);
                  return (
                    <button
                      key={`${iso}-${event.id}`}
                      type="button"
                      title={event.title}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEvent(event);
                      }}
                      className={cn(
                        "w-full flex items-center gap-1 rounded-md border px-1.5 py-1 text-left cursor-pointer",
                        style.block,
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dot)} />
                      <span className={cn("text-[10.5px] truncate", style.text)} style={{ fontWeight: 500 }}>
                        {event.title}
                      </span>
                    </button>
                  );
                })}

                {hidden > 0 && (
                  <span className="text-[10px] text-zinc-400 pl-1">+{hidden} more</span>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
