import {
  BookOpen,
  Building,
  Monitor,
  Newspaper,
  Radio,
  Share2,
} from "lucide-react";
import type React from "react";
import type { MarketingMedium } from "@/features/dashboard";

/**
 * Display labels for the marketing medium enum (docs/dashboard-api.md, section 3).
 * Kept in one place so the orders table, campaign chips and release rows agree.
 */
export const MEDIUM_LABEL: Record<MarketingMedium, string> = {
  hoarding: "Hoarding",
  tv: "TV",
  newspaper: "Newspaper",
  magazine: "Magazine",
  radio: "Radio",
  digital_social: "Digital/Social",
  transit: "Transit",
  seo: "SEO",
  paid_ads: "Paid Ads",
};

/** Never crash on a medium the BE adds before the FE knows about it. */
export function mediumLabel(medium: string | null | undefined): string {
  if (!medium) return "-";
  return MEDIUM_LABEL[medium as MarketingMedium] ?? medium;
}

/** Icons for the "Inventory by Medium" rows. Keyed by InventoryRow.key. */
export const MEDIUM_ICON: Record<string, React.ElementType> = {
  hoarding: Building,
  tv: Monitor,
  newspaper: Newspaper,
  radio: Radio,
  magazine: BookOpen,
  digital_social: Share2,
};

/** Dot tint prefixed before the "medium (detail)" line on upcoming releases. */
export const MEDIUM_DOT: Record<string, string> = {
  hoarding: "bg-blue-500",
  tv: "bg-violet-500",
  newspaper: "bg-amber-500",
  magazine: "bg-rose-500",
  radio: "bg-emerald-500",
  digital_social: "bg-sky-500",
  transit: "bg-orange-500",
  seo: "bg-teal-500",
  paid_ads: "bg-indigo-500",
};

export function mediumDot(medium: string | null | undefined): string {
  return (medium && MEDIUM_DOT[medium]) || "bg-zinc-400";
}

/** 0-100 percent rendered without a trailing ".0". */
export function pct(value: number | null | undefined): string {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return Number(n.toFixed(1)).toString();
}
