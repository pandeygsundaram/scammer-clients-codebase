/** Date, time and money helpers shared by the four calendar views. */

import type { CalendarEventRow, CalendarViewMode } from "./types";

export const WEEKDAY_LABELS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

/** `YYYY-MM-DD` in local time - `toISOString()` would shift across midnight. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Parse `YYYY-MM-DD` as a local date, not UTC midnight. */
export function fromISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeek(date: Date): Date {
  const day = date.getDay(); // 0 = Sunday
  return addDays(date, day === 0 ? -6 : 1 - day); // weeks start Monday
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toISODate(a) === toISODate(b);
}

/**
 * The window each view asks the API for.
 *
 * Month sends the whole 6-week grid, not just the month, so leading and
 * trailing days still paint. Agenda looks 30 days ahead from today.
 */
export function windowForView(
  view: CalendarViewMode,
  anchor: Date,
): { start: Date; end: Date } {
  if (view === "day") return { start: anchor, end: anchor };
  if (view === "week") {
    const start = startOfWeek(anchor);
    return { start, end: addDays(start, 6) };
  }
  if (view === "agenda") return { start: anchor, end: addDays(anchor, 30) };

  const gridStart = startOfWeek(startOfMonth(anchor));
  return { start: gridStart, end: addDays(gridStart, 41) };
}

/** How prev/next steps, per view. */
export function shiftAnchor(view: CalendarViewMode, anchor: Date, direction: 1 | -1): Date {
  if (view === "month") {
    return new Date(anchor.getFullYear(), anchor.getMonth() + direction, 1);
  }
  if (view === "week") return addDays(anchor, 7 * direction);
  if (view === "day") return addDays(anchor, direction);
  return addDays(anchor, 30 * direction); // agenda pages by its own span
}

/** The label between the prev/next chevrons. */
export function periodLabel(view: CalendarViewMode, anchor: Date): string {
  if (view === "month") {
    return anchor.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  }
  if (view === "week") {
    const start = startOfWeek(anchor);
    const end = addDays(start, 6);
    const startPart = start.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      ...(start.getFullYear() === end.getFullYear() ? {} : { year: "numeric" }),
    });
    const endPart = end.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${startPart} - ${endPart}`;
  }
  if (view === "day") {
    return anchor.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return "Upcoming";
}

export function formatFullDate(iso: string): string {
  return fromISODate(iso).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatShortDate(iso: string): string {
  return fromISODate(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** `15:00:00` -> `03:00 PM`. All-day events render as "All day". */
export function formatTime(value: string | null): string {
  if (!value) return "";
  const [hourRaw, minute] = value.split(":");
  const hour = Number(hourRaw);
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(display).padStart(2, "0")}:${minute} ${suffix}`;
}

export function formatTimeRange(event: CalendarEventRow): string {
  if (event.all_day) return "All day";
  return `${formatTime(event.start_time)} - ${formatTime(event.end_time)}`;
}

export function formatDuration(hours: number | null): string {
  if (!hours) return "";
  const rounded = Number.isInteger(hours) ? hours : Number(hours.toFixed(1));
  return `${rounded} hr${rounded === 1 ? "" : "s"}`;
}

/** Rupees, grouped Indian-style. Whole rupees - the API never sends paise. */
export function formatCurrency(amount: number): string {
  return `₹${Math.round(amount || 0).toLocaleString("en-IN")}`;
}

/** Minutes past midnight, used to position a block on the time grid. */
export function minutesFromMidnight(value: string | null): number | null {
  if (!value) return null;
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

/** Every date an event covers, clipped to the visible window. */
export function eventDatesInRange(
  event: CalendarEventRow,
  windowStart: Date,
  windowEnd: Date,
): string[] {
  if (!event.start_date) return [];
  const start = fromISODate(event.start_date);
  const end = fromISODate(event.end_date || event.start_date);

  const from = start < windowStart ? windowStart : start;
  const to = end > windowEnd ? windowEnd : end;

  const dates: string[] = [];
  for (let cursor = from; cursor <= to; cursor = addDays(cursor, 1)) {
    dates.push(toISODate(cursor));
  }
  return dates;
}

/** Date -> the events touching it, for the month grid and the day panel. */
export function groupEventsByDate(
  events: CalendarEventRow[],
  windowStart: Date,
  windowEnd: Date,
): Record<string, CalendarEventRow[]> {
  const map: Record<string, CalendarEventRow[]> = {};
  for (const event of events) {
    for (const iso of eventDatesInRange(event, windowStart, windowEnd)) {
      (map[iso] ||= []).push(event);
    }
  }
  return map;
}

/** Agenda groups by the event's own start date, chronologically. */
export function groupEventsByStartDate(
  events: CalendarEventRow[],
): { date: string; events: CalendarEventRow[] }[] {
  const map = new Map<string, CalendarEventRow[]>();
  for (const event of events) {
    if (!event.start_date) continue;
    const bucket = map.get(event.start_date) || [];
    bucket.push(event);
    map.set(event.start_date, bucket);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, rows]) => ({
      date,
      events: rows.sort((a, b) => (a.start_time || "").localeCompare(b.start_time || "")),
    }));
}

/** The 42 cells of a month grid, starting on the Monday before the 1st. */
export function monthGridDays(anchor: Date): Date[] {
  const gridStart = startOfWeek(startOfMonth(anchor));
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
}
