import type { IssuePricingItem } from "@/lib/api/issuePricing";

import { DAYS_OF_WEEK, MONTHS } from "./pricing.constants";
import type { DailyPricing, DayKey, UIScheduleEntry } from "./pricing.types";

export function normalizeDayKey(day: string): DayKey {
  return day.replace(",", "").toLowerCase() as DayKey;
}

export function mapDailyPricing(data: DailyPricing[]) {
  return data.reduce(
    (acc, item) => {
      const key = normalizeDayKey(item.day);

      acc[key] = {
        ...item,
        day: key,
        price_multiplier: Number(item.price_multiplier ?? 1),
      };

      return acc;
    },
    {} as Record<DayKey, DailyPricing>,
  );
}

export function buildDefaultDailyPricingMap() {
  return DAYS_OF_WEEK.reduce(
    (acc, day) => {
      acc[day.key] = {
        day: day.backendKey,
        price_multiplier: 1,
      };

      return acc;
    },
    {} as Record<DayKey, DailyPricing>,
  );
}

export function buildDailyDraft(
  pricingMap: Partial<Record<DayKey, DailyPricing>>,
) {
  return DAYS_OF_WEEK.reduce(
    (acc, day) => {
      acc[day.key] = Number(pricingMap[day.key]?.price_multiplier ?? 1);
      return acc;
    },
    {} as Record<DayKey, number>,
  );
}

export function getMultiplierLabel(multiplier: number) {
  if (multiplier === 1 || multiplier === 1.0) return "Standard";

  const percentage = ((multiplier - 1) * 100).toFixed(0);
  const sign = Number(percentage) >= 0 ? "+" : "";

  return `${sign}${percentage}%`;
}

export function getMultiplierDisplay(percentage: number) {
  const multiplier = 1 + percentage / 100;
  return `${multiplier.toFixed(2)}x`;
}

export function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

export function formatDateDisplay(isoDate: string | null) {
  if (!isoDate) return "—";

  const d = new Date(`${isoDate}T00:00:00`);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(isoDate: string) {
  const d = new Date(`${isoDate}T00:00:00`);

  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1,
  ).padStart(2, "0")}/${d.getFullYear()}`;
}

export function parseISO(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`);
}

export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

export function toUIEntry(item: IssuePricingItem): UIScheduleEntry {
  return {
    id: item.id,
    name: item.name,
    start_date: item.start_date,
    end_date: item.end_date,
    price_multiplier: parseFloat(item.price_multiplier) || 1,
    deadline_date: item.deadline_date,
    is_expired: item.is_expired,
    is_active: item.is_active ?? true,
    status: item.status,
  };
}





export function normalizeMultiplier(raw: string): number {
  return Math.max(0.01, parseFloat(raw) || 1.0);
}



export function getMultiplierFormLabel(raw: string): string {
  const multiplier = parseFloat(raw);

  if (Number.isNaN(multiplier)) return '';
  if (multiplier > 1) return `+${((multiplier - 1) * 100).toFixed(0)}% surge`;
  if (multiplier < 1) return `${((multiplier - 1) * 100).toFixed(0)}% discount`;

  return 'Base rate';
}

export function clampDeadlineDays(raw: string): number {
  return Math.max(0, Math.min(30, parseInt(raw) || 0));
}

export function getDeadlineExampleDate(deadlineDays: number): string {
  const d = new Date(2026, 3, 15);
  d.setDate(d.getDate() - deadlineDays);

  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
