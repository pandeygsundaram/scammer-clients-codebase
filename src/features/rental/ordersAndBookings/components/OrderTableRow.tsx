"use client";

import { useCrossViewStore } from "@/store/useCrossView";
import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";
import {
  bookingStatusConfig,
  CALL_SHIFTS,
  inventoryTypeConfig,
  paymentStatusConfig,
} from "../config";
import { OrderBooking } from "../types";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Banknote,
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Hash,
  IndianRupee,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Receipt,
  RefreshCw,
  RotateCw,
  Send,
  ShieldCheck,
  Timer,
  Unlock,
  User,
  UserCog,
  Wallet,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { RescheduleDialog } from "./RescheduleDialog";

export function OrderTableRow({
  booking,
  isExpanded,
  onToggle,
  onStatusChange,
  onOTPVerify,
  onResendOTP,
  onOpenGateway,
  isNew,
  onGenerateInvoice,
  linkedInvoiceNo,
  onViewInvoice,
  onReschedule,
}: {
  booking: OrderBooking;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
    sessionStartedAt?: string,
  ) => void;
  onOTPVerify: (id: string, type: "booking" | "close") => void;
  onResendOTP: (id: string, type: "booking" | "close") => void;
  onOpenGateway: (id: string) => void;
  isNew?: boolean;
  onGenerateInvoice?: (booking: OrderBooking) => void;
  linkedInvoiceNo?: string | null;
  onViewInvoice?: (invoiceNo: string) => void;
  onReschedule?: (
    id: string,
    data: {
      date: string;
      endDate?: string;
      startTime: string;
      endTime: string;
      duration: string;
      amount: string;
      amountNum: number;
      notes: string;
    },
  ) => void;
}) {
  const conf = bookingStatusConfig[booking.status];
  const payConf = paymentStatusConfig[booking.paymentStatus];
  const invConf = inventoryTypeConfig[booking.inventoryType];
  const InvIcon = invConf.icon;
  const crossView = useCrossViewStore();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [bookingOTPInput, setBookingOTPInput] = useState("");
  const [closeOTPInput, setCloseOTPInput] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [sessionElapsed, setSessionElapsed] = useState("");
  const rowRef = useRef<HTMLTableRowElement>(null);

  // Scroll into view when newly created
  useEffect(() => {
    if (isNew && rowRef.current) {
      setTimeout(() => {
        rowRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 300);
    }
  }, [isNew]);

  // Live elapsed timer — ticks every second while session is In Progress
  useEffect(() => {
    if (booking.status !== "In Progress" || !booking.sessionStartedAt) {
      setSessionElapsed("");
      return;
    }
    const tick = () => {
      const diff = Math.floor(
        (Date.now() - new Date(booking.sessionStartedAt!).getTime()) / 1000,
      );
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      setSessionElapsed(
        `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      );
    };
    tick();
    const timerId = setInterval(tick, 1000);
    return () => clearInterval(timerId);
  }, [booking.status, booking.sessionStartedAt]);

  const isMultiDay = !!booking.endDate && booking.endDate !== booking.date;
  const startDateObj = new Date(booking.date);

  const formattedDate = (() => {
    if (isMultiDay) {
      const endDateObj = new Date(booking.endDate!);
      const sameMonth = startDateObj.getMonth() === endDateObj.getMonth();
      const startOpts: Intl.DateTimeFormatOptions = sameMonth
        ? { day: "numeric" }
        : { day: "numeric", month: "short" };
      const startStr = startDateObj.toLocaleDateString("en-IN", startOpts);
      const endStr = endDateObj.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      return `${startStr} – ${endStr}`;
    }
    return startDateObj.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  })();

  const dayCount = isMultiDay
    ? Math.ceil(
        (new Date(booking.endDate!).getTime() - startDateObj.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1
    : 0;

  const isPast =
    booking.status === "Completed" || booking.status === "Cancelled";
  const isCash = booking.paymentMethod === "Cash";

  const handleBookingOTPVerify = () => {
    if (bookingOTPInput === booking.bookingOTP) {
      onOTPVerify(booking.id, "booking");
      setBookingOTPInput("");
      setOtpError(null);
      toast.success("Booking OTP Verified", {
        description: `Booking confirmed for ${booking.clientName}`,
      });
    } else {
      setOtpError("Invalid Booking OTP. Please try again.");
      toast.error("Invalid OTP", {
        description: "The Booking OTP entered is incorrect",
      });
    }
  };

  const handleCloseOTPVerify = () => {
    if (closeOTPInput === booking.closeOTP) {
      onOTPVerify(booking.id, "close");
      setCloseOTPInput("");
      setOtpError(null);
      toast.success("Order Closed", {
        description: `${booking.clientName}'s order has been closed successfully`,
      });
    } else {
      setOtpError("Invalid Close OTP. Please try again.");
      toast.error("Invalid OTP", {
        description: "The Close OTP entered is incorrect",
      });
    }
  };

  return (
    <>
      {/* Summary Table Row */}
      <tr
        ref={rowRef}
        className={cn(
          "group transition-colors cursor-pointer",
          isExpanded ? "bg-[#007FFF]/[0.04]" : "hover:bg-zinc-50/80",
          isPast && !isExpanded && "opacity-70",
        )}
        onClick={onToggle}
        style={
          isNew
            ? {
                animation: "newBookingPulse 1.5s ease-in-out 3",
              }
            : undefined
        }
      >
        {/* Expand/Collapse Arrow */}
        <td
          className="py-3 px-1.5 align-middle border-b border-zinc-100"
          style={{ width: 32 }}
        >
          <button
            className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-zinc-100 transition-colors cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#007FFF]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
            )}
          </button>
        </td>

        {/* Order ID */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <div className="min-w-0">
            <span className="text-[11px] font-mono text-zinc-900">
              {booking.id}
            </span>
            {booking.source === "manual" ? (
              <span
                className="flex items-center gap-0.5 text-[9px] text-[#007FFF] mt-0.5 whitespace-nowrap"
                style={{ fontWeight: 500 }}
              >
                <Pencil className="h-2.5 w-2.5" />
                Manual
              </span>
            ) : (
              <span
                className="flex items-center gap-0.5 text-[9px] text-zinc-500 mt-0.5 whitespace-nowrap"
                style={{ fontWeight: 500 }}
              >
                Online Booking
              </span>
            )}
            {linkedInvoiceNo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewInvoice?.(linkedInvoiceNo);
                }}
                className="flex items-center gap-0.5 text-[9px] text-emerald-600 hover:text-emerald-800 transition-colors mt-0.5"
                style={{ fontWeight: 500 }}
              >
                <Receipt className="h-2.5 w-2.5" />
                {linkedInvoiceNo}
              </button>
            )}
          </div>
        </td>

        {/* Client */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <div className="min-w-0">
            <p
              className="text-[12px] text-zinc-900 truncate"
              style={{ fontWeight: 500 }}
            >
              {booking.clientCompany}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {booking.clientName}
            </p>
          </div>
        </td>

        {/* Project */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <p
            className="text-[12px] text-zinc-800 truncate"
            style={{ fontWeight: 500, maxWidth: 180 }}
          >
            {booking.projectName}
          </p>
        </td>

        {/* Inventory Item */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={cn(
                "h-7 w-7 rounded-md flex items-center justify-center shrink-0 relative",
                invConf.bg,
                invConf.border,
                "border",
              )}
            >
              <InvIcon className={cn("h-3.5 w-3.5", invConf.color)} />
              {booking.items && booking.items.length > 1 && (
                <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#007FFF] flex items-center justify-center shadow-sm">
                  <span
                    className="text-[8px] text-white leading-none"
                    style={{ fontWeight: 700 }}
                  >
                    +{booking.items.length - 1}
                  </span>
                </span>
              )}
            </div>
            <div className="min-w-0">
              {booking.items && booking.items.length > 1 ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <p
                      className="text-[12px] text-[#007FFF] truncate"
                      style={{ fontWeight: 600 }}
                    >
                      {booking.inventoryType} Package
                    </p>
                    <span
                      className="text-[9px] px-1.5 py-px rounded-full bg-[#007FFF] text-white shrink-0 whitespace-nowrap leading-tight"
                      style={{ fontWeight: 700 }}
                    >
                      {booking.items.length} items
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                    {booking.items[0].name}
                    <span className="text-zinc-300">
                      {" "}
                      & {booking.items.length - 1} more
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <p
                    className="text-[12px] truncate text-[#0e0e0e]"
                    style={{ fontWeight: 500 }}
                  >
                    {booking.inventoryName}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <p className="text-[10px] text-zinc-400 truncate">
                      {booking.inventoryType}
                    </p>
                    <span className="text-[10px] text-zinc-400 shrink-0">
                      · {booking.inventoryId}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </td>

        {/* Session Date */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100 whitespace-nowrap">
          <p className="text-[12px] text-zinc-700" style={{ fontWeight: 500 }}>
            {formattedDate}
          </p>
          {booking.inventoryType === "Equipment" && booking.callShift ? (
            (() => {
              const shift = CALL_SHIFTS.find((s) => s.id === booking.callShift);
              if (!shift)
                return (
                  <p className="text-[10px] text-zinc-400">
                    {booking.startTime} – {booking.endTime}
                  </p>
                );
              const ShiftIcon = shift.icon;
              return (
                <div
                  className={cn(
                    "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] border mt-0.5",
                    shift.bg,
                    shift.color,
                    shift.border,
                  )}
                  style={{ fontWeight: 600 }}
                >
                  <ShiftIcon className="h-2.5 w-2.5" />
                  {shift.label} · {shift.time}
                </div>
              );
            })()
          ) : isMultiDay ? (
            (booking as any).callShifts?.length ? (
              <div className="flex flex-col gap-0.5 mt-0.5">
                {((booking as any).callShifts as string[]).map((id: string) => {
                  const s = CALL_SHIFTS.find((x) => x.id === id);
                  if (!s) return null;
                  const Icon = s.icon;
                  return (
                    <div
                      key={id}
                      className={cn(
                        "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] border w-fit",
                        s.bg,
                        s.color,
                        s.border,
                      )}
                      style={{ fontWeight: 600 }}
                    >
                      <Icon className="h-2.5 w-2.5" />
                      {s.label} · {s.time}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10px] text-zinc-400">
                {dayCount} days • {booking.startTime} – {booking.endTime}
              </p>
            )
          ) : (
            <p className="text-[10px] text-zinc-400">
              {booking.startTime} – {booking.endTime}
            </p>
          )}
        </td>

        {/* Amount */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100 text-right whitespace-nowrap">
          <p className="text-[12px] text-zinc-800" style={{ fontWeight: 600 }}>
            {booking.amount}
          </p>
          <p className="text-[10px] text-zinc-400">{booking.duration}</p>
        </td>

        {/* Status */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-2 py-0.5 font-medium whitespace-nowrap",
              conf.className,
            )}
          >
            {booking.status}
          </Badge>
        </td>

        {/* Payment */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-2 py-0.5 font-medium",
              payConf.className,
            )}
          >
            {booking.paymentStatus}
          </Badge>
        </td>

        {/* Pay Mode */}
        <td className="py-3 px-3 align-middle border-b border-zinc-100">
          <div className="flex items-center gap-1.5">
            {booking.paymentMethod === "Online" ? (
              <Badge
                variant="outline"
                className="text-[10px] px-2 py-0.5 font-medium bg-blue-50 text-blue-700 border-blue-200 gap-1"
              >
                <CreditCard className="h-2.5 w-2.5" />
                Online
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-[10px] px-2 py-0.5 font-medium bg-orange-50 text-orange-700 border-orange-200 gap-1"
              >
                <Banknote className="h-2.5 w-2.5" />
                Cash
              </Badge>
            )}
            {isCash && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="flex items-center">
                    {booking.bookingOTPVerified && booking.closeOTPVerified ? (
                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    ) : booking.bookingOTPVerified ? (
                      <KeyRound className="h-3 w-3 text-amber-500" />
                    ) : (
                      <Lock className="h-3 w-3 text-zinc-400" />
                    )}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-[11px]">
                  {booking.bookingOTPVerified && booking.closeOTPVerified
                    ? "Both OTPs verified"
                    : booking.bookingOTPVerified
                      ? "Booking OTP verified · Close OTP pending"
                      : "Booking OTP pending"}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded Detail Row */}
      {isExpanded && (
        <tr className="bg-[#007FFF]/[0.02]">
          <td colSpan={10} className="p-0">
            <div className="px-5 py-4 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200 border-b border-[#007FFF]/15">
              {/* Live Session Banner */}
              {booking.status === "In Progress" && (
                <div className="flex items-center gap-3 bg-violet-50/70 border border-violet-200/70 rounded-xl px-4 py-3">
                  {/* Pulsing live dot */}
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-70" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-500" />
                  </span>
                  <Timer className="h-4 w-4 text-violet-600 shrink-0" />
                  <div className="min-w-0">
                    <p
                      className="text-[12px] text-violet-800"
                      style={{ fontWeight: 600 }}
                    >
                      Session in progress
                    </p>
                    {booking.sessionStartedAt && (
                      <p className="text-[11px] text-violet-500">
                        Started at{" "}
                        {new Date(booking.sessionStartedAt).toLocaleTimeString(
                          "en-IN",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          },
                        )}
                        {" · "}
                        {booking.clientName} notified via SMS & email
                      </p>
                    )}
                  </div>
                  {sessionElapsed && (
                    <div className="ml-auto shrink-0 bg-white border border-violet-200/80 rounded-lg px-3 py-1.5 text-right shadow-sm">
                      <p className="text-[9px] text-violet-400 tracking-widest uppercase">
                        Elapsed
                      </p>
                      <p
                        className="text-[17px] text-violet-800 font-mono leading-tight"
                        style={{ fontWeight: 700 }}
                      >
                        {sessionElapsed}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ── Rental Package Line Items (multi-item orders) ── */}
              {booking.items && booking.items.length > 1 && (
                <div className="rounded-xl border border-zinc-200/80 overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-zinc-50 to-slate-50/60 border-b border-zinc-100">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-md bg-[#007FFF]/10 flex items-center justify-center">
                        <Package className="h-3 w-3 text-[#007FFF]" />
                      </div>
                      <span
                        className="text-[11px] text-zinc-800 uppercase tracking-wider"
                        style={{ fontWeight: 700 }}
                      >
                        Rental Package
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[#007FFF]/10 text-[#007FFF] border border-[#007FFF]/20"
                        style={{ fontWeight: 600 }}
                      >
                        {booking.items.length} items
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {booking.duration}
                    </div>
                  </div>

                  {/* Column headers */}
                  <div className="grid grid-cols-[1fr_auto] gap-4 px-4 py-1.5 border-b border-zinc-100 bg-zinc-50/40">
                    <span
                      className="text-[9px] text-zinc-400 uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Item
                    </span>
                    <span
                      className="text-[9px] text-zinc-400 uppercase tracking-wider text-right"
                      style={{ fontWeight: 600 }}
                    >
                      Rate / Amount
                    </span>
                  </div>

                  {/* Item rows */}
                  <div className="divide-y divide-zinc-100/80">
                    {booking.items.map((item, idx) => {
                      const iConf = inventoryTypeConfig[item.type];
                      const IIcon = iConf.icon;
                      const days = isMultiDay && dayCount > 0 ? dayCount : 1;
                      const lineTotal = item.rateNum * days;
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-zinc-50/60",
                            idx === 0 && "bg-blue-50/20",
                          )}
                        >
                          {/* Icon */}
                          <div
                            className={cn(
                              "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                              iConf.bg,
                              iConf.border,
                            )}
                          >
                            <IIcon className={cn("h-3.5 w-3.5", iConf.color)} />
                          </div>
                          {/* Name + meta */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p
                                className="text-[12px] text-zinc-800 truncate"
                                style={{ fontWeight: 500 }}
                              >
                                {item.name}
                              </p>
                              {idx === 0 && (
                                <span
                                  className="text-[8px] px-1.5 py-px rounded-full bg-[#007FFF]/10 text-[#007FFF] border border-[#007FFF]/20 shrink-0 whitespace-nowrap"
                                  style={{ fontWeight: 600 }}
                                >
                                  PRIMARY
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[8px] px-1.5 py-0 h-4",
                                  iConf.bg,
                                  iConf.color,
                                  iConf.border,
                                )}
                              >
                                {item.type}
                              </Badge>
                              <span className="text-[10px] text-zinc-400 font-mono">
                                {item.id}
                              </span>
                              <span className="text-[9px] text-zinc-300">
                                ·
                              </span>
                              <span className="text-[10px] text-zinc-400 truncate">
                                {item.location}
                              </span>
                            </div>
                          </div>
                          {/* Rate + total */}
                          <div className="text-right shrink-0 space-y-0.5">
                            <p
                              className="text-[11px] text-zinc-600"
                              style={{ fontWeight: 500 }}
                            >
                              {item.rate}
                            </p>
                            {days > 1 && (
                              <p className="text-[10px] text-zinc-400">
                                × {days} days ={" "}
                                <span
                                  className="text-zinc-600"
                                  style={{ fontWeight: 600 }}
                                >
                                  ₹{lineTotal.toLocaleString("en-IN")}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Total footer */}
                  <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#007FFF]/[0.06] to-sky-50/60 border-t border-[#007FFF]/15">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-3.5 w-3.5 text-[#007FFF]" />
                      <span
                        className="text-[12px] text-zinc-700"
                        style={{ fontWeight: 600 }}
                      >
                        Package Total
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        ({booking.items.length} items
                        {isMultiDay && dayCount > 1
                          ? ` × ${dayCount} days`
                          : ""}
                        )
                      </span>
                    </div>
                    <span
                      className="text-[16px] text-[#007FFF]"
                      style={{ fontWeight: 700 }}
                    >
                      {booking.amount}
                    </span>
                  </div>
                </div>
              )}

              {/* Detail Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Col 1: Client */}
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <User className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Client</p>
                      <p
                        className="text-[12px] text-zinc-800"
                        style={{ fontWeight: 500 }}
                      >
                        {booking.clientCompany}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {booking.clientName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Email</p>
                      <p className="text-[12px] text-[#007FFF]">
                        {booking.clientEmail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Phone</p>
                      <p className="text-[12px] text-zinc-700">
                        {booking.clientPhone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CalendarDays className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Order Date</p>
                      <p
                        className="text-[12px] text-zinc-800"
                        style={{ fontWeight: 500 }}
                      >
                        {new Date(booking.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Col 2: Booking Details */}
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <Calendar className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Session Date</p>
                      <div className="flex items-center gap-1.5">
                        <p
                          className="text-[12px] text-zinc-800"
                          style={{ fontWeight: 500 }}
                        >
                          {formattedDate}
                        </p>
                        {isMultiDay && (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-blue-50 text-blue-700 border-blue-200"
                          >
                            {dayCount} days
                          </Badge>
                        )}
                      </div>
                      {booking.inventoryType === "Equipment" &&
                      ((booking as any).callShifts?.length ||
                        booking.callShift) ? (
                        (() => {
                          const shiftIds: string[] =
                            (booking as any).callShifts ??
                            (booking.callShift ? [booking.callShift] : []);
                          const shifts = shiftIds
                            .map((id) => CALL_SHIFTS.find((s) => s.id === id))
                            .filter(Boolean) as typeof CALL_SHIFTS;
                          if (!shifts.length) return null;
                          return (
                            <div className="flex flex-col gap-0.5 mt-1">
                              {shifts.map((shift) => {
                                const ShiftIcon = shift.icon;
                                return (
                                  <div
                                    key={shift.id}
                                    className={cn(
                                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] w-fit",
                                      shift.bg,
                                      shift.color,
                                      shift.border,
                                    )}
                                    style={{ fontWeight: 600 }}
                                  >
                                    <ShiftIcon className="h-3 w-3" />
                                    {shift.label} · {shift.time}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()
                      ) : isMultiDay ? (
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          Daily: {booking.startTime} – {booking.endTime}
                        </p>
                      ) : (
                        <p className="text-[11px] text-zinc-500">
                          {booking.startTime} – {booking.endTime} (
                          {booking.duration})
                        </p>
                      )}
                      {/* Operator note for equipment */}
                      {booking.inventoryType === "Equipment" &&
                        booking.notes?.includes("With Operator") && (
                          <div className="flex items-center gap-1 mt-1">
                            <UserCog className="h-3 w-3 text-sky-500" />
                            <span
                              className="text-[10px] text-sky-600"
                              style={{ fontWeight: 500 }}
                            >
                              Operator included
                            </span>
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CreditCard className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Payment</p>
                      <div className="flex items-center gap-1.5">
                        <p
                          className="text-[12px] text-zinc-800"
                          style={{ fontWeight: 500 }}
                        >
                          {booking.amount}
                        </p>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[9px] px-1.5 py-0",
                            payConf.className,
                          )}
                        >
                          {booking.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  {/* Invoice Link */}
                  <div className="flex items-start gap-2">
                    <Receipt className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Invoice</p>
                      {linkedInvoiceNo ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewInvoice?.(linkedInvoiceNo);
                          }}
                          className="flex items-center gap-1 text-[12px] text-[#007FFF] hover:text-[#0066CC] transition-colors"
                          style={{ fontWeight: 500 }}
                        >
                          {linkedInvoiceNo}
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      ) : booking.source === "online" &&
                        booking.paymentMethod !== "Cash" ? (
                        <div className="flex items-center gap-1 mt-0.5">
                          <p
                            className="text-[12px] text-emerald-600"
                            style={{ fontWeight: 500 }}
                          >
                            Auto-generated by system
                          </p>
                        </div>
                      ) : (
                        <p className="text-[12px] text-zinc-400 italic">
                          Not generated
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <FileText className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">Project</p>
                      <p className="text-[12px] text-zinc-700">
                        {booking.projectName}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Col 3: Inventory + Call Sheet (Equipment) */}
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <InvIcon
                      className={cn(
                        "h-3.5 w-3.5 mt-0.5 shrink-0",
                        invConf.color,
                      )}
                    />
                    <div>
                      <p className="text-[11px] text-zinc-400">
                        Inventory Item
                      </p>
                      <p
                        className="text-[12px] text-zinc-800"
                        style={{ fontWeight: 500 }}
                      >
                        {booking.inventoryName}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[9px] px-1.5 py-0",
                            invConf.bg,
                            invConf.color,
                            invConf.border,
                          )}
                        >
                          {booking.inventoryType}
                        </Badge>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {booking.inventoryId}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[11px] text-zinc-400">
                        Pickup Location
                      </p>
                      <p className="text-[12px] text-zinc-700">
                        {booking.inventoryLocation}
                      </p>
                    </div>
                  </div>
                  {booking.engineer && (
                    <div className="flex items-start gap-2">
                      <Building2 className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[11px] text-zinc-400">
                          Assigned Engineer
                        </p>
                        <p className="text-[12px] text-zinc-700">
                          {booking.engineer}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ── Call Sheet Card — Equipment only ── */}
                  {booking.inventoryType === "Equipment" &&
                    (() => {
                      const shiftIds: string[] =
                        (booking as any).callShifts ??
                        (booking.callShift ? [booking.callShift] : []);
                      const shifts = shiftIds
                        .map((id) => CALL_SHIFTS.find((s) => s.id === id))
                        .filter(Boolean) as typeof CALL_SHIFTS;
                      const hasOperator =
                        booking.notes?.includes("With Operator") ||
                        booking.notes?.includes("Operator included");
                      const totalHours = shifts.reduce(
                        (sum, s) => sum + s.hours,
                        0,
                      );
                      const isMultiShift = shifts.length > 1;

                      return (
                        <div
                          className={cn(
                            "rounded-xl border bg-white overflow-hidden",
                            shifts.length
                              ? shifts[0].border
                              : "border-zinc-100",
                          )}
                        >
                          {/* Top label row */}
                          <div className="flex items-center justify-between px-3 pt-2 pb-0">
                            <div className="flex items-center gap-1">
                              <Clapperboard className="h-2.5 w-2.5 text-zinc-300" />
                              <span
                                className="text-[8px] uppercase tracking-[0.12em] text-zinc-400"
                                style={{ fontWeight: 700 }}
                              >
                                Call Sheet
                              </span>
                              {isMultiShift && (
                                <span
                                  className="ml-1 px-1 py-px rounded-full bg-zinc-100 text-zinc-500 text-[7px]"
                                  style={{ fontWeight: 600 }}
                                >
                                  Split
                                </span>
                              )}
                            </div>
                            {hasOperator && (
                              <div className="flex items-center gap-0.5 bg-sky-50 rounded-full px-1.5 py-px border border-sky-200">
                                <UserCog className="h-2 w-2 text-sky-500" />
                                <span
                                  className="text-[8px] text-sky-600"
                                  style={{ fontWeight: 600 }}
                                >
                                  +Operator
                                </span>
                              </div>
                            )}
                          </div>

                          {shifts.length > 0 ? (
                            <>
                              {shifts.map((shift, i) => {
                                const ShiftIcon = shift.icon;
                                return (
                                  <div
                                    key={shift.id}
                                    className={cn(
                                      "flex items-center gap-2 px-3 pt-1.5",
                                      i < shifts.length - 1
                                        ? "pb-1"
                                        : isMultiShift
                                          ? "pb-1.5"
                                          : "pb-2",
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
                                        shift.bg,
                                      )}
                                    >
                                      <ShiftIcon
                                        className={cn(
                                          "h-3.5 w-3.5",
                                          shift.color,
                                        )}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p
                                        className={cn(
                                          "text-[11px]",
                                          shift.color,
                                        )}
                                        style={{
                                          fontWeight: 700,
                                        }}
                                      >
                                        {shift.label} Shift
                                      </p>
                                      <div className="flex items-center gap-1 mt-px">
                                        <Clock className="h-2 w-2 text-zinc-400 shrink-0" />
                                        <span className="text-[10px] text-zinc-500">
                                          {shift.time}
                                        </span>
                                      </div>
                                    </div>
                                    <div
                                      className={cn(
                                        "shrink-0 flex flex-col items-center justify-center h-7 w-7 rounded-lg",
                                        shift.bg,
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "text-[11px] leading-none",
                                          shift.color,
                                        )}
                                        style={{
                                          fontWeight: 800,
                                        }}
                                      >
                                        {shift.hours}
                                      </span>
                                      <span
                                        className={cn(
                                          "text-[7px] leading-none mt-[2px]",
                                          shift.color,
                                        )}
                                        style={{
                                          fontWeight: 600,
                                          opacity: 0.65,
                                        }}
                                      >
                                        hrs
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Total footer — multi-shift only */}
                              {isMultiShift && (
                                <div className="flex items-center justify-between px-3 py-1.5 border-t border-zinc-100 bg-zinc-50/60">
                                  <span
                                    className="text-[8px] uppercase tracking-wider text-zinc-400"
                                    style={{ fontWeight: 600 }}
                                  >
                                    Total Duration
                                  </span>
                                  <span
                                    className="text-[11px] text-zinc-700"
                                    style={{ fontWeight: 700 }}
                                  >
                                    {totalHours} hrs
                                  </span>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="flex items-center gap-2 px-3 pt-1.5 pb-2">
                              <div className="h-7 w-7 rounded-lg bg-zinc-50 border border-dashed border-zinc-200 flex items-center justify-center shrink-0">
                                <Clapperboard className="h-3 w-3 text-zinc-300" />
                              </div>
                              <p className="text-[10px] text-zinc-400 italic">
                                No call sheet assigned
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                </div>
              </div>

              {/* Payment Method & OTP Section */}
              {isCash && (
                <div className="bg-gradient-to-r from-orange-50/80 to-amber-50/50 rounded-xl p-3.5 border border-orange-200/50">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-6 w-6 rounded-lg bg-orange-100 flex items-center justify-center">
                      <Banknote className="h-3.5 w-3.5 text-orange-600" />
                    </div>
                    <div>
                      <p
                        className="text-[12px] text-orange-800"
                        style={{ fontWeight: 600 }}
                      >
                        Cash Offline Payment
                      </p>
                      <p className="text-[10px] text-orange-600/70">
                        Verify OTPs to confirm booking & close order
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Booking OTP Card */}
                    <div
                      className={cn(
                        "rounded-lg border p-3 transition-all",
                        booking.bookingOTPVerified
                          ? "bg-emerald-50/80 border-emerald-200/60"
                          : "bg-white border-orange-200/60",
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <KeyRound
                            className={cn(
                              "h-3.5 w-3.5",
                              booking.bookingOTPVerified
                                ? "text-emerald-500"
                                : "text-orange-500",
                            )}
                          />
                          <span
                            className="text-[11px]"
                            style={{
                              fontWeight: 600,
                              color: booking.bookingOTPVerified
                                ? "#059669"
                                : "#c2410c",
                            }}
                          >
                            Booking OTP
                          </span>
                        </div>
                        {booking.bookingOTPVerified ? (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-emerald-50 text-emerald-700 border-emerald-200 gap-0.5"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200 gap-0.5"
                          >
                            <AlertCircle className="h-2.5 w-2.5" />
                            Pending
                          </Badge>
                        )}
                      </div>

                      {booking.bookingOTPVerified ? (
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                          <p className="text-[11px] text-emerald-700">
                            Booking confirmed by client OTP
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-zinc-500">
                              Client received OTP{" "}
                              <span className="font-mono text-zinc-400">
                                ({booking.bookingOTP})
                              </span>
                              . Enter to confirm.
                            </p>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  className="inline-flex items-center gap-1 text-[9px] text-orange-600 hover:text-orange-700 cursor-pointer px-1.5 py-0.5 rounded hover:bg-orange-100/50 transition-colors shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onResendOTP(booking.id, "booking");
                                  }}
                                >
                                  <RotateCw className="h-2.5 w-2.5" />
                                  Resend
                                </button>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="text-[11px]"
                              >
                                Regenerate & resend Booking OTP to client
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="relative flex-1">
                              <Hash className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                              <Input
                                placeholder="Enter 6-digit OTP"
                                className="h-7 pl-7 text-[11px] rounded-md border-orange-200 font-mono tracking-widest"
                                maxLength={6}
                                value={bookingOTPInput}
                                onChange={(e) => {
                                  setBookingOTPInput(
                                    e.target.value.replace(/\D/g, ""),
                                  );
                                  setOtpError(null);
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <Button
                              size="sm"
                              className="h-7 text-[10px] gap-1 px-2.5 bg-orange-600 hover:bg-orange-700"
                              disabled={bookingOTPInput.length !== 6}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBookingOTPVerify();
                              }}
                            >
                              <ShieldCheck className="h-3 w-3" />
                              Verify
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Close OTP Card */}
                    <div
                      className={cn(
                        "rounded-lg border p-3 transition-all",
                        booking.closeOTPVerified
                          ? "bg-emerald-50/80 border-emerald-200/60"
                          : !booking.bookingOTPVerified
                            ? "bg-zinc-50/60 border-zinc-200/40 opacity-60"
                            : "bg-white border-orange-200/60",
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Unlock
                            className={cn(
                              "h-3.5 w-3.5",
                              booking.closeOTPVerified
                                ? "text-emerald-500"
                                : booking.bookingOTPVerified
                                  ? "text-orange-500"
                                  : "text-zinc-400",
                            )}
                          />
                          <span
                            className="text-[11px]"
                            style={{
                              fontWeight: 600,
                              color: booking.closeOTPVerified
                                ? "#059669"
                                : booking.bookingOTPVerified
                                  ? "#c2410c"
                                  : "#a1a1aa",
                            }}
                          >
                            Order Close OTP
                          </span>
                        </div>
                        {booking.closeOTPVerified ? (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-emerald-50 text-emerald-700 border-emerald-200 gap-0.5"
                          >
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            Verified
                          </Badge>
                        ) : !booking.bookingOTPVerified ? (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-zinc-50 text-zinc-400 border-zinc-200 gap-0.5"
                          >
                            <Lock className="h-2.5 w-2.5" />
                            Locked
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200 gap-0.5"
                          >
                            <AlertCircle className="h-2.5 w-2.5" />
                            Pending
                          </Badge>
                        )}
                      </div>

                      {booking.closeOTPVerified ? (
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                          <p className="text-[11px] text-emerald-700">
                            Order closed & verified
                          </p>
                        </div>
                      ) : !booking.bookingOTPVerified ? (
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-zinc-300" />
                          <p className="text-[10px] text-zinc-400">
                            Verify Booking OTP first to unlock
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-zinc-500">
                              Client shares Close OTP{" "}
                              <span className="font-mono text-zinc-400">
                                ({booking.closeOTP})
                              </span>{" "}
                              after service.
                            </p>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  className="inline-flex items-center gap-1 text-[9px] text-emerald-600 hover:text-emerald-700 cursor-pointer px-1.5 py-0.5 rounded hover:bg-emerald-100/50 transition-colors shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onResendOTP(booking.id, "close");
                                  }}
                                >
                                  <RotateCw className="h-2.5 w-2.5" />
                                  Resend
                                </button>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="text-[11px]"
                              >
                                Regenerate & resend Close OTP to client
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="relative flex-1">
                              <Hash className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                              <Input
                                placeholder="Enter 6-digit OTP"
                                className="h-7 pl-7 text-[11px] rounded-md border-orange-200 font-mono tracking-widest"
                                maxLength={6}
                                value={closeOTPInput}
                                onChange={(e) => {
                                  setCloseOTPInput(
                                    e.target.value.replace(/\D/g, ""),
                                  );
                                  setOtpError(null);
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <Button
                              size="sm"
                              className="h-7 text-[10px] gap-1 px-2.5 bg-emerald-600 hover:bg-emerald-700"
                              disabled={closeOTPInput.length !== 6}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCloseOTPVerify();
                              }}
                            >
                              <Unlock className="h-3 w-3" />
                              Close
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {otpError && (
                    <div className="flex items-center gap-1.5 mt-2 text-[10px] text-red-600 bg-red-50 px-2 py-1 rounded-md border border-red-200/50">
                      <XCircle className="h-3 w-3 shrink-0" />
                      {otpError}
                    </div>
                  )}
                </div>
              )}

              {/* Online Payment Info */}
              {booking.paymentMethod === "Online" && (
                <div className="bg-gradient-to-r from-blue-50/80 to-sky-50/50 rounded-xl p-3 border border-blue-200/50">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-blue-100 flex items-center justify-center">
                      <CreditCard className="h-3.5 w-3.5 text-blue-600" />
                    </div>
                    <div>
                      <p
                        className="text-[12px] text-blue-800"
                        style={{ fontWeight: 600 }}
                      >
                        Online Gateway Payment
                      </p>
                      <p className="text-[10px] text-blue-600/70">
                        {booking.paymentStatus === "Paid"
                          ? "Payment received via payment gateway"
                          : booking.paymentStatus === "Partial"
                            ? "Partial payment received — balance pending"
                            : booking.paymentStatus === "Refunded"
                              ? "Amount refunded to client's account"
                              : "Awaiting online payment from client"}
                      </p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[9px] px-1.5 py-0",
                          payConf.className,
                        )}
                      >
                        {booking.paymentStatus}
                      </Badge>
                      {(booking.paymentStatus === "Pending" ||
                        booking.paymentStatus === "Partial") && (
                        <Button
                          size="sm"
                          className="h-7 text-[10px] gap-1 px-2.5 bg-[#007FFF] hover:bg-[#0066CC]"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenGateway(booking.id);
                          }}
                        >
                          <Wallet className="h-3 w-3" />
                          Send Payment Request
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Notes */}
              {booking.notes && (
                <div className="bg-zinc-50/50 rounded-lg p-2.5 border border-zinc-200/60">
                  <div className="flex items-center gap-1.5 mb-1">
                    <FileText className="h-3 w-3 text-zinc-400" />
                    <span
                      className="text-[10px] text-zinc-400"
                      style={{ fontWeight: 500 }}
                    >
                      NOTES
                    </span>
                  </div>
                  <p className="text-[12px] text-zinc-600 leading-relaxed">
                    {booking.notes}
                  </p>
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-zinc-200/60 flex-wrap">
                {/* Quick Actions */}
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(booking.id);
                    toast.success("Order ID copied", {
                      description: booking.id,
                    });
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy ID
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast.info("Reminder sent", {
                      description: `Email sent to ${booking.clientName}`,
                    });
                  }}
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Reminder
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast.info("Invoice downloaded", {
                      description: `Invoice for ${booking.id}`,
                    });
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Invoice
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-[#007FFF]/40 text-[#007FFF] hover:bg-[#007FFF]/5"
                  onClick={(e) => {
                    e.stopPropagation();
                    crossView.openConversationForClient({
                      clientName: booking.clientName,
                      clientEmail: booking.clientEmail,
                      clientPhone: booking.clientPhone,
                      clientCompany: booking.clientCompany,
                      bookingId: booking.id,
                      inventoryName: booking.inventoryName,
                      bookingStatus: booking.status,
                    });
                    toast.success("Opening Messages", {
                      description: `Navigating to conversation with ${booking.clientName}`,
                    });
                  }}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Message Client
                </Button>

                {/* Divider */}
                <div className="h-6 w-px bg-zinc-200 mx-0.5" />

                {booking.status === "Pending" && (
                  <>
                    {isCash && !booking.bookingOTPVerified ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span>
                            <Button
                              size="sm"
                              className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF]/50 cursor-not-allowed"
                              disabled
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Confirm (OTP Required)
                            </Button>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-[11px]">
                          Verify Booking OTP above to confirm this cash order
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <Button
                        size="sm"
                        className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
                        onClick={() => {
                          onStatusChange(booking.id, "Confirmed");
                          toast.success("Order confirmed", {
                            description: `${booking.clientName} — ${booking.inventoryName}`,
                          });
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setCancelDialogOpen(true)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Decline
                    </Button>
                  </>
                )}
                {booking.status === "Confirmed" && (
                  <>
                    <Button
                      size="sm"
                      className="h-8 rounded-lg text-[12px] gap-1.5 bg-violet-600 hover:bg-violet-700"
                      onClick={() => {
                        const now = new Date().toISOString();
                        onStatusChange(
                          booking.id,
                          "In Progress",
                          undefined,
                          now,
                        );
                        toast.success("Session started", {
                          description: `${booking.clientName}'s session is now in progress`,
                        });
                        setTimeout(() => {
                          toast.info("Client notified", {
                            description: `SMS & email sent to ${booking.clientName} — session has begun`,
                          });
                        }, 900);
                      }}
                    >
                      <Timer className="h-3.5 w-3.5" />
                      Start Session
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                      onClick={() => setRescheduleOpen(true)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setCancelDialogOpen(true)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </Button>
                  </>
                )}
                {/* Generate Invoice — for manual bookings or online cash bookings; online-paid bookings auto-generate */}
                {booking.status !== "Cancelled" &&
                  !linkedInvoiceNo &&
                  (booking.source === "manual" || isCash) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      onClick={() => onGenerateInvoice?.(booking)}
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Generate Invoice
                    </Button>
                  )}
                {booking.status === "In Progress" && (
                  <>
                    {isCash && !booking.closeOTPVerified ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span>
                            <Button
                              size="sm"
                              className="h-8 rounded-lg text-[12px] gap-1.5 bg-emerald-600/50 cursor-not-allowed"
                              disabled
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Complete (Close OTP Required)
                            </Button>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-[11px]">
                          Verify Close OTP above to complete this cash order
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <Button
                        size="sm"
                        className="h-8 rounded-lg text-[12px] gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => {
                          onStatusChange(booking.id, "Completed", "Paid");
                          toast.success("Session completed", {
                            description: `${booking.clientName}'s order marked as complete`,
                          });
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Complete
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}

      {/* Cancel AlertDialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              This will cancel {booking.clientName}'s booking for{" "}
              <strong>{booking.inventoryName}</strong> on {formattedDate}. The
              client will be notified and a refund will be processed per your
              cancellation policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-lg">
              Keep Order
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-lg bg-red-600 hover:bg-red-700"
              onClick={() => {
                onStatusChange(booking.id, "Cancelled", "Refunded");
                toast.success("Order cancelled", {
                  description: `${booking.clientName}'s booking has been cancelled`,
                });
              }}
            >
              Cancel Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reschedule Dialog */}
      <RescheduleDialog
        open={rescheduleOpen}
        onOpenChange={setRescheduleOpen}
        booking={booking}
        onConfirm={(data) => {
          onReschedule?.(booking.id, data);
          setRescheduleOpen(false);
        }}
      />
    </>
  );
}
