"use client";

import { CalendarRange } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "../../lib/utils/types";
import type { BookingColumnId, BookingViewConfig } from "../../lib/config/bookingViewConfig";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { BookingRowActions, type BookingRowHandlers } from "./BookingRowActions";

function formatRange(start: string, end?: string) {
  if (!end || end === start) return start;
  return `${start} → ${end}`;
}

/**
 * The reused core of every booking screen. It is intentionally dumb: it renders
 * whatever columns/actions the resolved `config` asks for. Producer-managing
 * and role-reviewing screens both mount this - only the config differs.
 */
export function BookingTable({
  bookings,
  config,
  handlers,
  onRowClick,
}: {
  bookings: Booking[];
  config: BookingViewConfig;
  handlers: BookingRowHandlers;
  onRowClick?: (b: Booking) => void;
}) {
  const headerFor: Record<BookingColumnId, string> = {
    resource: config.resourceHeader,
    type: "Type",
    dates: "Dates",
    contact: config.contactHeader,
    status: "Status",
  };

  const renderCell = (col: BookingColumnId, b: Booking) => {
    switch (col) {
      case "resource":
        return <span className="font-medium text-[#202224]">{b.resource_name}</span>;
      case "type":
        return (
          <Badge variant="secondary" className="capitalize">
            {b.type}
          </Badge>
        );
      case "dates":
        return (
          <span className="inline-flex items-center gap-1.5 text-gray-600">
            <CalendarRange className="h-3.5 w-3.5 text-gray-400" />
            {formatRange(b.start_date, b.end_date)}
          </span>
        );
      case "contact":
        return b.contact_name ? (
          <div className="text-gray-600">
            <div>{b.contact_name}</div>
            {b.contact_phone && <div className="text-xs text-gray-400">{b.contact_phone}</div>}
          </div>
        ) : (
          <span className="text-gray-300">-</span>
        );
      case "status":
        return <BookingStatusBadge status={b.status} />;
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50/60 hover:bg-gray-50/60">
            {config.columns.map((col) => (
              <TableHead key={col} className="px-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {headerFor[col]}
              </TableHead>
            ))}
            <TableHead className="w-10 px-4" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((b) => (
            <TableRow
              key={b.id}
              className={onRowClick ? "cursor-pointer" : ""}
              onClick={() => onRowClick?.(b)}
            >
              {config.columns.map((col) => (
                <TableCell key={col} className="px-4 py-3">
                  {renderCell(col, b)}
                </TableCell>
              ))}
              <TableCell className="px-4 py-3 text-right">
                <BookingRowActions booking={b} actions={config.actions} handlers={handlers} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
