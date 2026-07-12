import type { PipelineApplication } from "./types";

export function getRawValue(
  application: PipelineApplication | null | undefined,
  keys: string[],
): string {
  if (!application) return "";

  for (const key of keys) {
    const directValue = (application as Record<string, unknown>)[key];
    if (directValue !== undefined && directValue !== null && String(directValue).trim()) {
      return String(directValue);
    }

    const raw = (application as { raw?: Record<string, unknown> }).raw;
    const rawValue = raw?.[key];
    if (rawValue !== undefined && rawValue !== null && String(rawValue).trim()) {
      return String(rawValue);
    }
  }

  return "";
}

export function findApplication(
  applications: PipelineApplication[],
  applicationId: string,
): PipelineApplication | null {
  return applications.find((application) => application.id === applicationId) ?? null;
}

export function parseApiDate(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTimelineDate(date: Date | null) {
  if (!date) return { day: "—", year: "" };
  return {
    day: new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(date),
    year: String(date.getFullYear()),
  };
}

export function calculateInclusiveDays(
  startDate?: string | null,
  endDate?: string | null,
): number {
  if (!startDate || !endDate) return 0;

  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end < start
  ) {
    return 0;
  }

  return Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
}