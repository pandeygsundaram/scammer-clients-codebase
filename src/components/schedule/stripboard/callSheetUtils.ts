export const interFontStyle = { fontFamily: "Inter, sans-serif" } as const;

export const callSheetActionButtonClass =
  "flex items-center gap-1 text-center text-[0.875rem] font-extrabold uppercase leading-[1.3125rem] tracking-[0.04375rem] text-[#4880FF] hover:text-gray-900 transition-colors";

export const callSheetTableSectionClass = "flex w-full flex-col items-start self-stretch pt-[2rem]";

export const callSheetAfterButtonsClass = "flex flex-col items-start self-stretch pt-4";

export const deptTitleClass =
  "text-[0.875rem] font-black uppercase leading-[1.3125rem] tracking-[0.04375rem] text-[#1E2939]";

export const deptNotesTextClass =
  "text-[0.75rem] font-medium leading-[1.21875rem] text-[#1E2939] placeholder:text-[rgba(153,161,175,0.70)]";

export function parseDayNight(label: string) {
  return /\bNIGHT\b/i.test(label) ? "NIGHT" : "DAY";
}

export function parseIntExt(label: string) {
  return /\bEXT\b/i.test(label) ? "EXT" : "INT";
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "—";
}

export function crewAvatarColor(seed: string) {
  const colors = ["#B63BCE", "#4880FF", "#059669", "#EA580C", "#DC2626", "#4F46E5"];
  const sum = seed.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[sum % colors.length];
}

export function formatCallTime(time?: string) {
  if (!time) return "";
  const [h, m] = time.split(":");
  const hour = Number(h);
  if (Number.isNaN(hour)) return time;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour.toString().padStart(2, "0")}:${m ?? "00"} ${suffix}`;
}

export function isCustomCallSheetId(id: string) {
  return id.startsWith("custom-");
}

export function formatCompactCallTime(time?: string) {
  if (!time) return "";
  const [h, m] = time.split(":");
  const hour = Number(h);
  if (Number.isNaN(hour)) return time;
  const suffix = hour >= 12 ? "pm" : "am";
  const displayHour = hour % 12 || 12;
  const minutes = m && m !== "00" ? `:${m}` : "";
  return `${displayHour}${minutes}${suffix}`;
}

export function formatCompactCallTimeRange(from?: string, to?: string) {
  const fromLabel = formatCompactCallTime(from);
  const toLabel = formatCompactCallTime(to);
  if (fromLabel && toLabel) return `${fromLabel} – ${toLabel}`;
  return fromLabel || toLabel || "";
}
