import React, { useState, useEffect } from "react";
import {
  Check,
  Monitor,
  MapPin,
  Star,
  Clock,
  CalendarDays,
  Calculator,
  CreditCard,
  Banknote,
  Mail,
  Users,
  Bell,
  CircleCheckBig,
  IndianRupee,
  Layers,
  Share2,
  Search,
  Smartphone,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ImageWithFallback } from "./ImageWithFallback";
import { format } from "date-fns";
import { toast } from "sonner";

interface BookingConfirmationProps {
  product: any;
  galleryImages: string[];
  dateRange: any;
  timeSlot: { start: string; end: string };
  quantity: number;
  billingMode: string;
  paymentMethod: "cash" | "online" | null;
  financials: {
    baseCost: number;
    gst: number;
    labCost: number;
    platformFee: number;
    netPayable: number;
    advanceAmount: number;
  };
  bookingRef: { id: string; txnId: string; invoiceNo: string };
  /** Full order object from POST /api/ad-order/booking/ (source of truth). */
  bookingResult?: any;
  onClose: () => void;
}

// Hide the (mock) Cast & Crew Acknowledgements block for now without removing it.
const SHOW_ACKNOWLEDGEMENTS = false;

function fmtTime(t?: string | null): string | null {
  if (!t) return null;
  const [hh, mm] = String(t).split(":");
  const h = Number(hh);
  if (Number.isNaN(h)) return String(t);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${String(h12).padStart(2, "0")}:${mm ?? "00"} ${ampm}`;
}

export function BookingConfirmation({
  product,
  galleryImages,
  dateRange,
  timeSlot,
  quantity,
  billingMode,
  paymentMethod,
  financials,
  bookingRef,
  bookingResult,
  onClose,
}: BookingConfirmationProps) {
  // removed activeTab state — only Order & Booking is shown

  // Prefer the real booking response over client-side props wherever available.
  const order: any = bookingResult ?? {};
  const item: any = order?.items?.[0] ?? {};
  const details: any = item?.detail?.details ?? {};
  const inv: any = details?.inventory_item ?? {};
  const sheet: any = Array.isArray(details?.call_sheet_snapshot)
    ? details.call_sheet_snapshot[0]
    : null;

  const num = (v: any, fallback: number) =>
    v == null || v === "" ? fallback : Number(v);

  const refId: string = order?.order_number ?? bookingRef.id;
  const statusLabel: string = order?.order_status ?? "Confirmed";
  const totalPayable = num(order?.total_amount, financials.netPayable);
  const baseRate = num(order?.subtotal, financials.baseCost);
  const studioName: string = inv?.name ?? item?.media_name ?? product?.title;
  const studioCategory: string = inv?.category ?? product?.subType;
  const fromDate: Date | undefined = details?.from_date
    ? new Date(details.from_date)
    : dateRange?.from;
  const toDate: Date | undefined = details?.to_date
    ? new Date(details.to_date)
    : dateRange?.to;
  const startTime =
    fmtTime(details?.start_time ?? sheet?.from_time) ?? timeSlot.start;
  const endTime = fmtTime(details?.end_time ?? sheet?.to_time) ?? timeSlot.end;
  const qty = details?.quantity ?? quantity;
  const isOnline =
    String(order?.payment_method ?? "").toLowerCase() === "online" ||
    paymentMethod === "online";

  const dayCount =
    fromDate && toDate
      ? Math.round(
          (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  const [lastActivityTime, setLastActivityTime] = useState<string>(
    format(new Date(), "hh:mm") + format(new Date(), "aa").toLowerCase(),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setLastActivityTime(
        format(new Date(), "hh:mm") + format(new Date(), "aa").toLowerCase(),
      );
    }, 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-400">
      {/* Success Header Banner removed — details are shown below */}

      {/* Order & Booking Content — no tabs */}
      <div className="flex-1 overflow-y-auto pt-10 pb-8 px-6 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Success Status Banner */}
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-100">
                <CircleCheckBig className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2
                  className="text-zinc-900 leading-none mb-1"
                  style={{
                    fontSize: "24px",
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Booking Confirmed
                </h2>
                <p className="text-zinc-500 text-[11px] font-bold tracking-wider uppercase opacity-70">
                  Production slot successfully reserved for {studioName}
                </p>
              </div>
            </div>

            {/* Header Button (Updated to 'Return to Studio') */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => toast.info("Sharing options coming soon!")}
                className="h-10 w-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 transition-all hover:shadow-sm"
              >
                <Share2 className="h-5 w-5" />
              </button>
              <button
                onClick={onClose}
                className="h-10 px-4 rounded-xl bg-[#4880FF] text-white hover:bg-[#3D70EF] transition-all flex items-center gap-2 group shadow-lg shadow-blue-200"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider hidden sm:block">
                  Return to Studio
                </span>
                <div className="h-6 w-6 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Monitor className="h-3.5 w-3.5" />
                </div>
              </button>
            </div>
          </div>

          {/* Top Row: Booking Ticket + Sidebar */}
          <div className="w-full h-px bg-zinc-200 my-4" />
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 mt-4">
            {/* Main Booking Ticket & Dispatch (70% Width) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden relative">
                {/* Ticket Top: Studio Info */}
                <div className="p-6 pb-0">
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="flex gap-4">
                      <div className="h-20 w-20 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-100 shrink-0 shadow-sm">
                        <ImageWithFallback
                          src={galleryImages[0]}
                          alt="Studio"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                            {studioCategory}
                          </span>
                        </div>
                        <h4
                          className="text-zinc-900 leading-tight mb-1"
                          style={{ fontSize: "20px", fontWeight: 800 }}
                        >
                          {studioName}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                          <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                          <span className="truncate max-w-[200px]">
                            {product.location}
                          </span>
                          <span className="text-zinc-300 mx-1">•</span>
                          <div className="flex items-center gap-1 text-zinc-900 font-bold">
                            <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
                            {product.rating}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="hidden sm:block text-right">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">
                        Booking Ref
                      </p>
                      <p className="text-sm text-zinc-900 font-mono font-bold tracking-tight bg-zinc-100 px-2 py-1 rounded-md mb-2">
                        {refId}
                      </p>
                      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-50 text-[10px] px-2 h-5 font-bold uppercase tracking-wider">
                        {statusLabel}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Perforation Line */}
                <div className="relative h-4 flex items-center justify-between overflow-hidden">
                  <div className="absolute -left-2 w-4 h-4 rounded-full bg-zinc-50 border border-zinc-200" />
                  <div className="w-full border-t border-dashed border-zinc-200 mx-2" />
                  <div className="absolute -right-2 w-4 h-4 rounded-full bg-zinc-50 border border-zinc-200" />
                </div>

                {/* Ticket Middle: Schedule */}
                <div className="p-6 py-4">
                  <div
                    className="grid grid-cols-2 gap-0 relative"
                  >
                    {/* Vertical Divider */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-zinc-100 hidden sm:block" />

                    {/* Left Column */}
                    <div className="space-y-6 sm:pr-10">
                      <div className="group">
                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-[0.15em] mb-2.5 flex items-center gap-2">
                          <div className="h-4 w-4 rounded bg-zinc-50 flex items-center justify-center border border-zinc-100 group-hover:bg-zinc-100 transition-colors">
                            <CalendarDays className="h-2.5 w-2.5 text-zinc-500" />
                          </div>
                          Check-in
                        </div>
                        <div className="pl-6">
                          <p className="text-[13px] text-zinc-900 font-bold leading-none mb-1">
                            {fromDate ? format(fromDate, "EEE, MMM dd, yyyy") : "-"}
                          </p>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            Starts at {startTime}
                          </p>
                        </div>
                      </div>

                      <div className="group">
                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-[0.15em] mb-2.5 flex items-center gap-2">
                          <div className="h-4 w-4 rounded bg-zinc-50 flex items-center justify-center border border-zinc-100 group-hover:bg-zinc-100 transition-colors">
                            <Clock className="h-2.5 w-2.5 text-zinc-500" />
                          </div>
                          Duration
                        </div>
                        <div className="pl-6">
                          <p className="text-[13px] text-zinc-900 font-bold leading-none mb-1">
                            {dayCount} Production Days
                          </p>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            {qty} {qty === 1 ? "Unit" : "Units"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6 sm:pl-10 border-l border-zinc-100 sm:border-0">
                      <div className="group">
                        <p className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-[0.15em] mb-2.5 flex items-center gap-2">
                          <span className="h-4 w-4 rounded bg-zinc-50 flex items-center justify-center border border-zinc-100 group-hover:bg-zinc-100 transition-colors">
                            <CalendarDays className="h-2.5 w-2.5 text-zinc-500" />
                          </span>
                          Check-out
                        </p>
                        <div className="pl-6">
                          <p className="text-[13px] text-zinc-900 font-bold leading-none mb-1">
                            {toDate ? format(toDate, "EEE, MMM dd, yyyy") : "-"}
                          </p>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            Ends at {endTime}
                          </p>
                        </div>
                      </div>

                      <div className="group">
                        <div className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-[0.15em] mb-2.5 flex items-center gap-2">
                          <div className="h-4 w-4 rounded bg-zinc-50 flex items-center justify-center border border-zinc-100 group-hover:bg-zinc-100 transition-colors">
                            <Calculator className="h-2.5 w-2.5 text-zinc-500" />
                          </div>
                          Rate Mode
                        </div>
                        <div className="pl-6">
                          <p className="text-[13px] text-zinc-900 font-bold leading-none mb-1 uppercase tracking-tight">
                            {billingMode.replace("_", " ")} Mode
                          </p>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            ₹{baseRate.toLocaleString()} Base Unit Rate
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Perforation Line */}
                <div className="relative h-4 flex items-center justify-between overflow-hidden">
                  <div className="absolute -left-2 w-4 h-4 rounded-full bg-zinc-50 border border-zinc-200" />
                  <div className="w-full border-t border-dashed border-zinc-200 mx-2" />
                  <div className="absolute -right-2 w-4 h-4 rounded-full bg-zinc-50 border border-zinc-200" />
                </div>

                {/* Ticket Bottom: Payment Summary */}
                <div className="p-6 pt-4 bg-zinc-50/30">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "h-12 w-12 rounded-xl flex items-center justify-center shadow-sm border",
                          paymentMethod === "online"
                            ? "bg-blue-50 border-blue-100 text-blue-600"
                            : "bg-emerald-50 border-emerald-100 text-emerald-600",
                        )}
                      >
                        {paymentMethod === "online" ? (
                          <CreditCard className="h-6 w-6" />
                        ) : (
                          <Banknote className="h-6 w-6" />
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-0.5">
                          Payment Method
                        </p>
                        <p className="text-sm text-zinc-900 font-bold">
                          {paymentMethod === "online"
                            ? "Online Payment"
                            : "Pay at Studio (Cash)"}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {paymentMethod === "online"
                            ? "Transaction ID: " + bookingRef.txnId
                            : "Advance platform fee paid"}
                        </p>
                      </div>
                    </div>
                    <div className="w-full sm:w-auto text-right">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-0.5">
                        Net Payable
                      </p>
                      <div className="flex items-center justify-end gap-1">
                        <IndianRupee
                          className="h-4 w-4 text-zinc-900"
                          strokeWidth={3}
                        />
                        <span className="text-2xl text-zinc-900 font-black tracking-tight">
                          {totalPayable.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[10px] text-emerald-600 font-bold uppercase">
                        {paymentMethod === "online"
                          ? "Fully Paid"
                          : "Balance at Studio"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar: Status & Actions (30% Width) */}
            <div className="lg:col-span-3 space-y-6">
              <div
                className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-[0.02] pointer-events-none">
                  <Layers className="h-24 w-24 text-zinc-900" />
                </div>

                <div className="flex items-center justify-between mb-6 relative z-10">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    <span className="text-[10px] text-zinc-500 uppercase tracking-[0.1em] font-extrabold">
                      Studio Tracking
                    </span>
                  </div>
                </div>

                <div className="relative pl-6 space-y-5 relative z-10">
                  <div className="absolute left-[9px] top-1.5 bottom-1.5 w-[1.5px] bg-zinc-100" />

                  {[
                    {
                      label: "Booking Created",
                      done: true,
                      desc: `REF ${refId}`,
                    },
                    {
                      label: "Payment Mode",
                      done: true,
                      desc: isOnline ? "Online Payment" : "Pay at Studio",
                    },
                    {
                      label: "Notification Via",
                      done: true,
                      desc: "Email, App, Message",
                    },
                    {
                      label: "Status",
                      done: true,
                      desc: statusLabel,
                    },
                    {
                      label: "Last Activity",
                      done: true,
                      desc: lastActivityTime,
                    },
                    {
                      label: "Session Time",
                      done: true,
                      desc: `${startTime} - ${endTime}`,
                    },
                  ].map((step, i) => (
                    <div key={i} className="relative flex gap-3">
                      <div
                        className={cn(
                          "h-4.5 w-4.5 rounded-full flex items-center justify-center shrink-0 z-10 ring-[4px] ring-white transition-all duration-300",
                          step.done
                            ? "bg-emerald-500"
                            : "bg-white border-[1.5px] border-zinc-200",
                        )}
                      >
                        {step.done ? (
                          <Check
                            className="h-2.5 w-2.5 text-white"
                            strokeWidth={3}
                          />
                        ) : (
                          <div className="h-1 w-1 rounded-full bg-zinc-200" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              "truncate leading-none text-[12px]",
                              step.done
                                ? "text-zinc-900 font-bold"
                                : "text-zinc-400 font-semibold",
                            )}
                          >
                            {step.label}
                          </p>
                        </div>
                        <p className="text-zinc-400 font-medium uppercase tracking-tighter truncate mt-1 text-[10px]">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-50 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest">
                      Active
                    </span>
                  </div>
                  <button className="text-[9px] text-zinc-400 hover:text-zinc-900 font-bold uppercase transition-colors">
                    Sync
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* end top grid row */}

          {/* Full-Width: Cast & Crew Acknowledgements (hidden for now via
              SHOW_ACKNOWLEDGEMENTS - kept in place, not removed). */}
          {SHOW_ACKNOWLEDGEMENTS && (
          <div
            className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden"
          >
            {/* Section Header */}
            <div className="p-5 pb-1">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2.5 mb-1">
                    <div className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0 border border-zinc-200">
                      <Users className="h-3.5 w-3.5 text-zinc-600" />
                    </div>
                    <div>
                      <h3 className="text-[15px] text-zinc-900 leading-tight font-extrabold">
                        Cast & Crew Acknowledgements
                      </h3>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">
                        Auto-tracking delivery: App, SMS, Email
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3 mb-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] text-zinc-400 font-extrabold uppercase tracking-widest">
                        Acknowledgment Progress
                      </span>
                      <span className="text-[9px] text-emerald-600 font-black">
                        70% COMPLETE
                      </span>
                    </div>
                    <div className="h-1 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                        style={{ width: "70%" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex items-stretch gap-2 shrink-0">
                  <div className="flex flex-col items-center justify-center bg-zinc-50 border border-zinc-100 rounded-xl px-3.5 py-2 min-w-[64px]">
                    <span className="text-xl text-zinc-900 font-black leading-none">
                      40
                    </span>
                    <span className="text-[8px] text-zinc-400 font-extrabold uppercase tracking-widest mt-1">
                      Total
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-2 min-w-[64px]">
                    <span className="text-xl text-emerald-700 font-black leading-none">
                      28
                    </span>
                    <span className="text-[8px] text-emerald-500 font-extrabold uppercase tracking-widest mt-1">
                      Done
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center bg-orange-50 border border-orange-100 rounded-xl px-3.5 py-2 min-w-[64px]">
                    <span className="text-xl text-orange-600 font-black leading-none">
                      12
                    </span>
                    <span className="text-[8px] text-orange-400 font-extrabold uppercase tracking-widest mt-1">
                      Pending
                    </span>
                  </div>

                  <div className="hidden lg:flex flex-col gap-1 justify-center pl-2 border-l border-zinc-100 ml-1">
                    <div className="flex items-center gap-1.5">
                      <Smartphone className="h-2.5 w-2.5 text-blue-500" />
                      <span className="text-[10px] text-zinc-600 font-bold">
                        16 App
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-2.5 w-2.5 text-violet-500" />
                      <span className="text-[10px] text-zinc-600 font-bold">
                        14 Email
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="h-2.5 w-2.5 text-green-500" />
                      <span className="text-[10px] text-zinc-600 font-bold">
                        10 SMS
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters & Search */}
            <div className="px-5 py-2 mt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-y border-zinc-100 bg-zinc-50/40">
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-zinc-200 shadow-sm">
                {["All", "Confirmed", "Pending", "Delivered"].map((tab, i) => (
                  <button
                    key={tab}
                    className={cn(
                      "px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all",
                      i === 0
                        ? "bg-zinc-900 text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50",
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search name or role..."
                    className="w-full h-8 pl-8 pr-3 bg-white border border-zinc-200 rounded-lg text-[11px] font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900/5 transition-all"
                  />
                </div>
                <button className="h-8 px-3 rounded-lg border border-zinc-200 bg-white text-[10px] text-zinc-600 font-bold uppercase tracking-widest hover:bg-zinc-50 transition-all flex items-center gap-1.5 whitespace-nowrap shadow-sm">
                  <Bell className="h-3 w-3" /> Resend
                </button>
              </div>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-white">
                    <th className="px-5 py-2.5 text-left text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em] w-8">
                      #
                    </th>
                    <th className="px-3 py-2.5 text-left text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em]">
                      Recipient
                    </th>
                    <th className="px-3 py-2.5 text-center text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em]">
                      Channel
                    </th>
                    <th className="px-3 py-2.5 text-center text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em]">
                      Status
                    </th>
                    <th className="px-3 py-2.5 text-center text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em]">
                      Time
                    </th>
                    <th className="px-5 py-2.5 text-right text-[9px] font-extrabold text-zinc-400 uppercase tracking-[0.2em]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50 bg-white">
                  {[
                    {
                      name: "David Chen",
                      role: "Director",
                      via: "App",
                      status: "Confirmed",
                      time: "05:42 AM",
                      img: "1500648767791",
                    },
                    {
                      name: "Sarah Miller",
                      role: "1ST AD",
                      via: "Email",
                      status: "Confirmed",
                      time: "05:58 AM",
                      img: "1494790108377",
                    },
                    {
                      name: "Tom Rogers",
                      role: "Gaffer",
                      via: "SMS",
                      status: "Delivered",
                      time: "06:15 AM",
                      img: "1472099645785",
                    },
                    {
                      name: "Maya Patel",
                      role: "Costume Designer",
                      via: "Email",
                      status: "Pending",
                      time: "06:20 AM",
                      img: "1438706588531",
                    },
                    {
                      name: "Kevin Marsh",
                      role: "Key Grip",
                      via: "App",
                      status: "Confirmed",
                      time: "06:45 AM",
                      img: "1507003211169",
                    },
                    {
                      name: "Elena Rossi",
                      role: "Script Supervisor",
                      via: "Email",
                      status: "Pending",
                      time: "07:05 AM",
                      img: "1534523930641",
                    },
                  ].map((row, i) => (
                    <tr
                      key={row.name}
                      className={cn(
                        "group transition-colors relative",
                        row.status === "Confirmed"
                          ? "hover:bg-emerald-50/20"
                          : row.status === "Pending"
                            ? "hover:bg-orange-50/10"
                            : "hover:bg-zinc-50/40",
                      )}
                    >
                      <td className="px-5 py-2.5">
                        <span className="text-[10px] text-zinc-300 font-bold">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full overflow-hidden border border-zinc-100 shrink-0 relative">
                            <ImageWithFallback
                              src={`https://images.unsplash.com/photo-${row.img}?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80`}
                              alt={row.name}
                              className="h-full w-full object-cover"
                            />
                            {row.status === "Confirmed" && (
                              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                            )}
                          </div>
                          <div>
                            <p className="text-[12px] text-zinc-900 font-bold leading-none mb-0.5">
                              {row.name}
                            </p>
                            <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                              {row.role}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <div
                          className={cn(
                            "inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-bold",
                            row.via === "App"
                              ? "bg-blue-50 border-blue-100 text-blue-600"
                              : row.via === "Email"
                                ? "bg-violet-50 border-violet-100 text-violet-600"
                                : "bg-green-50 border-green-100 text-green-600",
                          )}
                        >
                          {row.via}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[8px] font-black uppercase tracking-wider h-5 px-2 border-0 rounded",
                            row.status === "Confirmed"
                              ? "bg-emerald-50 text-emerald-600"
                              : row.status === "Delivered"
                                ? "bg-zinc-100 text-zinc-500"
                                : "bg-orange-50 text-orange-600",
                          )}
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className="text-[10px] text-zinc-500 font-medium tabular-nums">
                          {row.time}
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        <button className="inline-flex items-center px-2 py-1 rounded bg-zinc-50 border border-zinc-200 text-[9px] text-zinc-600 font-extrabold uppercase tracking-widest hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all">
                          Audit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-2 border-t border-zinc-100 bg-zinc-50/20 flex items-center justify-between">
              <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-[0.1em]">
                Displaying 6 of 40 active members
              </span>
              <button className="text-[9px] text-zinc-500 hover:text-zinc-900 font-black uppercase tracking-[0.15em] transition-all flex items-center gap-1.5">
                View full team audit log <Layers className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
    </div>
  );
}
