"use client";

import { Fragment, useState } from "react";
import { format } from "date-fns";
import {
  ChevronDown,
  ChevronRight,
  CreditCard,
  Wallet,
  ShieldCheck,
  Inbox,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type { Booking, PaymentStatus } from "../../lib/utils/types";
import { BookingStatusBadge } from "../shared/BookingStatusBadge";
import { TYPE_ICON } from "./typeMeta";
import { ExpandedBookingRow } from "./expanded/ExpandedBookingRow";

const SOURCE_LABEL: Record<NonNullable<Booking["source"]>, string> = {
  online: "Online Booking",
  manual: "Manual",
  shoot: "Shoot Booking",
};

function inr(n?: number): string {
  return n == null ? "-" : `₹${n.toLocaleString("en-IN")}`;
}

// ISO date -> "Sun, 8 Mar" (design format). Passes through non-ISO strings.
function fmtSessionDate(value?: string): string {
  if (!value) return "-";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : format(d, "EEE, d MMM");
}

function PaymentBadge({ status }: { status?: PaymentStatus }) {
  if (!status) return <span className="text-gray-300">-</span>;
  const styles: Record<PaymentStatus, string> = {
    paid: "bg-green-50 text-green-600",
    unpaid: "bg-red-50 text-red-500",
    partial: "bg-amber-50 text-amber-600",
    refunded: "bg-orange-50 text-orange-600",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}

function PayModeBadge({ booking }: { booking: Booking }) {
  if (!booking.pay_mode) return <span className="text-gray-300">-</span>;
  const online = booking.pay_mode === "online";
  const Icon = online ? CreditCard : Wallet;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
          online ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"
        }`}
      >
        <Icon className="h-3 w-3" />
        {booking.pay_mode}
      </span>
      {booking.pay_mode_verified && <ShieldCheck className="h-3.5 w-3.5 text-green-500" />}
    </span>
  );
}

function InventoryCell({ booking }: { booking: Booking }) {
  const { icon: Icon, className } = TYPE_ICON[booking.type];
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${className}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="truncate font-medium text-[#202224]">{booking.resource_name}</div>
        <div className="text-xs capitalize text-gray-400">
          {booking.type}
          {booking.item_code ? ` · ${booking.item_code}` : ""}
        </div>
      </div>
    </div>
  );
}

/**
 * The Orders & Bookings table. Columns follow the producer design; the PROJECT
 * column is hidden (the producer is already inside a project). Each row can be
 * expanded to reveal more detail - the expanded content is a placeholder for
 * now (contents to be specified next iteration).
 */
export function OrdersTable({
  bookings,
  showProject = false,
  onNewBooking,
  variant = "producer",
}: {
  bookings: Booking[];
  /** Producer view hides Project; other roles/tenants may show it. */
  showProject?: boolean;
  onNewBooking?: () => void;
  /** "jobs" = non-producer fulfilment view (role-aware row actions). */
  variant?: "producer" | "jobs";
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // chevron + ORDER + CLIENT + (PROJECT?) + ITEM + SESSION + AMOUNT + STATUS + PAYMENT + PAYMODE
  const colCount = showProject ? 10 : 9;

  const HEAD = "px-4 text-xs font-semibold uppercase tracking-wide text-gray-500";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-100 hover:bg-transparent">
            <TableHead className="w-8 px-2" />
            <TableHead className={HEAD}>Order ID</TableHead>
            <TableHead className={HEAD}>Client</TableHead>
            {showProject && <TableHead className={HEAD}>Project</TableHead>}
            <TableHead className={HEAD}>Inventory Item</TableHead>
            <TableHead className={HEAD}>Session Date</TableHead>
            <TableHead className={`${HEAD} text-right`}>Amount</TableHead>
            <TableHead className={HEAD}>Status</TableHead>
            <TableHead className={HEAD}>Payment</TableHead>
            <TableHead className={HEAD}>Pay Mode</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colCount} className="py-16">
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-300">
                    <Inbox className="h-6 w-6" />
                  </span>
                  <p className="text-sm font-medium text-gray-600">No bookings yet</p>
                  <p className="mt-1 text-xs text-gray-400">
                    Create your first booking to see it listed here.
                  </p>
                  {onNewBooking && (
                    <Button variant="brand" size="sm" className="mt-4" onClick={onNewBooking}>
                      + New Booking
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            bookings.map((b) => {
              const isOpen = expanded.has(b.id);
              return (
                <Fragment key={b.id}>
                  <TableRow
                    className="cursor-pointer border-gray-50"
                    onClick={() => toggle(b.id)}
                  >
                    <TableCell className="px-2 text-gray-400">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="font-medium text-[#202224]">{b.order_no ?? b.id}</div>
                      {b.source && <div className="text-xs text-gray-400">{SOURCE_LABEL[b.source]}</div>}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="font-medium text-[#202224]">{b.client_name ?? "-"}</div>
                      {b.client_contact && <div className="text-xs text-gray-400">{b.client_contact}</div>}
                    </TableCell>
                    {showProject && (
                      <TableCell className="px-4 py-3 text-gray-600">{b.project_name ?? "-"}</TableCell>
                    )}
                    <TableCell className="px-4 py-3">
                      <InventoryCell booking={b} />
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="text-[#202224]">{fmtSessionDate(b.start_date)}</div>
                      {b.session_time && (
                        <div className="text-xs text-gray-400">{b.session_time}</div>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <div className="font-semibold text-[#202224]">{inr(b.amount)}</div>
                      {b.duration && <div className="text-xs text-gray-400">{b.duration}</div>}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <BookingStatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <PaymentBadge status={b.payment_status} />
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <PayModeBadge booking={b} />
                    </TableCell>
                  </TableRow>
                  {isOpen && (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={colCount} className="bg-gray-50/60 px-4 py-4">
                        <ExpandedBookingRow booking={b} variant={variant} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
