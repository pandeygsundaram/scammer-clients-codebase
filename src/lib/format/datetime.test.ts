import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatDateRange,
  formatDateShort,
  formatDateTimeLong,
  formatDateTimeShort,
  formatRelative,
  humanizeEmbeddedDates,
  toDate,
} from "./datetime";

// The backend shape that started all this.
const RAW = "2026-07-06 20:04:04.938156+00:00";

describe("toDate", () => {
  it("parses the backend timestamp format with microsecond precision", () => {
    const parsed = toDate(RAW);
    expect(parsed).not.toBeNull();
    expect(parsed?.toISOString()).toBe("2026-07-06T20:04:04.938Z");
  });

  it("returns null for unusable values rather than an Invalid Date", () => {
    expect(toDate(undefined)).toBeNull();
    expect(toDate(null)).toBeNull();
    expect(toDate("")).toBeNull();
    expect(toDate("not a date")).toBeNull();
  });
});

describe("formatters", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Fixed "now" inside the same year as RAW so year-omission is deterministic.
    vi.setSystemTime(new Date("2026-07-10T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("omits the year for dates in the current year", () => {
    expect(formatDateShort("2026-07-06T10:00:00Z")).toBe("6 Jul");
  });

  it("includes the year for other years", () => {
    expect(formatDateShort("2024-01-15T10:00:00Z")).toBe("15 Jan 2024");
  });

  it("formats a short date and time", () => {
    expect(formatDateTimeShort("2026-07-06T14:30:00Z")).toMatch(
      /^6 Jul, \d{1,2}:\d{2} (AM|PM)$/,
    );
  });

  it("always includes the year in the long form", () => {
    expect(formatDateTimeLong("2026-07-06T14:30:00Z")).toMatch(
      /^6 Jul 2026, \d{1,2}:\d{2} (AM|PM)$/,
    );
  });

  it("collapses a same-day range", () => {
    expect(formatDateRange("2026-07-06", "2026-07-06")).toBe("6 Jul");
  });

  it("renders a multi-day range", () => {
    expect(formatDateRange("2026-07-06", "2026-07-09")).toBe("6 Jul - 9 Jul");
  });

  it("falls back to the raw string when unparseable", () => {
    expect(formatDateShort("garbage")).toBe("garbage");
    expect(formatDateTimeShort("garbage")).toBe("garbage");
  });
});

describe("formatRelative", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-10T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("describes recent values relatively", () => {
    expect(formatRelative("2026-07-10T11:59:40Z")).toBe("Just now");
    expect(formatRelative("2026-07-10T11:45:00Z")).toBe("15 min ago");
    expect(formatRelative("2026-07-10T09:00:00Z")).toBe("3 hours ago");
    expect(formatRelative("2026-07-09T09:00:00Z")).toBe("Yesterday");
    expect(formatRelative("2026-07-07T09:00:00Z")).toBe("3 days ago");
  });

  it("falls back to a short date once it is over a week old", () => {
    expect(formatRelative("2026-06-20T09:00:00Z")).toBe("20 Jun");
  });

  it("does not render negative ages for future timestamps", () => {
    const result = formatRelative("2026-07-20T09:00:00Z");
    expect(result).not.toContain("ago");
    expect(result).toContain("20 Jul");
  });
});

describe("humanizeEmbeddedDates", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-10T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("rewrites a datetime embedded in backend free text", () => {
    const result = humanizeEmbeddedDates(`Aura booking for ${RAW}`);
    expect(result).not.toContain("938156");
    expect(result).not.toContain("+00:00");
    // Rendered in the viewer's local zone, so the day can shift off UTC.
    expect(result).toMatch(/^Aura booking for \d{1,2} Jul, \d{1,2}:\d{2} (AM|PM)$/);
  });

  it("rewrites a bare date without inventing a time", () => {
    expect(humanizeEmbeddedDates("Scheduled on 2026-07-06")).toBe(
      "Scheduled on 6 Jul",
    );
  });

  it("rewrites every occurrence in one message", () => {
    const result = humanizeEmbeddedDates(
      "Moved from 2026-07-06 to 2026-07-09",
    );
    expect(result).toBe("Moved from 6 Jul to 9 Jul");
  });

  it("leaves text without a datetime untouched", () => {
    expect(humanizeEmbeddedDates("Invoice INV-2043 raised")).toBe(
      "Invoice INV-2043 raised",
    );
  });

  it("returns an empty string for non-string input", () => {
    expect(humanizeEmbeddedDates(undefined)).toBe("");
    expect(humanizeEmbeddedDates(null)).toBe("");
  });
});
