/**
 * Calendar & Schedule types.
 *
 * Mirrors the payload of `GET /api/calendar-events/schedule/` documented in
 * docs/calendar-api.md. Keep the two in step.
 */

/** Which participant role of the signed-in user the screen is scoped to. */
export type CalendarScope = "producer" | "agency" | "cast_crew" | "member" | "all";

/** The four calendar layouts in the toolbar. */
export type CalendarViewMode = "month" | "week" | "day" | "agenda";

/** Status codes the API returns; the FE tints on these, never on the label. */
export type CalendarStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "tentative"
  | "unavailable"
  | "booked";

export interface CalendarFilterOption {
  key: string;
  label: string;
}

export interface CalendarParty {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  initials: string;
}

export interface CalendarInventory {
  id: string | null;
  code: string;
  name: string;
  location: string;
}

export interface CalendarEventRow {
  id: string;
  /** Booking reference, e.g. "SCH-0021". Empty for self-authored events. */
  code: string;
  title: string;
  event_type: string;
  event_type_label: string;
  /** Matches one of `filters.types[].key` - drives the icon and tint. */
  type_key: string;
  type_label: string;
  status: CalendarStatus;
  status_label: string;
  start_date: string | null;
  end_date: string | null;
  /** `HH:MM:SS`, or null when the event is all-day. */
  start_time: string | null;
  end_time: string | null;
  all_day: boolean;
  duration_hours: number | null;
  duration_days: number;
  amount: number;
  project: string;
  note: string;
  /** ISO 8601, set once when the booking transitions to cancelled. */
  cancelled_at: string | null;
  cancel_reason: string;
  inventory: CalendarInventory | null;
  producer: CalendarParty | null;
  agency: CalendarParty | null;
  /** Whichever of producer/agency the viewer is NOT - what the modal shows. */
  counterparty: CalendarParty | null;
}

export interface CalendarDayBucket {
  bookings: number;
  /** Pro-rated share of each spanning booking, so month tiles total correctly. */
  amount: number;
  event_ids: string[];
}

export interface CalendarSummary {
  today: { bookings: number; amount: number };
  this_week: { bookings: number; amount: number };
  upcoming: { bookings: number };
  utilization_today: {
    percent: number;
    level: "low" | "moderate" | "high";
    booked: number;
    total: number;
  };
}

export interface CalendarSchedulePayload {
  summary: CalendarSummary;
  filters: {
    types: CalendarFilterOption[];
    statuses: CalendarFilterOption[];
  };
  events: CalendarEventRow[];
  /** Date (`YYYY-MM-DD`) -> rollup. Multi-day events appear under every date. */
  days: Record<string, CalendarDayBucket>;
  window: { start_date: string; end_date: string; today: string };
}

export interface CalendarScheduleParams {
  scope: CalendarScope;
  start_date: string;
  end_date: string;
  type?: string;
  status?: string;
  search?: string;
}
