/**
 * Role/category seam for the Booking & Call Sheets feature.
 *
 * The feature serves one set of components to many audiences. Two independent
 * axes decide what a given screen shows:
 *
 *   - BookingCategory - which bucket of bookings is on screen (the topnav tab).
 *   - ViewerRole      - who is logged in looking at it.
 *
 * The Producer *manages* every category; a specific role (cast/crew member,
 * rental vendor, marketing agency) later *reviews* the subset that concerns
 * them. Both render the SAME components - only the column/action config differs
 * (see lib/config/bookingViewConfig.ts).
 */

import type { BookingResourceType } from "./utils/types";

/** The Producer topnav tabs. `agency` is reserved for a future tab. */
export type BookingCategory = "all" | "cast-crew" | "rental" | "market" | "agency";

/** Who is viewing. `producer` manages; the rest review their own bookings. */
export type ViewerRole = "producer" | "cast-crew" | "rental" | "marketing" | "agency";

/** Resource types that belong to each category. `all` spans everything. */
export const CATEGORY_RESOURCE_TYPES: Record<BookingCategory, BookingResourceType[] | undefined> = {
  all: undefined,
  "cast-crew": ["cast", "crew"],
  rental: ["location", "equipment", "vehicle", "prop", "costume", "studio"],
  market: ["marketing"],
  agency: ["agency"],
};

export const CATEGORY_LABEL: Record<BookingCategory, string> = {
  all: "All Booking",
  "cast-crew": "Cast & Crew",
  rental: "Rental",
  market: "Market",
  agency: "Agencies",
};

export const CATEGORY_SUBTITLE: Record<BookingCategory, string> = {
  all: "Every booking across cast, crew, rentals and marketing.",
  "cast-crew": "Talent and crew reserved for shoot days.",
  rental: "Studios, equipment, locations, vehicles, props and costumes.",
  market: "Marketing and publicity reservations.",
  agency: "Agency partners and their engagements.",
};

/** Narrow a raw `?tab=` value to a known category (defaults to `all`). */
export function toCategory(raw: string | null | undefined): BookingCategory {
  return raw === "cast-crew" || raw === "rental" || raw === "market" || raw === "agency"
    ? raw
    : "all";
}
