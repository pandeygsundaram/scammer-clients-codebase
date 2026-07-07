/**
 * The single source of truth for how a booking screen differs by category and
 * viewer role. Components (BookingTable, BookingsPanel, row actions) are
 * generic - they read this config and render accordingly. When the backend
 * scope lands, adjusting columns/actions per role is an edit HERE, not in the
 * components.
 *
 * See ../roles.ts for the BookingCategory × ViewerRole axes.
 */

import type { BookingCategory, ViewerRole } from "../roles";

/** Columns the generic table knows how to render (registry in BookingTable). */
export type BookingColumnId = "resource" | "type" | "dates" | "contact" | "status";

/** Row actions the generic action menu knows how to perform. */
export type BookingActionId =
  | "view"
  | "edit"
  | "confirm"
  | "cancel"
  | "delete"
  | "accept"
  | "decline";

export interface BookingViewConfig {
  columns: BookingColumnId[];
  /** Actions offered in each row's menu, in order. */
  actions: BookingActionId[];
  canCreate: boolean;
  createLabel: string;
  /** Header label for the primary (resource_name) column - varies by category. */
  resourceHeader: string;
  /** Header label for the contact column - "Contact" / "Vendor" / "Agency". */
  contactHeader: string;
}

/** Per-category wording for the Producer's management view. */
const PRODUCER_CATEGORY_LABELS: Record<
  BookingCategory,
  { resourceHeader: string; contactHeader: string; createLabel: string }
> = {
  all: { resourceHeader: "Resource", contactHeader: "Contact", createLabel: "New Booking" },
  "cast-crew": { resourceHeader: "Name", contactHeader: "Contact", createLabel: "Book Cast / Crew" },
  rental: { resourceHeader: "Item", contactHeader: "Vendor", createLabel: "New Rental" },
  market: { resourceHeader: "Campaign", contactHeader: "Agency", createLabel: "New Booking" },
  agency: { resourceHeader: "Agency", contactHeader: "Contact", createLabel: "New Booking" },
};

/**
 * Resolve the view config for a (category, viewerRole) pair.
 *
 * - Producer *manages*: full column set + create/edit/confirm/cancel/delete.
 * - Any other role *reviews* their own bookings: leaner columns, and the
 *   accept/decline lifecycle instead of management actions.
 */
export function getBookingViewConfig(
  category: BookingCategory,
  viewerRole: ViewerRole = "producer"
): BookingViewConfig {
  const labels = PRODUCER_CATEGORY_LABELS[category];

  if (viewerRole === "producer") {
    return {
      columns: ["resource", "type", "dates", "contact", "status"],
      actions: ["view", "edit", "confirm", "cancel", "delete"],
      canCreate: true,
      createLabel: labels.createLabel,
      resourceHeader: labels.resourceHeader,
      contactHeader: labels.contactHeader,
    };
  }

  // Reviewing role: sees the subset that concerns them, no management actions.
  return {
    columns: ["resource", "type", "dates", "status"],
    actions: ["view", "accept", "decline"],
    canCreate: false,
    createLabel: "",
    resourceHeader: labels.resourceHeader,
    contactHeader: labels.contactHeader,
  };
}
