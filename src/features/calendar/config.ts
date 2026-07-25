/**
 * Presentation config for the Calendar & Schedule screens.
 *
 * The API decides WHICH type keys a role may filter on (`data.filters.types`);
 * this file only decides how a key LOOKS. A key with no entry falls back to
 * `DEFAULT_TYPE_STYLE`, so the screen never breaks when BE adds a type.
 */

import {
  Briefcase,
  Camera,
  CalendarDays,
  Clapperboard,
  Film,
  Globe,
  Mic2,
  MapPin,
  Megaphone,
  Monitor,
  Newspaper,
  Plane,
  Radio,
  Search,
  Shirt,
  Share2,
  Truck,
  UserRound,
  Users,
  Printer,
} from "lucide-react";
import type { CalendarScope, CalendarStatus, CalendarViewMode } from "./types";

export type TypeStyle = {
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
};

export const DEFAULT_TYPE_STYLE: TypeStyle = {
  icon: CalendarDays,
  color: "text-zinc-600",
  bg: "bg-zinc-50",
  border: "border-zinc-200/60",
};

/** Keyed by `type_key` across every role - keys are globally unique. */
export const TYPE_STYLES: Record<string, TypeStyle> = {
  // Rental inventory (RentalCategory root codes)
  studio: { icon: Mic2, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200/60" },
  equipment: { icon: Camera, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200/60" },
  vehicle: { icon: Truck, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200/60" },
  locations: { icon: MapPin, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200/60" },
  props: { icon: Clapperboard, color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200/60" },
  costumes: { icon: Shirt, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200/60" },

  // Marketing media types (OrderItem.media_type)
  newsagency: { icon: Newspaper, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200/60" },
  magazine: { icon: Newspaper, color: "text-fuchsia-600", bg: "bg-fuchsia-50", border: "border-fuchsia-200/60" },
  radio: { icon: Radio, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200/60" },
  tv: { icon: Monitor, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200/60" },
  billboard: { icon: Megaphone, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200/60" },
  socialmedia: { icon: Share2, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200/60" },
  printmaster: { icon: Printer, color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200/60" },
  transitmedia: { icon: Plane, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200/60" },
  paidads: { icon: Megaphone, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200/60" },
  seo: { icon: Search, color: "text-lime-600", bg: "bg-lime-50", border: "border-lime-200/60" },
  web_portal: { icon: Globe, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200/60" },

  // Producer event types (CalendarEventType)
  rental_order: { icon: Camera, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200/60" },
  marketing_order: { icon: Megaphone, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200/60" },
  shoot: { icon: Film, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200/60" },
  production: { icon: Clapperboard, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200/60" },
  events: { icon: CalendarDays, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200/60" },

  // Cast & Crew event types (CastCrewEventType codes)
  shooting_day: { icon: Film, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200/60" },
  audition: { icon: Users, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200/60" },
  callback: { icon: Users, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200/60" },
  publicity_event: { icon: Megaphone, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200/60" },
  personal: { icon: UserRound, color: "text-zinc-600", bg: "bg-zinc-50", border: "border-zinc-200/60" },
  rehearsal: { icon: Clapperboard, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200/60" },
  script_reading: { icon: Briefcase, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200/60" },
  production_meeting: { icon: Briefcase, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200/60" },
  dubbing_session: { icon: Mic2, color: "text-fuchsia-600", bg: "bg-fuchsia-50", border: "border-fuchsia-200/60" },
  preview_screening: { icon: Monitor, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200/60" },
  table_read: { icon: Briefcase, color: "text-lime-600", bg: "bg-lime-50", border: "border-lime-200/60" },
  non_availability: { icon: UserRound, color: "text-red-600", bg: "bg-red-50", border: "border-red-200/60" },
};

export function typeStyle(key: string): TypeStyle {
  return TYPE_STYLES[key] ?? DEFAULT_TYPE_STYLE;
}

export type StatusStyle = {
  /** Badge classes. */
  className: string;
  /** Legend / timeline bullet. */
  dot: string;
  /** Week and Day block fill + border. */
  block: string;
  /** Week and Day block title colour. */
  text: string;
};

export const DEFAULT_STATUS_STYLE: StatusStyle = {
  className: "bg-zinc-50 text-zinc-600 border-zinc-200",
  dot: "bg-zinc-400",
  block: "bg-zinc-50 border-zinc-200",
  text: "text-zinc-700",
};

export const STATUS_STYLES: Record<string, StatusStyle> = {
  confirmed: {
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    block: "bg-blue-50/70 border-blue-200",
    text: "text-blue-700",
  },
  pending: {
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    block: "bg-amber-50/70 border-amber-200",
    text: "text-amber-700",
  },
  in_progress: {
    className: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
    block: "bg-violet-50/70 border-violet-200",
    text: "text-violet-700",
  },
  completed: {
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    block: "bg-emerald-50/70 border-emerald-200",
    text: "text-emerald-700",
  },
  cancelled: {
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    block: "bg-red-50/70 border-red-200",
    text: "text-red-700",
  },
  tentative: {
    className: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
    block: "bg-sky-50/70 border-sky-200",
    text: "text-sky-700",
  },
  unavailable: {
    className: "bg-zinc-100 text-zinc-600 border-zinc-300",
    dot: "bg-zinc-500",
    block: "bg-zinc-100/80 border-zinc-300",
    text: "text-zinc-600",
  },
  booked: {
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    block: "bg-blue-50/70 border-blue-200",
    text: "text-blue-700",
  },
};

export function statusStyle(key: CalendarStatus | string): StatusStyle {
  return STATUS_STYLES[key] ?? DEFAULT_STATUS_STYLE;
}

export const VIEW_MODES: { key: CalendarViewMode; label: string }[] = [
  { key: "month", label: "Month" },
  { key: "week", label: "Week" },
  { key: "day", label: "Day" },
  { key: "agenda", label: "Agenda" },
];

/** Per-role page chrome. `scope` is what the API is asked to narrow on. */
export type CalendarRoleConfig = {
  scope: CalendarScope;
  title: string;
  subtitle: string;
  /** Row label before the type legend ("INVENTORY:" for rental). */
  legendLabel: string;
  /** Placeholder for the free-text search. */
  searchPlaceholder: string;
  /** Noun used in counts and empty states. */
  itemNoun: { singular: string; plural: string };
  /** Utilization tile only makes sense where inventory is countable. */
  showUtilization: boolean;
};

export const CALENDAR_ROLES: Record<
  "rental" | "marketing" | "producer" | "cast-crew",
  CalendarRoleConfig
> = {
  rental: {
    scope: "agency",
    title: "Calendar & Schedule",
    subtitle: "Manage and visualize all bookings across your inventory",
    legendLabel: "INVENTORY",
    searchPlaceholder: "Search bookings...",
    itemNoun: { singular: "Booking", plural: "Bookings" },
    showUtilization: true,
  },
  marketing: {
    scope: "agency",
    title: "Calendar & Schedule",
    subtitle: "Manage and visualize all campaigns across your media",
    legendLabel: "MEDIA",
    searchPlaceholder: "Search campaigns...",
    itemNoun: { singular: "Campaign", plural: "Campaigns" },
    showUtilization: false,
  },
  producer: {
    scope: "producer",
    title: "Calendar & Schedule",
    subtitle: "Every shoot, audition and booking across your productions",
    legendLabel: "ACTIVITY",
    searchPlaceholder: "Search schedule...",
    itemNoun: { singular: "Event", plural: "Events" },
    showUtilization: false,
  },
  "cast-crew": {
    scope: "cast_crew",
    title: "Smart Calendar",
    subtitle: "Your shoots, auditions and availability in one place",
    legendLabel: "EVENT TYPE",
    searchPlaceholder: "Search events...",
    itemNoun: { singular: "Event", plural: "Events" },
    showUtilization: false,
  },
};

export type CalendarRoleKey = keyof typeof CALENDAR_ROLES;

/** Hour rows rendered by the Week and Day time grids. */
export const GRID_START_HOUR = 6;
export const GRID_END_HOUR = 23;
export const HOUR_ROW_HEIGHT = 56;
