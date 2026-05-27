"use client";

import { useEffect, useState } from "react";
import { OrderBooking } from "../types";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { inventoryTypeConfig, timeOptions } from "../config";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  RefreshCw,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarWidget } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function RescheduleDialog({
  open,
  onOpenChange,
  booking,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: OrderBooking;
  onConfirm: (data: {
    date: string;
    endDate?: string;
    startTime: string;
    endTime: string;
    duration: string;
    amount: string;
    amountNum: number;
    notes: string;
  }) => void;
}) {
  const isMultiDay = !!booking.endDate && booking.endDate !== booking.date;
  const isEquipment = booking.inventoryType === "Equipment";

  const [newStartDate, setNewStartDate] = useState<Date | undefined>(
    new Date(booking.date),
  );
  const [newEndDate, setNewEndDate] = useState<Date | undefined>(
    booking.endDate ? new Date(booking.endDate) : undefined,
  );
  const [newStartTime, setNewStartTime] = useState(booking.startTime);
  const [newEndTime, setNewEndTime] = useState(booking.endTime);
  const [reason, setReason] = useState("");
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [step, setStep] = useState<"form" | "confirm">("form");

  // Reset when opened
  useEffect(() => {
    if (open) {
      setNewStartDate(new Date(booking.date));
      setNewEndDate(booking.endDate ? new Date(booking.endDate) : undefined);
      setNewStartTime(booking.startTime);
      setNewEndTime(booking.endTime);
      setReason("");
      setStep("form");
    }
  }, [open, booking.date, booking.endDate, booking.startTime, booking.endTime]);

  const formatDateLabel = (d: Date | undefined) =>
    d
      ? d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Select date";

  const formatDateISO = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  };

  // Duration calculation
  const calcDuration = () => {
    if (isMultiDay || isEquipment) {
      if (newStartDate && newEndDate) {
        const diff =
          Math.ceil(
            (newEndDate.getTime() - newStartDate.getTime()) /
              (1000 * 60 * 60 * 24),
          ) + 1;
        return `${diff} day${diff !== 1 ? "s" : ""}`;
      }
      return "1 day";
    }
    // Hourly
    const parseT = (t: string) => {
      const [time, ap] = t.split(" ");
      let [h, m] = time.split(":").map(Number);
      if (ap === "PM" && h !== 12) h += 12;
      if (ap === "AM" && h === 12) h = 0;
      return h + m / 60;
    };
    const diff = parseT(newEndTime) - parseT(newStartTime);
    return diff > 0 ? `${diff} hrs` : "—";
  };

  // Recalculated amount (simple proportional)
  const calcAmount = () => {
    const oldDur = booking.duration;
    const newDur = calcDuration();
    const oldNum = parseFloat(oldDur);
    const newNum = parseFloat(newDur);
    if (!oldNum || !newNum || isNaN(oldNum) || isNaN(newNum))
      return booking.amountNum;
    return Math.round((booking.amountNum / oldNum) * newNum);
  };

  const newDuration = calcDuration();
  const newAmountNum = calcAmount();
  const newAmount = `₹${newAmountNum.toLocaleString("en-IN")}`;
  const hasChanges =
    (newStartDate && formatDateISO(newStartDate) !== booking.date) ||
    (newEndDate &&
      booking.endDate &&
      formatDateISO(newEndDate) !== booking.endDate) ||
    newStartTime !== booking.startTime ||
    newEndTime !== booking.endTime;

  const invConf = inventoryTypeConfig[booking.inventoryType];
  const InvIcon = invConf.icon;

  const oldStartLabel = new Date(booking.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const oldEndLabel = booking.endDate
    ? new Date(booking.endDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] rounded-xl p-0 overflow-hidden gap-0">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#007FFF] to-[#0066CC] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
              <RefreshCw className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] truncate" style={{ fontWeight: 600 }}>
                Reschedule Booking
              </p>
              <p className="text-[11px] text-white/70 truncate">
                {booking.id} · {booking.clientName}
              </p>
            </div>
          </div>
        </div>

        {step === "form" ? (
          <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
            {/* Current Booking Info */}
            <div className="bg-zinc-50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "h-7 w-7 rounded-lg flex items-center justify-center",
                    invConf.bg,
                  )}
                >
                  <InvIcon className={cn("h-3.5 w-3.5", invConf.color)} />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-[13px] text-zinc-900 truncate"
                    style={{ fontWeight: 600 }}
                  >
                    {booking.inventoryName}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {booking.inventoryLocation}
                  </p>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-0.5">
                    Current Date
                  </p>
                  <p
                    className="text-[12px] text-zinc-700"
                    style={{ fontWeight: 500 }}
                  >
                    {oldStartLabel}
                    {oldEndLabel ? ` – ${oldEndLabel}` : ""}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-0.5">
                    Time
                  </p>
                  <p
                    className="text-[12px] text-zinc-700"
                    style={{ fontWeight: 500 }}
                  >
                    {booking.startTime} – {booking.endTime}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-0.5">
                    Duration
                  </p>
                  <p
                    className="text-[12px] text-zinc-700"
                    style={{ fontWeight: 500 }}
                  >
                    {booking.duration}
                  </p>
                </div>
              </div>
            </div>

            {/* New Schedule */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-[#007FFF]/10 flex items-center justify-center">
                  <CalendarDays className="h-3 w-3 text-[#007FFF]" />
                </div>
                <p
                  className="text-[13px] text-zinc-900"
                  style={{ fontWeight: 600 }}
                >
                  New Schedule
                </p>
              </div>

              {/* Date Pickers */}
              <div
                className={cn(
                  "grid gap-3",
                  isMultiDay || isEquipment ? "grid-cols-2" : "grid-cols-1",
                )}
              >
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-500">
                    {isMultiDay || isEquipment ? "Start Date" : "Date"}
                  </Label>
                  <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left h-9 rounded-lg text-[12px] border-zinc-200 bg-white"
                      >
                        <Calendar className="h-3.5 w-3.5 mr-2 text-zinc-400" />
                        {formatDateLabel(newStartDate)}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0 rounded-xl z-[300]"
                      align="start"
                    >
                      <CalendarWidget
                        mode="single"
                        selected={newStartDate}
                        onSelect={(d) => {
                          setNewStartDate(d ?? undefined);
                          if (d && newEndDate && d > newEndDate)
                            setNewEndDate(undefined);
                          setStartDateOpen(false);
                        }}
                        disabled={(d) =>
                          d < new Date(new Date().setHours(0, 0, 0, 0))
                        }
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {(isMultiDay || isEquipment) && (
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-500">
                      End Date
                    </Label>
                    <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left h-9 rounded-lg text-[12px] border-zinc-200 bg-white"
                        >
                          <Calendar className="h-3.5 w-3.5 mr-2 text-zinc-400" />
                          {formatDateLabel(newEndDate)}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto p-0 rounded-xl z-[300]"
                        align="start"
                      >
                        <CalendarWidget
                          mode="single"
                          selected={newEndDate}
                          onSelect={(d) => {
                            setNewEndDate(d ?? undefined);
                            setEndDateOpen(false);
                          }}
                          disabled={(d) => d < (newStartDate || new Date())}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              </div>

              {/* Time Selects */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-500">
                    Start Time
                  </Label>
                  <Select value={newStartTime} onValueChange={setNewStartTime}>
                    <SelectTrigger className="h-9 rounded-lg text-[12px] border-zinc-200 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl z-[300]">
                      {timeOptions.map((t) => (
                        <SelectItem key={t} value={t} className="text-[12px]">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-500">End Time</Label>
                  <Select value={newEndTime} onValueChange={setNewEndTime}>
                    <SelectTrigger className="h-9 rounded-lg text-[12px] border-zinc-200 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl z-[300]">
                      {timeOptions.map((t) => (
                        <SelectItem key={t} value={t} className="text-[12px]">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1.5">
                <Label className="text-[11px] text-zinc-500">
                  Reason for Reschedule
                </Label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Client requested date change, equipment conflict..."
                  className="rounded-lg text-[12px] border-zinc-200 min-h-[72px] resize-none"
                />
              </div>
            </div>

            {/* Updated Summary */}
            {hasChanges && (
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-[#007FFF]" />
                  <p
                    className="text-[12px] text-[#007FFF]"
                    style={{ fontWeight: 600 }}
                  >
                    Updated Summary
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[10px] text-blue-400 uppercase tracking-wider mb-0.5">
                      New Date
                    </p>
                    <p
                      className="text-[12px] text-blue-900"
                      style={{ fontWeight: 500 }}
                    >
                      {newStartDate ? formatDateLabel(newStartDate) : "—"}
                      {newEndDate ? ` – ${formatDateLabel(newEndDate)}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-blue-400 uppercase tracking-wider mb-0.5">
                      Duration
                    </p>
                    <p
                      className="text-[12px] text-blue-900"
                      style={{ fontWeight: 500 }}
                    >
                      {newDuration}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-blue-400 uppercase tracking-wider mb-0.5">
                      Amount
                    </p>
                    <p
                      className="text-[12px] text-blue-900"
                      style={{ fontWeight: 600 }}
                    >
                      {newAmount}
                      {newAmountNum !== booking.amountNum && (
                        <span
                          className={cn(
                            "ml-1 text-[10px]",
                            newAmountNum > booking.amountNum
                              ? "text-amber-600"
                              : "text-emerald-600",
                          )}
                        >
                          {newAmountNum > booking.amountNum ? "↑" : "↓"} ₹
                          {Math.abs(
                            newAmountNum - booking.amountNum,
                          ).toLocaleString("en-IN")}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Confirmation Step */
          <div className="px-6 py-5 space-y-5">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="h-14 w-14 rounded-2xl bg-amber-50 flex items-center justify-center">
                <AlertCircle className="h-7 w-7 text-amber-500" />
              </div>
              <div>
                <p
                  className="text-[15px] text-zinc-900"
                  style={{ fontWeight: 600 }}
                >
                  Confirm Reschedule
                </p>
                <p className="text-[12px] text-zinc-500 mt-1 max-w-[360px]">
                  The client will be notified of the new schedule. Any linked
                  invoices may need to be updated.
                </p>
              </div>
            </div>

            {/* Old vs New Comparison */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-zinc-50 rounded-xl p-3.5 space-y-2 border border-zinc-100">
                <div className="flex items-center gap-1.5">
                  <X className="h-3 w-3 text-zinc-400" />
                  <p
                    className="text-[11px] text-zinc-400 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Previous
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[12px] text-zinc-600">
                    {oldStartLabel}
                    {oldEndLabel ? ` – ${oldEndLabel}` : ""}
                  </p>
                  <p className="text-[12px] text-zinc-600">
                    {booking.startTime} – {booking.endTime}
                  </p>
                  <p className="text-[12px] text-zinc-500">
                    {booking.duration} · {booking.amount}
                  </p>
                </div>
              </div>
              <div className="bg-[#007FFF]/5 rounded-xl p-3.5 space-y-2 border border-[#007FFF]/15">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-[#007FFF]" />
                  <p
                    className="text-[11px] text-[#007FFF] uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    New
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[12px] text-blue-900">
                    {newStartDate ? formatDateLabel(newStartDate) : "—"}
                    {newEndDate ? ` – ${formatDateLabel(newEndDate)}` : ""}
                  </p>
                  <p className="text-[12px] text-blue-900">
                    {newStartTime} – {newEndTime}
                  </p>
                  <p
                    className="text-[12px] text-blue-900"
                    style={{ fontWeight: 500 }}
                  >
                    {newDuration} · {newAmount}
                  </p>
                </div>
              </div>
            </div>

            {reason && (
              <div className="bg-zinc-50 rounded-lg p-3">
                <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1">
                  Reason
                </p>
                <p className="text-[12px] text-zinc-600">{reason}</p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          {step === "form" ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-[12px] text-zinc-500"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
                disabled={!hasChanges || !newStartDate}
                onClick={() => setStep("confirm")}
              >
                Review Changes
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-[12px] text-zinc-500 gap-1"
                onClick={() => setStep("form")}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </Button>
              <Button
                size="sm"
                className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
                onClick={() => {
                  onConfirm({
                    date: newStartDate
                      ? formatDateISO(newStartDate)
                      : booking.date,
                    endDate: newEndDate ? formatDateISO(newEndDate) : undefined,
                    startTime: newStartTime,
                    endTime: newEndTime,
                    duration: newDuration,
                    amount: newAmount,
                    amountNum: newAmountNum,
                    notes: reason
                      ? `${booking.notes ? booking.notes + " | " : ""}Rescheduled: ${reason}`
                      : booking.notes,
                  });
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm Reschedule
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
