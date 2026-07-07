"use client";

import { CalendarRange, Phone, User, StickyNote } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "../../lib/utils/types";
import { BookingStatusBadge } from "./BookingStatusBadge";

function Row({ icon: Icon, label, children }: { icon: typeof User; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
      <div className="min-w-0">
        <div className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</div>
        <div className="mt-0.5 text-sm text-[#202224]">{children}</div>
      </div>
    </div>
  );
}

/** Read-only booking detail - shared across producer and reviewing roles. */
export function BookingDetailDrawer({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {booking?.type}
            </Badge>
            {booking && <BookingStatusBadge status={booking.status} />}
          </div>
          <SheetTitle className="text-left text-lg">{booking?.resource_name}</SheetTitle>
          <SheetDescription className="text-left">Booking details</SheetDescription>
        </SheetHeader>

        {booking && (
          <div className="divide-y divide-gray-100 px-4">
            <Row icon={CalendarRange} label="Dates">
              {booking.start_date}
              {booking.end_date && booking.end_date !== booking.start_date ? ` → ${booking.end_date}` : ""}
            </Row>
            {booking.contact_name && (
              <Row icon={User} label="Contact">
                {booking.contact_name}
              </Row>
            )}
            {booking.contact_phone && (
              <Row icon={Phone} label="Phone">
                {booking.contact_phone}
              </Row>
            )}
            {booking.notes && (
              <Row icon={StickyNote} label="Notes">
                {booking.notes}
              </Row>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
