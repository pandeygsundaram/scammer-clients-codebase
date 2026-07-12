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
