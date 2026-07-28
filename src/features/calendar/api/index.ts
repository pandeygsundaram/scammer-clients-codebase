import apiClient from "@/lib/api-client";
import type {
  CalendarEventRow,
  CalendarSchedulePayload,
  CalendarScheduleParams,
} from "../types";

/**
 * `GET /api/calendar-events/schedule/` - the whole screen for one window.
 * See docs/calendar-api.md.
 *
 * The axios client already unwraps to the response body, so `res.data` is the
 * payload.
 */
export async function getCalendarSchedule(
  params: CalendarScheduleParams,
): Promise<CalendarSchedulePayload> {
  const query: Record<string, string> = {
    scope: params.scope,
    start_date: params.start_date,
    end_date: params.end_date,
  };
  // Omit "all" rather than sending it - the BE treats absent and "all" the
  // same, and a shorter query string keeps the react-query key readable.
  if (params.type && params.type !== "all") query.type = params.type;
  if (params.status && params.status !== "all") query.status = params.status;
  if (params.search?.trim()) query.search = params.search.trim();

  const res = (await apiClient.get("/api/calendar-events/schedule/", {
    params: query,
  })) as { data: CalendarSchedulePayload };

  return res.data;
}

/** `GET /api/calendar-events/schedule/<id>/` - one row, for deep links. */
export async function getCalendarEvent(id: string): Promise<CalendarEventRow> {
  const res = (await apiClient.get(`/api/calendar-events/schedule/${id}/`)) as {
    data: CalendarEventRow;
  };
  return res.data;
}
