/** Positioning maths shared by the Week and Day time grids. */

import { GRID_END_HOUR, GRID_START_HOUR, HOUR_ROW_HEIGHT } from "./config";
import type { CalendarEventRow } from "./types";
import { minutesFromMidnight } from "./utils";

export const GRID_HOURS = Array.from(
  { length: GRID_END_HOUR - GRID_START_HOUR + 1 },
  (_, i) => GRID_START_HOUR + i,
);

export const GRID_HEIGHT = (GRID_END_HOUR - GRID_START_HOUR + 1) * HOUR_ROW_HEIGHT;

/** Pixels from the top of the grid for a given minute-of-day. */
export function offsetForMinutes(minutes: number): number {
  return ((minutes - GRID_START_HOUR * 60) / 60) * HOUR_ROW_HEIGHT;
}

export interface PositionedEvent {
  event: CalendarEventRow;
  top: number;
  height: number;
  /** 0-based slot among the events it overlaps. */
  column: number;
  /** How many slots that overlap cluster needs. */
  columns: number;
}

/** Minimum block height, so a 15-minute booking is still clickable. */
const MIN_HEIGHT = 26;

/**
 * Lay events out on a single day column.
 *
 * All-day events (and events spilling in from a previous day) are pinned to the
 * full grid so they still show; timed events are placed by their start/end and
 * packed into columns so overlaps sit side by side rather than on top of each
 * other.
 */
export function layoutDayEvents(events: CalendarEventRow[], dateIso: string): PositionedEvent[] {
  const spans = events.map((event) => {
    const startsToday = event.start_date === dateIso;
    const startMin = startsToday ? minutesFromMidnight(event.start_time) : null;
    const endMin = minutesFromMidnight(event.end_time);

    // No usable time, or the block began on an earlier day: fill the column.
    if (startMin === null || endMin === null) {
      return { event, start: GRID_START_HOUR * 60, end: (GRID_END_HOUR + 1) * 60 };
    }
    // Wraps past midnight - clip at the bottom of the grid.
    const end = endMin <= startMin ? (GRID_END_HOUR + 1) * 60 : endMin;
    return { event, start: startMin, end };
  });

  spans.sort((a, b) => a.start - b.start || a.end - b.end);

  // Greedy cluster packing: consecutive overlapping events share a cluster and
  // each takes the first free column within it.
  const positioned: PositionedEvent[] = [];
  let cluster: typeof spans = [];
  let clusterEnd = -1;

  const flush = () => {
    if (!cluster.length) return;
    const columnEnds: number[] = [];
    const assigned = cluster.map((span) => {
      let column = columnEnds.findIndex((end) => end <= span.start);
      if (column === -1) {
        column = columnEnds.length;
        columnEnds.push(span.end);
      } else {
        columnEnds[column] = span.end;
      }
      return { span, column };
    });

    for (const { span, column } of assigned) {
      const top = offsetForMinutes(span.start);
      const height = Math.max(offsetForMinutes(span.end) - top, MIN_HEIGHT);
      positioned.push({
        event: span.event,
        top,
        height,
        column,
        columns: columnEnds.length,
      });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const span of spans) {
    if (cluster.length && span.start >= clusterEnd) flush();
    cluster.push(span);
    clusterEnd = Math.max(clusterEnd, span.end);
  }
  flush();

  return positioned;
}

/** Pixel offset of the "now" line, or null when now is outside the grid. */
export function nowLineOffset(now: Date): number | null {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < GRID_START_HOUR * 60 || minutes > (GRID_END_HOUR + 1) * 60) return null;
  return offsetForMinutes(minutes);
}

/** `6` -> `6 AM`. */
export function hourLabel(hour: number): string {
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}
