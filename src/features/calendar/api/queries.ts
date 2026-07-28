import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCalendarEvent, getCalendarSchedule } from "./index";
import type { CalendarScheduleParams } from "../types";

export const CALENDAR_SCHEDULE_KEY = ["calendar-schedule"] as const;

/**
 * One request paints the screen. `keepPreviousData` holds the current month on
 * screen while the next one loads, so paging does not flash an empty grid.
 */
export function useCalendarSchedule(params: CalendarScheduleParams) {
  return useQuery({
    queryKey: [...CALENDAR_SCHEDULE_KEY, params],
    queryFn: () => getCalendarSchedule(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useCalendarEvent(id: string | null) {
  return useQuery({
    queryKey: ["calendar-event", id],
    queryFn: () => getCalendarEvent(id!),
    enabled: !!id,
    staleTime: 30_000,
  });
}
