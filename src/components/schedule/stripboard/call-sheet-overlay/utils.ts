import type { AttachmentFile } from "./types";

export function asApiList(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.data?.data)) return value.data.data;
  if (Array.isArray(value?.data?.results)) return value.data.results;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

export function normalizeAttachmentFile(value: any): AttachmentFile | null {
  const url =
    typeof value === "string"
      ? value
      : value?.file ??
        value?.url ??
        value?.name ??
        value?.original_name ??
        "";

  if (!url) return null;

  return {
    id: value?.id ? String(value.id) : undefined,
    url,
  };
}

export function isRealCallSheet(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id,
  );
}

export function toApiTime(value: string): string | undefined {
  if (!value?.trim()) return undefined;
  if (/^\d{2}:\d{2}:\d{2}$/.test(value)) return value;
  if (/^\d{2}:\d{2}$/.test(value)) return `${value}:00`;

  const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return undefined;

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[3]?.toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${minutes}:00`;
}
