import { CalendarSchedulePage } from "@/features/calendar/components/CalendarSchedulePage";

/**
 * /rental/calendar - the rental agency's Calendar & Schedule.
 *
 * The (agency)/rental layout already renders the sidebar and topbar and adds
 * no padding, so the screen owns its own page padding.
 */
export default function RentalCalendarPage() {
  return <CalendarSchedulePage role="rental" />;
}
