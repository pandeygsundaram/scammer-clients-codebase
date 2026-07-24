/**
 * Shared date/time formatting.
 *
 * The backend returns timestamps like "2026-07-06 20:04:04.938156+00:00" and
 * also embeds them inside free-text activity messages, e.g.
 * "Aura booking for 2026-07-06 20:04:04.938156+00:00". Rendering those values
 * directly leaks machine formats into the UI, so everything user-facing should
 * go through one of the helpers here.
 *
 * This logic was previously private to the booking module; it lives here now so
 * every module formats dates the same way.
 */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Parse anything the API might hand us into a Date, or null if unusable. */
export function toDate(value?: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number") {
    const fromNumber = new Date(value);
    return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
  }
  if (typeof value === "string") {
    // "2026-07-06 20:04:04.938156+00:00" -> ISO, with sub-millisecond
    // precision trimmed so Safari and older JSC engines can parse it.
    const normalised = value
      .trim()
      .replace(" ", "T")
      .replace(/(\.\d{3})\d+/, "$1");
    const parsed = new Date(normalised);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function hour12(date: Date): string {
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = date.getHours() >= 12 ? "PM" : "AM";
  const hours = ((date.getHours() + 11) % 12) + 1;
  return `${hours}:${minutes} ${suffix}`;
}

/**
 * Short date: "6 Jul" for the current year, "6 Jul 2026" otherwise.
 * Falls back to the original string when the value cannot be parsed, so a
 * malformed value never renders as "Invalid Date".
 */
export function formatDateShort(value?: unknown): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  return date.getFullYear() === new Date().getFullYear()
    ? `${day} ${month}`
    : `${day} ${month} ${date.getFullYear()}`;
}

/** Short date and time: "6 Jul, 8:04 PM" (year appended for other years). */
export function formatDateTimeShort(value?: unknown): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";
  return `${formatDateShort(date)}, ${hour12(date)}`;
}

/** Long form for detail pages: "6 Jul 2026, 8:04 PM". */
export function formatDateTimeLong(value?: unknown): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${hour12(date)}`;
}

/** Time only: "8:04 PM". */
export function formatTime(value?: unknown): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";
  return hour12(date);
}

/**
 * Relative for recent values, short absolute for older ones:
 * "Just now", "5 min ago", "3 hours ago", "Yesterday", "4 days ago", "6 Jul".
 */
export function formatRelative(value?: unknown): string {
  const date = toDate(value);
  if (!date) return typeof value === "string" ? value : "";

  const diffMs = Date.now() - date.getTime();
  // Future timestamps read better as absolute values than "-3 hours ago".
  if (diffMs < 0) return formatDateTimeShort(date);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDateShort(date);
}

/** A start/end pair as "6 Jul - 9 Jul", collapsing same-day ranges. */
export function formatDateRange(start?: unknown, end?: unknown): string {
  const from = formatDateShort(start);
  const to = formatDateShort(end);
  if (!from) return to;
  if (!to || from === to) return from;
  return `${from} - ${to}`;
}

/**
 * Matches an ISO-ish date, optionally with time, zone and fractional seconds.
 * Used to rewrite datetimes embedded in backend free text.
 */
const EMBEDDED_DATETIME =
  /\b\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?/g;

/**
 * Rewrite every datetime embedded in a free-text string in place.
 * "Aura booking for 2026-07-06 20:04:04.938156+00:00"
 *   -> "Aura booking for 6 Jul, 8:04 PM"
 *
 * Text with no datetime in it is returned unchanged, so this is safe to apply
 * to any backend-authored message.
 */
export function humanizeEmbeddedDates(text?: unknown): string {
  if (typeof text !== "string" || !text) return "";
  return text.replace(EMBEDDED_DATETIME, (match) => {
    const hasTime = /[ T]\d{2}:\d{2}/.test(match);
    const formatted = hasTime
      ? formatDateTimeShort(match)
      : formatDateShort(match);
    return formatted || match;
  });
}
