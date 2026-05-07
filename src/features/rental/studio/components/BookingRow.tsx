"use client";

import { SetStateAction, useState } from "react";
import { bookingStatusConfig, paymentStatusConfig } from "../config/addStudio";
import { Booking, BookingStatus, PaymentStatus } from "../types/addStudio";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ExpandedRow } from "./ExpandedRow";

export function BookingRow({
  booking,
  isExpanded,
  onToggle,
  onStatusChange,
}: {
  booking: Booking;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
  ) => void;
}) {
  const conf = bookingStatusConfig[booking.status];
  const payConf = paymentStatusConfig[booking.paymentStatus];
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const formattedDate = new Date(booking.date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const isPast =
    booking.status === "Completed" || booking.status === "Cancelled";

  return (
    <>
      <div
        className={cn(
          "border rounded-xl transition-all duration-200 overflow-hidden",
          isExpanded
            ? "border-[#007FFF]/30 shadow-sm bg-white"
            : "border-zinc-200/80 hover:border-zinc-300 bg-white hover:shadow-sm",
          isPast && !isExpanded && "opacity-75",
        )}
      >
        {/* Summary Row */}
        <button
          className="w-full flex items-center gap-3 p-3 text-left cursor-pointer"
          onClick={onToggle}
        >
          {/* Date Block */}
          <div
            className={cn(
              "h-11 w-14 rounded-lg flex flex-col items-center justify-center shrink-0 text-center",
              booking.status === "In Progress"
                ? "bg-violet-50"
                : booking.status === "Cancelled"
                  ? "bg-red-50"
                  : "bg-zinc-50",
            )}
          >
            <span className="text-[10px] text-zinc-400 leading-tight">
              {new Date(booking.date).toLocaleDateString("en-IN", {
                weekday: "short",
              })}
            </span>
            <span
              className="text-[16px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {new Date(booking.date).getDate()}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="text-[13px] text-zinc-900 truncate"
                style={{ fontWeight: 600 }}
              >
                {booking.clientName}
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[9px] px-1.5 py-0 font-medium shrink-0",
                  conf.className,
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full mr-1 shrink-0",
                    conf.dot,
                  )}
                />
                {booking.status}
              </Badge>
            </div>
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              {booking.projectName}
            </p>
          </div>

          {/* Time */}
          <div className="hidden sm:block text-right shrink-0">
            <p
              className="text-[12px] text-zinc-700"
              style={{ fontWeight: 500 }}
            >
              {booking.startTime} – {booking.endTime}
            </p>
            <p className="text-[10px] text-zinc-400">{booking.duration}</p>
          </div>

          {/* Amount */}
          <div className="text-right shrink-0 w-[70px]">
            <p
              className="text-[13px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {booking.amount}
            </p>
            <Badge
              variant="outline"
              className={cn(
                "text-[9px] px-1.5 py-0 font-medium",
                payConf.className,
              )}
            >
              {booking.paymentStatus}
            </Badge>
          </div>

          {/* Expand Chevron */}
          <div className="shrink-0">
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </div>
        </button>

        {/* Expanded Detail */}
        {isExpanded && (
          <ExpandedRow
            booking={booking}
            formattedDate={formattedDate}
            payConf={payConf}
            onStatusChange={onStatusChange}
            setCancelDialogOpen={setCancelDialogOpen}
          />
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[16px]">
              Cancel this booking?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px]">
              This will cancel{" "}
              <span className="font-medium text-zinc-700">
                {booking.clientName}
              </span>
              's session on{" "}
              <span className="font-medium text-zinc-700">{formattedDate}</span>{" "}
              ({booking.startTime} – {booking.endTime}). The client will be
              notified and any payment will be processed for refund per your
              cancellation policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-[12px] h-8">
              Keep Booking
            </AlertDialogCancel>
            <AlertDialogAction
              className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                onStatusChange(booking.id, "Cancelled", "Refunded");
                toast.success("Booking cancelled", {
                  description: `${booking.clientName}'s session has been cancelled and refund initiated`,
                });
              }}
            >
              Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
