"use client";

import { MoreHorizontal, Eye, Pencil, CheckCircle2, XCircle, Trash2, Check, X } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Booking } from "../../lib/utils/types";
import type { BookingActionId } from "../../lib/config/bookingViewConfig";

export interface BookingRowHandlers {
  onView?: (b: Booking) => void;
  onEdit?: (b: Booking) => void;
  onConfirm?: (b: Booking) => void;
  onCancel?: (b: Booking) => void;
  onDelete?: (b: Booking) => void;
  onAccept?: (b: Booking) => void;
  onDecline?: (b: Booking) => void;
}

const ACTION_META: Record<
  BookingActionId,
  { label: string; icon: typeof Eye; handler: keyof BookingRowHandlers; danger?: boolean }
> = {
  view: { label: "View", icon: Eye, handler: "onView" },
  edit: { label: "Edit", icon: Pencil, handler: "onEdit" },
  confirm: { label: "Confirm", icon: CheckCircle2, handler: "onConfirm" },
  cancel: { label: "Cancel", icon: XCircle, handler: "onCancel", danger: true },
  delete: { label: "Delete", icon: Trash2, handler: "onDelete", danger: true },
  accept: { label: "Accept", icon: Check, handler: "onAccept" },
  decline: { label: "Decline", icon: X, handler: "onDecline", danger: true },
};

/**
 * Generic row-action menu. The `actions` list comes from bookingViewConfig, so
 * a Producer row shows Confirm/Cancel/Delete while a reviewing role shows
 * Accept/Decline - same component, different config.
 */
export function BookingRowActions({
  booking,
  actions,
  handlers,
}: {
  booking: Booking;
  actions: BookingActionId[];
  handlers: BookingRowHandlers;
}) {
  // Only render actions that have both a meta entry and a wired handler.
  const items = actions
    .map((id) => ({ id, meta: ACTION_META[id] }))
    .filter(({ meta }) => meta && handlers[meta.handler]);

  if (items.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          aria-label="Row actions"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {items.map(({ id, meta }, i) => {
          const Icon = meta.icon;
          const fn = handlers[meta.handler];
          const dangerStart = meta.danger && i > 0 && !items[i - 1].meta.danger;
          return (
            <div key={id}>
              {dangerStart && <DropdownMenuSeparator />}
              <DropdownMenuItem
                className={meta.danger ? "text-red-600 focus:text-red-600" : ""}
                onClick={(e) => {
                  e.stopPropagation();
                  fn?.(booking);
                }}
              >
                <Icon className="mr-2 h-4 w-4" />
                {meta.label}
              </DropdownMenuItem>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
