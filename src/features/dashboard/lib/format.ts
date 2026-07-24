/**
 * Formatting helpers shared by the role dashboards.
 * Amounts arrive from the API as plain rupees (see docs/dashboard-api.md).
 */

/** Rs 42.6 L / Rs 2.4 Cr / Rs 45,000 - compact Indian money for KPI tiles. */
export function inrCompact(n: number | null | undefined): string {
  const value = Number(n) || 0;
  const abs = Math.abs(value);
  if (abs >= 10000000) return `Rs ${trim(value / 10000000)} Cr`;
  if (abs >= 100000) return `Rs ${trim(value / 100000)} L`;
  if (abs >= 1000) return `Rs ${trim(value / 1000)}K`;
  return `Rs ${Math.round(value).toLocaleString("en-IN")}`;
}

/** Full rupee amount with Indian digit grouping, for table cells. */
export function inrFull(n: number | null | undefined): string {
  return `Rs ${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
}

/** Compact axis label without the currency prefix - 7.5L, 10L, 0. */
export function compactAxis(n: number | null | undefined): string {
  const value = Number(n) || 0;
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 10000000) return `${trim(value / 10000000)}Cr`;
  if (abs >= 100000) return `${trim(value / 100000)}L`;
  if (abs >= 1000) return `${trim(value / 1000)}K`;
  return `${Math.round(value)}`;
}

function trim(n: number): string {
  // 42.6 keeps the decimal, 18.0 drops it.
  return Number(n.toFixed(1)).toString();
}

/** Safe percent for progress bars - always 0-100, never NaN. */
export function clampPercent(n: number | null | undefined): number {
  const value = Number(n);
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/** Guarded ratio as a percent, for values the API sends as raw counts. */
export function ratioPercent(
  part: number | null | undefined,
  total: number | null | undefined,
): number {
  const t = Number(total) || 0;
  if (t <= 0) return 0;
  return clampPercent(((Number(part) || 0) / t) * 100);
}

/** "09:00" -> "9:00 AM". Returns the input unchanged if unparseable. */
export function to12Hour(time: string | null | undefined): string {
  if (!time) return "";
  const match = /^(\d{1,2}):(\d{2})/.exec(time);
  if (!match) return time;
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";
  const display = hours % 12 === 0 ? 12 : hours % 12;
  return `${display}:${match[2]} ${suffix}`;
}

/** "2026-09-18" -> "Sep 18". */
export function shortDate(date: string | null | undefined): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** A start/end pair as "Sep 18 - 22", collapsing same-day ranges. */
export function dateRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const from = shortDate(start);
  const to = shortDate(end);
  if (!from) return to;
  if (!to || from === to) return from;
  const sameMonth = from.split(" ")[0] === to.split(" ")[0];
  return sameMonth ? `${from} - ${to.split(" ")[1]}` : `${from} - ${to}`;
}

/** "2 hours ago", "Yesterday", "Sep 12, 10:45 AM" for the activity feed. */
export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  const diffMs = Date.now() - then.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} MIN AGO`;

  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours} HOUR${diffHours === 1 ? "" : "S"} AGO`;

  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return "YESTERDAY";
  if (diffDays < 7) return `${diffDays} DAYS AGO`;

  return then
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
    .toUpperCase();
}

/** Turn a snake_case API enum into a display label. */
export function humanize(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
