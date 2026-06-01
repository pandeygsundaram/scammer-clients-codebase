"use client";

import React, { useState, useCallback, useMemo } from "react";
import {
  Search,
  Download,
  ChevronDown,
  ChevronUp,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  FileText,
  Camera,
  Car,
  Shirt,
  Clapperboard,
  Package,
  Building2,
  CheckCircle2,
  AlertCircle,
  Activity,
  RefreshCw,
  Copy,
  MessageCircle,
  X,
  PlayCircle,
  Star,
  CreditCard,
  Banknote,
  Key,
  Lock,
  Eye,
  EyeOff,
  RotateCcw,
  IndianRupee,
  TrendingUp,
  Sun,
  CloudSun,
  Moon,
  Sunrise,
  ArrowUpRight,
  XCircle,
  ExternalLink,
  CircleDot,
  ShoppingBag,
  Layers,
  Zap,
  Megaphone,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useOrders,
  ProductionOrder,
  SubBooking,
  SubBookingStatus,
  OrderStatus,
  PaymentMode as PayMode,
  PaymentMode,
} from "@/store/useOrders";
import {
  BookingStatus,
  PaymentStatus,
} from "@/features/rental/studio/types/addStudio";
import { ItemType, ProducerBooking } from "../types";
import {
  INITIAL_BOOKINGS,
  ORDER_STATUS_CFG,
  PAY_STATUS_PILL,
  PAYMENT_CFG,
  STATUS_CFG,
  SUB_STATUS_CFG,
} from "../config";
import { useProducerOrder } from "../api/queries";

const PAYMODE_CFG: Record<
  string,
  { badge: string; text: string; icon: React.ReactNode }
> = {
  Online: {
    badge: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
    icon: <CreditCard className="h-3 w-3" />,
  },
  Cash: {
    badge: "bg-orange-50 border-orange-200",
    text: "text-orange-700",
    icon: <Banknote className="h-3 w-3" />,
  },
};

const ITEM_TYPE_CFG: Record<
  string,
  { icon: React.ReactNode; bg: string; text: string; border: string }
> = {
  Equipment: {
    icon: <Camera className="h-3.5 w-3.5" />,
    bg: "bg-blue-50",
    text: "text-blue-600",
    border: "border-blue-200",
  },
  Location: {
    icon: <MapPin className="h-3.5 w-3.5" />,
    bg: "bg-green-50",
    text: "text-green-600",
    border: "border-green-200",
  },
  Vehicle: {
    icon: <Car className="h-3.5 w-3.5" />,
    bg: "bg-orange-50",
    text: "text-orange-600",
    border: "border-orange-200",
  },
  Costume: {
    icon: <Shirt className="h-3.5 w-3.5" />,
    bg: "bg-purple-50",
    text: "text-purple-600",
    border: "border-purple-200",
  },
  Props: {
    icon: <Package className="h-3.5 w-3.5" />,
    bg: "bg-amber-50",
    text: "text-amber-600",
    border: "border-amber-200",
  },
  Studio: {
    icon: <Clapperboard className="h-3.5 w-3.5" />,
    bg: "bg-pink-50",
    text: "text-pink-600",
    border: "border-pink-200",
  },
  Stabilizer: {
    icon: <Layers className="h-3.5 w-3.5" />,
    bg: "bg-teal-50",
    text: "text-teal-600",
    border: "border-teal-200",
  },
};

const SHIFT_ICONS: Record<string, React.ReactNode> = {
  Morning: <Sunrise className="h-3.5 w-3.5 text-amber-500" />,
  Afternoon: <CloudSun className="h-3.5 w-3.5 text-orange-500" />,
  Night: <Moon className="h-3.5 w-3.5 text-indigo-500" />,
  "Full Day": <Sun className="h-3.5 w-3.5 text-yellow-500" />,
};

function formatINR(n: number) {
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1).replace(".0", "") + "L";
  return "₹" + n.toLocaleString("en-IN");
}

/* ─── Rating Stars ───────────────────────────────────────────────────────────── */
function RatingStars({
  rating,
  onRate,
}: {
  rating: number;
  onRate: (r: number) => void;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            onRate(i);
          }}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={cn(
              "h-4 w-4 transition-colors",
              (hover || rating) >= i
                ? "text-amber-400 fill-amber-400"
                : "text-gray-300",
            )}
          />
        </button>
      ))}
    </div>
  );
}

/* ─── Cancel Modal ───────────────────────────────────────────────────────────── */
function CancelModal({
  booking,
  onConfirm,
  onClose,
}: {
  booking: ProducerBooking;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-[440px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center">
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <h3
                className="text-[15px] text-[#1a1a2e]"
                style={{ fontWeight: 600 }}
              >
                Cancel Booking
              </h3>
              <p className="text-[12px] text-[#8888aa]">
                {booking.id} · {booking.item}
              </p>
            </div>
          </div>
          <p className="text-[13px] text-[#555] mb-4">
            Are you sure you want to cancel this booking?
          </p>
          <div className="mb-4">
            <label
              className="text-[11px] text-[#8888aa] uppercase tracking-wider mb-1.5 block"
              style={{ fontWeight: 600 }}
            >
              Reason (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason..."
              className="w-full h-20 border border-[#e0e0ec] rounded-xl px-3 py-2.5 text-[13px] outline-none resize-none focus:border-[#8888bb] transition-colors"
            />
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 mb-4">
            <p
              className="text-[11px] text-amber-700"
              style={{ fontWeight: 500 }}
            >
              <AlertCircle className="h-3 w-3 inline mr-1 -mt-0.5" />
              {booking.payment === "Paid"
                ? "Refund will be processed within 3-5 business days."
                : "No payment made. Booking will be cancelled immediately."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-6 py-4 bg-[#fafafc] border-t border-[#f0f0f8]">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-9 text-[12px] rounded-xl"
            onClick={onClose}
          >
            Keep Booking
          </Button>
          <Button
            size="sm"
            className="flex-1 h-9 text-[12px] rounded-xl bg-red-500 hover:bg-red-600 text-white"
            onClick={onConfirm}
          >
            Yes, Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ─── Agency Sub-Card (inside Order expanded view) ───────────────────────────── */
function AgencySubCard({
  sub,
  paymentMode,
  onUpdateSub,
}: {
  sub: SubBooking;
  paymentMode: PaymentMode;
  onUpdateSub: (subId: string, changes: Partial<SubBooking>) => void;
}) {
  const [showIndividualCode, setShowIndividualCode] = useState(false);
  const [showHandoverOTP, setShowHandoverOTP] = useState(false);
  const [showCloseOTP, setShowCloseOTP] = useState(false);
  const sCfg = SUB_STATUS_CFG[sub.status];

  const handleStartSession = () => {
    onUpdateSub(sub.subId, { status: "In Progress", handoverVerified: true });
    toast.success(`Session started with ${sub.agencyName}`);
  };

  const handleComplete = () => {
    onUpdateSub(sub.subId, {
      status: "Completed",
      closeVerified: true,
      paymentStatus: "Fully Paid",
    });
    toast.success(`${sub.agencyName} — booking closed successfully!`);
  };

  return (
    <div className="rounded-xl border border-[#e8e8f0] bg-white overflow-hidden">
      {/* Agency Header */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-[#fafafc] border-b border-[#f0f0f8]">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 bg-gradient-to-br from-[#1a1a2e] to-[#2a2a44] rounded-lg flex items-center justify-center text-white text-[13px]"
            style={{ fontWeight: 700 }}
          >
            {sub.agencyName.substring(0, 1)}
          </div>
          <div>
            <p
              className="text-[13px] text-[#1a1a2e]"
              style={{ fontWeight: 600 }}
            >
              {sub.agencyName}
            </p>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-[10px] text-[#9b9bac] flex items-center gap-1">
                <Phone className="h-2.5 w-2.5" />
                {sub.agencyPhone}
              </span>
              <a
                href={`mailto:${sub.agencyEmail}`}
                className="text-[10px] text-[#6688cc] hover:underline flex items-center gap-1"
              >
                <Mail className="h-2.5 w-2.5" />
                {sub.agencyEmail}
              </a>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] border",
              sCfg.badge,
              sCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", sCfg.dot)} />
            {sCfg.label}
          </span>
          <span
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border",
              PAY_STATUS_PILL[sub.paymentStatus] ||
                "bg-zinc-50 border-zinc-200 text-zinc-600",
            )}
            style={{ fontWeight: 500 }}
          >
            {sub.paymentStatus}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] border",
              PAYMODE_CFG[paymentMode]?.badge,
              PAYMODE_CFG[paymentMode]?.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {paymentMode === "Online" ? (
              <CreditCard className="h-3 w-3" />
            ) : (
              <Banknote className="h-3 w-3" />
            )}
            {paymentMode}
          </span>
        </div>
      </div>

      {/* Items Table */}
      <div className="px-4 pt-3 pb-2">
        <table className="w-full">
          <thead>
            <tr>
              {[
                { label: "Item", align: "left" },
                { label: "Type", align: "left" },
                { label: "Date Range", align: "left" },
                { label: "Days", align: "right" },
                { label: "Rate/Day", align: "right" },
                { label: "Amount", align: "right" },
              ].map((h) => (
                <th
                  key={h.label}
                  className={cn(
                    "pb-2 text-[9px] text-[#9b9bac] uppercase tracking-wider",
                    h.align === "right" ? "text-right" : "text-left",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sub.items.map((item) => {
              const itCfg =
                ITEM_TYPE_CFG[item.type] || ITEM_TYPE_CFG["Equipment"];
              return (
                <tr key={item.id} className="border-t border-[#f5f5fa]">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "h-6 w-6 rounded-md flex items-center justify-center shrink-0",
                          itCfg.bg,
                          itCfg.text,
                        )}
                      >
                        {itCfg.icon}
                      </div>
                      <p
                        className="text-[12px] text-[#1a1a2e]"
                        style={{ fontWeight: 500 }}
                      >
                        {item.name}
                      </p>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded border",
                        itCfg.bg,
                        itCfg.text,
                        itCfg.border,
                      )}
                      style={{ fontWeight: 500 }}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <p className="text-[11px] text-[#555]">{item.dateFrom}</p>
                    {item.dateFrom !== item.dateTo && (
                      <p className="text-[10px] text-[#9b9bac]">
                        → {item.dateTo}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-right">
                    <p
                      className="text-[11px] text-[#1a1a2e]"
                      style={{ fontWeight: 500 }}
                    >
                      {item.days}d
                    </p>
                  </td>
                  <td className="py-2.5 pr-4 text-right">
                    <p className="text-[11px] text-[#555]">
                      ₹{item.dailyRate.toLocaleString("en-IN")}
                    </p>
                  </td>
                  <td className="py-2.5 text-right">
                    <p
                      className="text-[13px] text-[#1a1a2e]"
                      style={{ fontWeight: 700 }}
                    >
                      ₹{item.amount.toLocaleString("en-IN")}
                    </p>
                    {item.discountPercent > 0 && (
                      <p className="text-[9px] text-green-600">
                        −{item.discountPercent}% off
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-[#ebebf5]">
              <td colSpan={5} className="pt-2 pb-3 text-right pr-4">
                <span
                  className="text-[10px] text-[#9b9bac]"
                  style={{ fontWeight: 600 }}
                >
                  Sub-total + GST (18%)
                </span>
              </td>
              <td className="pt-2 pb-3 text-right">
                <p
                  className="text-[14px] text-[#1a1a2e]"
                  style={{ fontWeight: 700 }}
                >
                  ₹{sub.agencyTotal.toLocaleString("en-IN")}
                </p>
                <p className="text-[9px] text-[#9b9bac]">
                  incl. ₹{sub.agencyGST.toLocaleString("en-IN")} GST
                </p>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── Cash: "Covered by Shoot Day Code" compact section ── */}
      {paymentMode === "Cash" && (
        <div className="mx-4 mb-3">
          <div
            className={cn(
              "rounded-xl border px-4 py-3",
              sub.closeVerified
                ? "bg-[#f0fff6] border-[#b8e6c8]"
                : sub.handoverVerified
                  ? "bg-[#fffbf5] border-[#ffd090]"
                  : "bg-[#fafafa] border-[#e8e8f0]",
            )}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <div className="h-5 w-5 bg-[#cc6600]/10 rounded flex items-center justify-center shrink-0">
                <Megaphone className="h-3 w-3 text-[#cc6600]" />
              </div>
              <p
                className="text-[11px] text-[#cc6600]"
                style={{ fontWeight: 600 }}
              >
                Cash — Covered by Shoot Day Broadcast Code
              </p>
              <span className="ml-auto text-[9px] text-[#bbb]">
                Managed from the command panel ↑
              </span>
            </div>
            {/* Compact status row */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 flex items-center justify-between",
                  sub.handoverVerified
                    ? "bg-[#f0fff6] border-[#b8e6c8]"
                    : "bg-white border-[#e8e8f0]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Key
                    className={cn(
                      "h-3 w-3",
                      sub.handoverVerified ? "text-emerald-500" : "text-[#ccc]",
                    )}
                  />
                  <span
                    className="text-[11px] text-[#333]"
                    style={{ fontWeight: 600 }}
                  >
                    Handover
                  </span>
                </div>
                {sub.handoverVerified ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-emerald-600"
                    style={{ fontWeight: 500 }}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </span>
                ) : (
                  <span className="text-[9px] text-[#aaa]">Awaiting code</span>
                )}
              </div>
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 flex items-center justify-between",
                  sub.closeVerified
                    ? "bg-[#f0fff6] border-[#b8e6c8]"
                    : sub.status === "In Progress"
                      ? "bg-amber-50 border-amber-200"
                      : "bg-white border-[#e8e8f0]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Lock
                    className={cn(
                      "h-3 w-3",
                      sub.closeVerified
                        ? "text-emerald-500"
                        : sub.status === "In Progress"
                          ? "text-amber-500"
                          : "text-[#ccc]",
                    )}
                  />
                  <span
                    className="text-[11px] text-[#333]"
                    style={{ fontWeight: 600 }}
                  >
                    Return
                  </span>
                </div>
                {sub.closeVerified ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-emerald-600"
                    style={{ fontWeight: 500 }}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </span>
                ) : sub.status === "In Progress" ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-amber-600"
                    style={{ fontWeight: 500 }}
                  >
                    <AlertCircle className="h-3 w-3" />
                    Active
                  </span>
                ) : (
                  <span className="text-[9px] text-[#aaa]">Locked</span>
                )}
              </div>
            </div>
            {/* Fallback override */}
            {sub.status !== "Completed" && sub.handoverOTP !== "---" && (
              <button
                onClick={() => setShowIndividualCode((p) => !p)}
                className="text-[10px] text-[#7788bb] hover:text-[#3355ff] flex items-center gap-1 transition-colors"
              >
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    showIndividualCode && "rotate-180",
                  )}
                />
                {showIndividualCode ? "Hide" : "Show"} individual agency code
                (manual override)
              </button>
            )}
            {showIndividualCode && (
              <div className="mt-3 pt-3 border-t border-[#f0e8d8] grid grid-cols-2 gap-3">
                <div className="bg-white border border-[#ffd580] rounded-lg p-2.5">
                  <p
                    className="text-[9px] text-[#cc8800] uppercase tracking-wider mb-1.5"
                    style={{ fontWeight: 600 }}
                  >
                    Handover Code
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-[14px] tracking-[0.15em]"
                      style={{
                        fontWeight: 700,
                        color: sub.handoverVerified ? "#00aa55" : "#cc8800",
                      }}
                    >
                      {showHandoverOTP ? sub.handoverOTP : "● ● ● ● ● ●"}
                    </span>
                    <button
                      onClick={() => setShowHandoverOTP((p) => !p)}
                      className="text-[#aaa] hover:text-[#555]"
                    >
                      {showHandoverOTP ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                  {!sub.handoverVerified && (
                    <button
                      onClick={handleStartSession}
                      className="mt-1.5 text-[10px] text-[#6666aa] hover:text-[#3333ff] flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Confirm manually
                    </button>
                  )}
                </div>
                <div
                  className={cn(
                    "rounded-lg p-2.5 border",
                    sub.status === "In Progress"
                      ? "bg-white border-[#ffd580]"
                      : "bg-[#f8f8fc] border-[#e8e8f0]",
                  )}
                >
                  <p
                    className="text-[9px] text-[#cc8800] uppercase tracking-wider mb-1.5"
                    style={{ fontWeight: 600 }}
                  >
                    Close Code
                  </p>
                  {sub.status === "In Progress" ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono text-[14px] tracking-[0.15em] text-[#cc8800]"
                          style={{ fontWeight: 700 }}
                        >
                          {showCloseOTP ? sub.closeOTP : "● ● ● ● ● ●"}
                        </span>
                        <button
                          onClick={() => setShowCloseOTP((p) => !p)}
                          className="text-[#aaa] hover:text-[#555]"
                        >
                          {showCloseOTP ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                      <button
                        onClick={handleComplete}
                        className="mt-1.5 text-[10px] text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Close manually
                      </button>
                    </>
                  ) : (
                    <p className="text-[10px] text-[#aaa]">
                      Active after handover
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Online: Minimal session status with pointer to Command Center ── */}
      {paymentMode === "Online" && (
        <div className="mx-4 mb-3">
          {sub.status === "Confirmed" && (
            <div className="bg-[#f5f7ff] border border-[#d8deff] rounded-xl px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-3.5 w-3.5 text-[#5566ee]" />
                <div>
                  <p
                    className="text-[11px] text-[#3344cc]"
                    style={{ fontWeight: 600 }}
                  >
                    Online — Advance Secured
                  </p>
                  <p className="text-[9px] text-[#8899cc]">
                    Use "Start All" in the Shoot Day Command Center above, or
                    start individually →
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                className="h-7 text-[10px] rounded-lg bg-[#1a1a2e] hover:bg-[#2a2a3e] text-white gap-1 shrink-0 ml-3"
                onClick={handleStartSession}
              >
                <PlayCircle className="h-3 w-3" /> Start
              </Button>
            </div>
          )}
          {sub.status === "In Progress" && (
            <div className="bg-[#f0fff6] border border-[#a8e6c0] rounded-xl px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-emerald-600" />
                <div>
                  <p
                    className="text-[11px] text-emerald-700"
                    style={{ fontWeight: 600 }}
                  >
                    Session In Progress
                  </p>
                  <p className="text-[9px] text-emerald-600">
                    Use "Close All" in the Shoot Day panel, or close
                    individually →
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                className="h-7 text-[10px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shrink-0 ml-3"
                onClick={handleComplete}
              >
                <CheckCircle2 className="h-3 w-3" /> Close
              </Button>
            </div>
          )}
          {sub.status === "Completed" && (
            <div className="bg-[#f0fff6] border border-[#a8e6c0] rounded-xl px-4 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <p
                className="text-[11px] text-emerald-700"
                style={{ fontWeight: 500 }}
              >
                Session completed — items returned & verified.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Action Row */}
      <div className="px-4 pb-4 flex items-center gap-2 flex-wrap">
        <button
          onClick={() => toast.info(`Calling ${sub.agencyName}…`)}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
          style={{ fontWeight: 500 }}
        >
          <Phone className="h-3 w-3" /> Call
        </button>
        <button
          onClick={() => toast.info(`Opening chat with ${sub.agencyName}…`)}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
          style={{ fontWeight: 500 }}
        >
          <MessageCircle className="h-3 w-3" /> Message
        </button>
        {sub.status !== "Completed" && sub.status !== "Rejected" && (
          <button
            onClick={() => toast.info("Reschedule request sent to agency")}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
            style={{ fontWeight: 500 }}
          >
            <RotateCcw className="h-3 w-3" /> Reschedule
          </button>
        )}
        {sub.notes && (
          <span className="text-[10px] text-[#aaa] ml-1 italic truncate max-w-[200px]">
            {sub.notes}
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Shoot Day Command Center ───────────────────────────────────────────────── */
function ShootDayCommandCenter({
  orders,
  onBulkStart,
  onBulkClose,
}: {
  orders: ProductionOrder[];
  onBulkStart: (orderId: string) => void;
  onBulkClose: (orderId: string) => void;
}) {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [showHandoverCode, setShowHandoverCode] = useState<
    Record<string, boolean>
  >({});
  const [showCloseCode, setShowCloseCode] = useState<Record<string, boolean>>(
    {},
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeOrders = orders.filter(
    (o) =>
      ["Confirmed", "In Progress", "Partial"].includes(o.overallStatus) &&
      !dismissed.includes(o.orderId),
  );
  if (activeOrders.length === 0) return null;

  const totalItems = activeOrders.reduce((s, o) => s + o.totalItems, 0);
  const totalAgencies = activeOrders.reduce((s, o) => s + o.totalAgencies, 0);

  const copyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedKey(key);
    toast.success("Code copied — paste in your WhatsApp shoot group!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const shareWhatsApp = (
    order: ProductionOrder,
    code: string,
    type: string,
  ) => {
    const msg = `🎬 *${order.project}* — ${type} Code\n\nOrder: ${order.orderId}\nCode: *${code}*\n\nAll agencies in this order use the same code.\n— FilmCraft`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="border-b border-[#e8eaf5] bg-[#f7f8fc] overflow-hidden">
      {/* ── Panel Header ── */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#ebebf5]">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center">
            <Zap className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <p
              className="text-[14px] text-[#1a1a2e]"
              style={{ fontWeight: 700 }}
            >
              Shoot Day Command Center
            </p>
            <p className="text-[11px] text-[#8888aa] mt-0.5">
              {activeOrders.length} active order
              {activeOrders.length > 1 ? "s" : ""} &nbsp;·&nbsp; {totalItems}{" "}
              items &nbsp;·&nbsp; {totalAgencies} agencies — manage everything
              from here
            </p>
          </div>
        </div>
        {/* Workflow steps */}
        <div className="hidden lg:flex items-center gap-2 text-[10px]">
          {[
            {
              n: "1",
              label: "Morning briefing",
              color: "text-amber-700 bg-amber-50 border-amber-200",
            },
            {
              n: "2",
              label: "Share code / Start All",
              color: "text-blue-700 bg-blue-50 border-blue-200",
            },
            {
              n: "3",
              label: "Wrap: Close All",
              color: "text-emerald-700 bg-emerald-50 border-emerald-200",
            },
          ].map((s, i) => (
            <React.Fragment key={s.n}>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border",
                  s.color,
                )}
                style={{ fontWeight: 500 }}
              >
                <span className="text-[9px]" style={{ fontWeight: 700 }}>
                  {s.n}
                </span>
                {s.label}
              </span>
              {i < 2 && <span className="text-[#d0d0e0] mx-0.5">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Order Cards ── */}
      <div className="px-4 py-4 space-y-3">
        {activeOrders.map((order) => {
          const confirmedSubs = order.subBookings.filter(
            (s) => s.status === "Confirmed" || s.status === "Pending",
          );
          const inProgressSubs = order.subBookings.filter(
            (s) => s.status === "In Progress",
          );
          const completedSubs = order.subBookings.filter(
            (s) => s.status === "Completed",
          );
          const isCash = order.paymentMode === "Cash";

          // Broadcast code = first unverified sub's OTP (the one producer hasn't shared yet)
          const hSub =
            order.subBookings.find(
              (s) => !s.handoverVerified && s.handoverOTP !== "---",
            ) || order.subBookings.find((s) => s.handoverOTP !== "---");
          const cSub =
            order.subBookings.find(
              (s) => s.status === "In Progress" && s.closeOTP !== "---",
            ) || order.subBookings.find((s) => s.closeOTP !== "---");
          const hCode = hSub?.handoverOTP || "------";
          const cCode = cSub?.closeOTP || "------";
          const showH = showHandoverCode[order.orderId];
          const showC = showCloseCode[order.orderId];
          const copiedH = copiedKey === `${order.orderId}-h`;
          const copiedC = copiedKey === `${order.orderId}-c`;

          return (
            <div
              key={order.orderId}
              className="bg-white border border-[#e8eaf0] rounded-xl overflow-hidden shadow-sm"
            >
              {/* Order mini-header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#fafafc] border-b border-[#f0f0f8]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className="text-[10px] text-[#007FFF] font-mono"
                    style={{ fontWeight: 600 }}
                  >
                    {order.orderId}
                  </span>
                  <span className="text-[#d8d8e8]">·</span>
                  <span
                    className="text-[12px] text-[#1a1a2e] truncate max-w-[240px]"
                    style={{ fontWeight: 600 }}
                  >
                    {order.project}
                  </span>
                  <span
                    className={cn(
                      "text-[9px] px-1.5 py-0.5 rounded border",
                      PAYMODE_CFG[order.paymentMode]?.badge,
                      PAYMODE_CFG[order.paymentMode]?.text,
                    )}
                    style={{ fontWeight: 500 }}
                  >
                    {isCash ? (
                      <Banknote className="h-2.5 w-2.5 inline mr-0.5" />
                    ) : (
                      <CreditCard className="h-2.5 w-2.5 inline mr-0.5" />
                    )}
                    {order.paymentMode}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {confirmedSubs.length > 0 && (
                    <span className="text-[10px] text-blue-600">
                      <span style={{ fontWeight: 700 }}>
                        {confirmedSubs.length}
                      </span>{" "}
                      confirmed
                    </span>
                  )}
                  {inProgressSubs.length > 0 && (
                    <span className="text-[10px] text-violet-600">
                      <span style={{ fontWeight: 700 }}>
                        {inProgressSubs.length}
                      </span>{" "}
                      active
                    </span>
                  )}
                  {completedSubs.length > 0 && (
                    <span className="text-[10px] text-emerald-600">
                      <span style={{ fontWeight: 700 }}>
                        {completedSubs.length}
                      </span>{" "}
                      done
                    </span>
                  )}
                  <button
                    onClick={() => setDismissed((p) => [...p, order.orderId])}
                    className="text-[#ccc] hover:text-[#999] ml-1 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 grid grid-cols-2 gap-3">
                {/* LEFT: Broadcast Code (Cash) or Secured notice (Online) */}
                {isCash ? (
                  <div className="bg-[#fff8ee] border border-[#ffd580] rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Megaphone className="h-3.5 w-3.5 text-amber-600" />
                      <p
                        className="text-[12px] text-amber-800"
                        style={{ fontWeight: 700 }}
                      >
                        Broadcast Code
                      </p>
                      <span className="text-[9px] text-amber-600 ml-1">
                        — all {order.totalAgencies} agencies use this
                      </span>
                    </div>
                    <p className="text-[10px] text-amber-700 mb-3 leading-relaxed">
                      Share this ONE code in your shoot group chat. Every agency
                      confirms using the same code — no separate phone calls.
                    </p>

                    {/* Handover code */}
                    <div className="mb-1">
                      <p
                        className="text-[9px] text-amber-700 uppercase tracking-wider mb-2"
                        style={{ fontWeight: 600 }}
                      >
                        🔑 Morning Handover Code
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="font-mono text-[22px] tracking-[0.22em] text-amber-800"
                          style={{ fontWeight: 700 }}
                        >
                          {showH ? hCode : "● ● ● ● ● ●"}
                        </span>
                        <button
                          onClick={() =>
                            setShowHandoverCode((p) => ({
                              ...p,
                              [order.orderId]: !p[order.orderId],
                            }))
                          }
                          className="text-amber-500 hover:text-amber-700 transition-colors"
                        >
                          {showH ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => copyCode(hCode, `${order.orderId}-h`)}
                          className={cn(
                            "h-6 px-2.5 rounded-md text-[9px] border transition-all",
                            copiedH
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                              : "bg-white border-[#e8d8a0] text-amber-700 hover:border-amber-400 hover:bg-amber-50",
                          )}
                          style={{ fontWeight: 600 }}
                        >
                          {copiedH ? (
                            "✓ Copied!"
                          ) : (
                            <>
                              <Copy className="h-3 w-3 inline mr-1" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={() =>
                            shareWhatsApp(order, hCode, "Morning Handover")
                          }
                          className="h-6 px-2.5 rounded-md text-[9px] bg-[#e8faf0] border border-[#a8ddc0] text-[#128c4a] hover:bg-[#d4f5e4] transition-all flex items-center gap-1"
                          style={{ fontWeight: 600 }}
                        >
                          <Smartphone className="h-3 w-3" /> WhatsApp
                        </button>
                      </div>
                    </div>

                    {/* Close code — only when sessions are active */}
                    {inProgressSubs.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-amber-200">
                        <p
                          className="text-[9px] text-amber-700 uppercase tracking-wider mb-2"
                          style={{ fontWeight: 600 }}
                        >
                          🔒 Evening Return / Close Code
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className="font-mono text-[22px] tracking-[0.22em] text-amber-800"
                            style={{ fontWeight: 700 }}
                          >
                            {showC ? cCode : "● ● ● ● ● ●"}
                          </span>
                          <button
                            onClick={() =>
                              setShowCloseCode((p) => ({
                                ...p,
                                [order.orderId]: !p[order.orderId],
                              }))
                            }
                            className="text-amber-500 hover:text-amber-700 transition-colors"
                          >
                            {showC ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() =>
                              copyCode(cCode, `${order.orderId}-c`)
                            }
                            className={cn(
                              "h-6 px-2.5 rounded-md text-[9px] border transition-all",
                              copiedC
                                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                                : "bg-white border-[#e8d8a0] text-amber-700 hover:border-amber-400 hover:bg-amber-50",
                            )}
                            style={{ fontWeight: 600 }}
                          >
                            {copiedC ? (
                              "✓ Copied!"
                            ) : (
                              <>
                                <Copy className="h-3 w-3 inline mr-1" />
                                Copy
                              </>
                            )}
                          </button>
                          <button
                            onClick={() =>
                              shareWhatsApp(order, cCode, "Evening Return")
                            }
                            className="h-6 px-2.5 rounded-md text-[9px] bg-[#e8faf0] border border-[#a8ddc0] text-[#128c4a] hover:bg-[#d4f5e4] transition-all flex items-center gap-1"
                            style={{ fontWeight: 600 }}
                          >
                            <Smartphone className="h-3 w-3" /> WhatsApp
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#f0f4ff] border border-[#d0d8ff] rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <CreditCard className="h-3.5 w-3.5 text-[#3355cc]" />
                      <p
                        className="text-[12px] text-[#2233aa]"
                        style={{ fontWeight: 700 }}
                      >
                        Online — No Code Needed
                      </p>
                    </div>
                    <p className="text-[10px] text-[#5566aa] leading-relaxed mb-3">
                      Advance secured. No OTP or code sharing required. Use the
                      bulk controls to start and close all sessions
                      simultaneously.
                    </p>
                    <div className="flex items-center gap-2 bg-white border border-[#c8d4f8] rounded-lg px-3 py-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#3355cc] shrink-0" />
                      <span
                        className="text-[10px] text-[#3355cc]"
                        style={{ fontWeight: 500 }}
                      >
                        ₹{order.advancePaid.toLocaleString("en-IN")} advance
                        received across {order.totalAgencies} agencies
                      </span>
                    </div>
                  </div>
                )}

                {/* RIGHT: Bulk Session Controls */}
                <div className="bg-[#fafafa] border border-[#ebebf5] rounded-xl p-3.5 flex flex-col gap-2.5">
                  <p
                    className="text-[11px] text-[#1a1a2e]"
                    style={{ fontWeight: 600 }}
                  >
                    Bulk Session Control
                  </p>
                  <p className="text-[9px] text-[#9b9bac] leading-relaxed">
                    One click manages all {order.totalAgencies} agencies at once
                    — no individual confirmation needed.
                  </p>

                  {/* Start All */}
                  <button
                    disabled={confirmedSubs.length === 0}
                    onClick={() => onBulkStart(order.orderId)}
                    className={cn(
                      "w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[12px] transition-all border",
                      confirmedSubs.length > 0
                        ? "bg-[#1a1a2e] border-[#1a1a2e] text-white hover:bg-[#2a2a40] active:scale-[0.98] shadow-sm"
                        : "bg-[#f5f5fa] border-[#e8e8f5] text-[#bbbbc8] cursor-not-allowed",
                    )}
                    style={{ fontWeight: confirmedSubs.length > 0 ? 600 : 400 }}
                  >
                    <Zap
                      className={cn(
                        "h-4 w-4",
                        confirmedSubs.length > 0
                          ? "text-white"
                          : "text-[#bbbbc8]",
                      )}
                    />
                    <span>
                      {confirmedSubs.length > 0
                        ? `Start All ${confirmedSubs.length} Session${confirmedSubs.length > 1 ? "s" : ""}`
                        : "No sessions to start"}
                    </span>
                    {confirmedSubs.length > 0 && (
                      <span
                        className="ml-auto text-[9px] text-white/70 bg-white/15 px-1.5 py-0.5 rounded"
                        style={{ fontWeight: 500 }}
                      >
                        {order.totalAgencies} agenc
                        {order.totalAgencies > 1 ? "ies" : "y"}
                      </span>
                    )}
                  </button>

                  {/* Close All */}
                  <button
                    disabled={inProgressSubs.length === 0}
                    onClick={() => onBulkClose(order.orderId)}
                    className={cn(
                      "w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[12px] transition-all border",
                      inProgressSubs.length > 0
                        ? "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98] shadow-sm"
                        : "bg-[#f5f5fa] border-[#e8e8f5] text-[#bbbbc8] cursor-not-allowed",
                    )}
                    style={{
                      fontWeight: inProgressSubs.length > 0 ? 600 : 400,
                    }}
                  >
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4",
                        inProgressSubs.length > 0
                          ? "text-white"
                          : "text-[#bbbbc8]",
                      )}
                    />
                    <span>
                      {inProgressSubs.length > 0
                        ? `Close All ${inProgressSubs.length} Session${inProgressSubs.length > 1 ? "s" : ""} — Wrap`
                        : "No active sessions yet"}
                    </span>
                  </button>

                  {completedSubs.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-[#ebebf5]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="text-[10px] text-emerald-600">
                        {completedSubs.length}/{order.subBookings.length}{" "}
                        agencies completed
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom tip bar */}
      <div className="mx-4 mb-4 flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
        <span className="text-[12px] mt-0.5 shrink-0">💡</span>
        <p className="text-[10px] text-amber-800 leading-relaxed">
          <span style={{ fontWeight: 600 }}>Zero phone calls needed.</span> For
          cash orders — copy the broadcast code and send it once in your
          WhatsApp shoot group. All {totalAgencies} agencies use the same code
          to confirm handover and return. For online orders — one click starts
          or closes all sessions at once.
        </p>
      </div>
    </div>
  );
}

/* ─── Order Row ──────────────────────────────────────────────────────────────── */
function OrderRow({
  order,
  onUpdate,
}: {
  order: ProductionOrder;
  onUpdate: (orderId: string, changes: Partial<ProductionOrder>) => void;
}) {
  const { updateSubBooking } = useOrders();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const statusCfg = ORDER_STATUS_CFG[order.overallStatus];
  const payModeCfg = PAYMODE_CFG[order.paymentMode];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(order.orderId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Order ID copied!");
  };

  const handleUpdateSub = (subId: string, changes: Partial<SubBooking>) => {
    updateSubBooking(order.orderId, subId, changes);
  };

  // Derive compact date range label from all items
  const allDates = order.subBookings.flatMap((s) =>
    s.items.flatMap((i) => [i.dateFrom, i.dateTo]),
  );
  const firstDate = allDates[0] || "N/A";
  const lastDate = allDates[allDates.length - 1] || "";
  const dateLabel =
    firstDate === lastDate || !lastDate
      ? firstDate
      : `${firstDate.split(" ").slice(0, 2).join(" ")} – ${lastDate}`;

  const overallPayment = order.subBookings.every(
    (s) => s.paymentStatus === "Fully Paid",
  )
    ? { label: "Fully Paid", cls: "text-emerald-600" }
    : order.paymentMode === "Online"
      ? { label: "Advance Paid", cls: "text-amber-700" }
      : { label: "Cash — Pending", cls: "text-orange-600" };

  return (
    <>
      {/* ── Collapsed Row ── */}
      <tr
        onClick={() => setExpanded((p) => !p)}
        className={cn(
          "border-b border-[#f0f0f4] cursor-pointer transition-all",
          expanded ? "bg-[#f4f4fa]" : "bg-white hover:bg-[#fafafd]",
        )}
      >
        <td className="pl-4 pr-1 py-3.5 w-8">
          <div
            className={cn(
              "h-6 w-6 rounded-md flex items-center justify-center transition-all",
              expanded
                ? "bg-[#1a1a2e] text-white"
                : "text-[#bbb] hover:text-[#666]",
            )}
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </div>
        </td>

        <td className="px-3 py-3.5">
          <p className="text-[12px] text-[#1a1a2e]" style={{ fontWeight: 600 }}>
            {order.orderId}
          </p>
          <span
            className="text-[9px] bg-[#e8ecff] text-[#4455cc] px-1.5 py-0.5 rounded mt-1 inline-block"
            style={{ fontWeight: 500 }}
          >
            {order.orderType}
          </span>
        </td>

        <td className="px-3 py-3.5 max-w-[180px]">
          <p
            className="text-[12px] text-[#1a1a2e] truncate"
            style={{ fontWeight: 500 }}
          >
            {order.project}
          </p>
          <p className="text-[10px] text-[#9b9bac] mt-0.5">{order.orderDate}</p>
        </td>

        <td className="px-3 py-3.5">
          <div className="flex items-center">
            {order.subBookings.slice(0, 4).map((sub, i) => (
              <div
                key={sub.subId}
                title={sub.agencyName}
                className="h-6 w-6 rounded-full bg-gradient-to-br from-[#2a2a44] to-[#4455aa] border-2 border-white flex items-center justify-center text-[8px] text-white"
                style={{
                  fontWeight: 700,
                  marginLeft: i > 0 ? "-6px" : "0",
                  zIndex: 10 - i,
                }}
              >
                {sub.agencyName.substring(0, 1)}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {order.totalAgencies} agenc{order.totalAgencies === 1 ? "y" : "ies"}
          </p>
        </td>

        <td className="px-3 py-3.5">
          <div className="flex items-center gap-1.5">
            {[
              ...new Set(
                order.subBookings.flatMap((s) => s.items.map((i) => i.type)),
              ),
            ]
              .slice(0, 3)
              .map((type) => {
                const cfg = ITEM_TYPE_CFG[type] || ITEM_TYPE_CFG["Equipment"];
                return (
                  <div
                    key={type}
                    title={type}
                    className={cn(
                      "h-5 w-5 rounded-md flex items-center justify-center",
                      cfg.bg,
                      cfg.text,
                    )}
                  >
                    {React.cloneElement(cfg.icon as React.ReactElement, {
                      className: "h-3 w-3",
                    })}
                  </div>
                );
              })}
          </div>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {order.totalItems} item{order.totalItems !== 1 ? "s" : ""}
          </p>
        </td>

        <td className="px-3 py-3.5 max-w-[120px]">
          <p className="text-[10px] text-[#555] leading-relaxed">{dateLabel}</p>
        </td>

        <td className="px-3 py-3.5">
          <p className="text-[13px] text-[#1a1a2e]" style={{ fontWeight: 700 }}>
            {formatINR(order.grandTotal)}
          </p>
          <p className="text-[9px] text-amber-600 mt-0.5">
            Adv: {formatINR(order.advancePaid)}
          </p>
        </td>

        <td className="px-3 py-3.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] border",
              statusCfg.badge,
              statusCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusCfg.dot)} />
            {statusCfg.label}
          </span>
        </td>

        <td className="px-3 py-3.5">
          <span
            className={cn("text-[10px]", overallPayment.cls)}
            style={{ fontWeight: 500 }}
          >
            {overallPayment.label}
          </span>
        </td>

        <td className="px-3 py-3.5 pr-4">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] border",
              payModeCfg?.badge,
              payModeCfg?.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {payModeCfg?.icon}
            {order.paymentMode}
          </span>
        </td>
      </tr>

      {/* ── Expanded Panel ── */}
      {expanded && (
        <tr className="bg-[#f4f4fa]">
          <td colSpan={10} className="px-5 pb-6 pt-3">
            <div className="space-y-4">
              {/* Financial Summary Banner */}
              <div className="bg-white rounded-xl border border-[#e8e8f0] overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-[#f0f0f8]">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#8888aa]" />
                  <span
                    className="text-[10px] text-[#8888aa] uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Order Summary — {order.orderId}
                  </span>
                  <span className="text-[9px] text-[#bbbbc8] ml-auto">
                    Placed {order.orderDate} · {order.totalAgencies} agencies ·{" "}
                    {order.totalItems} items
                  </span>
                </div>
                <div className="grid grid-cols-5 divide-x divide-[#f0f0f8]">
                  {[
                    {
                      label: "Subtotal",
                      val: `₹${order.cartSubtotal.toLocaleString("en-IN")}`,
                      sub: `${order.totalItems} items`,
                      color: "",
                    },
                    {
                      label: "Platform (2%)",
                      val: `₹${order.platformFee.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "",
                    },
                    {
                      label: "GST (18%)",
                      val: `₹${order.gst.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "",
                    },
                    {
                      label: "Grand Total",
                      val: `₹${order.grandTotal.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "text-[#3355ff]",
                      highlight: true,
                    },
                    {
                      label:
                        order.paymentMode === "Online"
                          ? "Advance Paid (30%)"
                          : "Cash Advance Due",
                      val: `₹${order.advancePaid.toLocaleString("en-IN")}`,
                      sub: `Bal due: ₹${order.balanceDue.toLocaleString("en-IN")}`,
                      color: "text-amber-800",
                      amber: true,
                    },
                  ].map((col: any) => (
                    <div
                      key={col.label}
                      className={cn(
                        "px-5 py-4",
                        col.amber
                          ? "bg-amber-50"
                          : col.highlight
                            ? "bg-[#f4f6ff]"
                            : "",
                      )}
                    >
                      <p
                        className="text-[9px] text-[#9b9bac] uppercase tracking-wide mb-1"
                        style={{ fontWeight: 600 }}
                      >
                        {col.label}
                      </p>
                      <p
                        className={cn(
                          "text-[16px]",
                          col.color || "text-[#1a1a2e]",
                        )}
                        style={{ fontWeight: 700 }}
                      >
                        {col.val}
                      </p>
                      {col.sub && (
                        <p className="text-[9px] text-[#9b9bac] mt-0.5">
                          {col.sub}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Tracker */}
              <div className="bg-white rounded-xl border border-[#e8e8f0] px-5 py-4">
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wider mb-3"
                  style={{ fontWeight: 600 }}
                >
                  Agency Confirmation Progress
                </p>
                <div className="flex items-center gap-3">
                  {order.subBookings.map((sub, idx) => {
                    const cfg = SUB_STATUS_CFG[sub.status];
                    return (
                      <React.Fragment key={sub.subId}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              "h-7 w-7 rounded-full flex items-center justify-center text-[9px] border-2",
                              cfg.badge,
                              cfg.text,
                            )}
                            style={{ fontWeight: 700 }}
                          >
                            {idx + 1}
                          </div>
                          <div>
                            <p
                              className="text-[10px] text-[#1a1a2e]"
                              style={{ fontWeight: 600 }}
                            >
                              {sub.agencyName.split(" ")[0]}
                            </p>
                            <span
                              className={cn("text-[9px]", cfg.text)}
                              style={{ fontWeight: 500 }}
                            >
                              {cfg.label}
                            </span>
                          </div>
                        </div>
                        {idx < order.subBookings.length - 1 && (
                          <div className="flex-1 h-px bg-[#e8e8f0] mx-1" />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Agency Cards */}
              <div>
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wider mb-2.5 pl-1"
                  style={{ fontWeight: 600 }}
                >
                  Agency-wise Breakdown — {order.totalAgencies} Agenc
                  {order.totalAgencies === 1 ? "y" : "ies"}
                </p>
                <div className="space-y-3">
                  {order.subBookings.map((sub) => (
                    <AgencySubCard
                      key={sub.subId}
                      sub={sub}
                      paymentMode={order.paymentMode}
                      onUpdateSub={handleUpdateSub}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Order Actions */}
              <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-[#e8e8f0]">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied!" : "Copy Order ID"}
                </Button>

                {order.invoiceGenerated ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                    onClick={() => toast.success("Order invoice downloaded")}
                  >
                    <Download className="h-3.5 w-3.5" /> Download Invoice
                  </Button>
                ) : (
                  order.overallStatus !== "Pending" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[11px] rounded-lg border-emerald-200 gap-1.5 text-emerald-600 hover:text-emerald-700"
                      onClick={() => {
                        onUpdate(order.orderId, { invoiceGenerated: true });
                        toast.success("Invoice generated");
                      }}
                    >
                      <FileText className="h-3.5 w-3.5" /> Request Invoice
                    </Button>
                  )
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={() => toast.info("Exporting order details…")}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Export
                </Button>

                {order.overallStatus !== "Completed" &&
                  order.overallStatus !== "Cancelled" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[11px] rounded-lg border-red-200 gap-1.5 text-red-500 hover:text-red-700 ml-auto"
                      onClick={() => {
                        if (
                          confirm(
                            `Cancel entire order ${order.orderId}? All sub-bookings will be cancelled.`,
                          )
                        ) {
                          onUpdate(order.orderId, {
                            overallStatus: "Cancelled",
                          });
                          toast.success(`Order ${order.orderId} cancelled.`);
                        }
                      }}
                    >
                      <X className="h-3.5 w-3.5" /> Cancel Entire Order
                    </Button>
                  )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ─── Existing Booking Row ───────────────────────────────────────────────────── */
function BookingRow({
  booking,
  onUpdate,
}: {
  booking: ProducerBooking;
  onUpdate: (id: string, changes: Partial<ProducerBooking>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showBookingOTP, setShowBookingOTP] = useState(false);
  const [showCloseOTP, setShowCloseOTP] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [ratingValue, setRatingValue] = useState(booking.rating || 0);

  const sCfg = STATUS_CFG[booking.status];
  const pCfg = PAYMENT_CFG[booking.payment];
  const pmCfg = PAYMODE_CFG[booking.payMode];
  const itCfg = ITEM_TYPE_CFG[booking.itemType] || ITEM_TYPE_CFG["Equipment"];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(booking.id).catch(() => {});
    setCopied(true);
    toast.success("Booking ID copied!");
    setTimeout(() => setCopied(false), 1500);
  };

  const handleCancel = () => {
    onUpdate(booking.id, {
      status: "Cancelled",
      payment: booking.payment === "Paid" ? "Refunded" : "Unpaid",
    });
    setShowCancelModal(false);
    toast.success(`Booking ${booking.id} cancelled`);
  };

  const handleStartSession = (e: React.MouseEvent) => {
    e.stopPropagation();
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    onUpdate(booking.id, {
      status: "In Progress",
      closeOTPPending: true,
      closeOTP: otp,
    });
    toast.success("Session started! Close OTP generated.");
  };

  const handleCompleteSession = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate(booking.id, {
      status: "Completed",
      closeOTPPending: false,
      invoiceGenerated: true,
      payment: "Paid",
    });
    toast.success("Session completed!");
  };

  const handleRate = (rating: number) => {
    setRatingValue(rating);
    onUpdate(booking.id, { rating });
    toast.success(`Rated ${booking.agency} ${rating}/5 stars`);
  };

  const handleRequestInvoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate(booking.id, { invoiceGenerated: true });
    toast.success("Invoice generated");
  };

  return (
    <>
      {showCancelModal && (
        <CancelModal
          booking={booking}
          onConfirm={handleCancel}
          onClose={() => setShowCancelModal(false)}
        />
      )}

      <tr
        onClick={() => setExpanded((p) => !p)}
        className={cn(
          "border-b border-[#f0f0f4] cursor-pointer transition-all",
          expanded ? "bg-[#f7f7fc]" : "bg-white hover:bg-[#fafafd]",
        )}
      >
        <td className="pl-4 pr-1 py-3 w-8">
          <div
            className={cn(
              "h-6 w-6 rounded-md flex items-center justify-center transition-all",
              expanded ? "bg-[#1a1a2e] text-white" : "text-[#bbb]",
            )}
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </div>
        </td>
        <td className="px-3 py-3">
          <p className="text-[12px] text-[#1a1a2e]" style={{ fontWeight: 600 }}>
            {booking.id}
          </p>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {booking.bookingType}
          </p>
        </td>
        <td className="px-3 py-3">
          <p className="text-[12px] text-[#1a1a2e]" style={{ fontWeight: 500 }}>
            {booking.agency}
          </p>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {booking.agencyContact}
          </p>
        </td>
        <td className="px-3 py-3 max-w-[140px]">
          <p className="text-[12px] text-[#444] truncate">{booking.project}</p>
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
                itCfg.bg,
                itCfg.text,
              )}
            >
              {itCfg.icon}
            </div>
            <div className="min-w-0">
              <p
                className="text-[12px] text-[#1a1a2e] truncate max-w-[120px]"
                style={{ fontWeight: 500 }}
              >
                {booking.item}
              </p>
              <p className="text-[10px] text-[#9b9bac] mt-0.5">
                {booking.itemType} · {booking.itemId}
              </p>
            </div>
          </div>
        </td>
        <td className="px-3 py-3">
          <p className="text-[12px] text-[#1a1a2e]">{booking.sessionDate}</p>
          <p className="text-[10px] text-[#9b9bac] mt-1 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {booking.sessionHours}h
          </p>
        </td>
        <td className="px-3 py-3">
          <p className="text-[13px] text-[#1a1a2e]" style={{ fontWeight: 600 }}>
            {formatINR(booking.amount)}
          </p>
        </td>
        <td className="px-3 py-3">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] border",
              sCfg.badge,
              sCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", sCfg.dot)} />
            {sCfg.label}
          </span>
        </td>
        <td className="px-3 py-3">
          <span
            className={cn(
              "inline-flex items-center px-2 py-1 rounded-md text-[10px] border",
              pCfg.badge,
              pCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {booking.payment}
          </span>
        </td>
        <td className="px-3 py-3 pr-4">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] border",
              pmCfg?.badge,
              pmCfg?.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {pmCfg?.icon}
            {booking.payMode}
          </span>
        </td>
      </tr>

      {expanded && (
        <tr className="bg-[#f7f7fc]">
          <td colSpan={10} className="px-5 pb-5 pt-2">
            <div className="bg-white rounded-xl border border-[#e8e8f0] shadow-sm overflow-hidden">
              <div className="grid grid-cols-3 divide-x divide-[#f0f0f8]">
                {/* Agency */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-[#f0f0f8] flex items-center justify-center">
                      <Building2 className="h-3 w-3 text-[#8888aa]" />
                    </div>
                    <span
                      className="text-[10px] text-[#8888aa] uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Agency Details
                    </span>
                  </div>
                  <div>
                    <p
                      className="text-[14px] text-[#1a1a2e]"
                      style={{ fontWeight: 600 }}
                    >
                      {booking.agency}
                    </p>
                    <p className="text-[12px] text-[#666] mt-1">
                      {booking.agencyContact}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <a
                      href={`mailto:${booking.agencyEmail}`}
                      className="flex items-center gap-2.5 text-[12px] text-[#0066cc] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#99aabb] shrink-0" />
                      {booking.agencyEmail}
                    </a>
                    <div className="flex items-center gap-2.5 text-[12px] text-[#444]">
                      <Phone className="h-3.5 w-3.5 text-[#99aabb] shrink-0" />
                      {booking.agencyPhone}
                    </div>
                    <div className="flex items-center gap-2.5 text-[12px] text-[#444]">
                      <Calendar className="h-3.5 w-3.5 text-[#99aabb] shrink-0" />
                      <span className="text-[#888]">Ordered</span>{" "}
                      {booking.orderDate}
                    </div>
                  </div>
                </div>

                {/* Session & Payment */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-[#f0f0f8] flex items-center justify-center">
                      <Calendar className="h-3 w-3 text-[#8888aa]" />
                    </div>
                    <span
                      className="text-[10px] text-[#8888aa] uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Session & Payment
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p
                        className="text-[10px] text-[#9b9bac] mb-1"
                        style={{ fontWeight: 500 }}
                      >
                        Date
                      </p>
                      <p
                        className="text-[12px] text-[#1a1a2e]"
                        style={{ fontWeight: 500 }}
                      >
                        {booking.sessionDate}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-[10px] text-[#9b9bac] mb-1"
                        style={{ fontWeight: 500 }}
                      >
                        Duration
                      </p>
                      <p
                        className="text-[12px] text-[#1a1a2e]"
                        style={{ fontWeight: 500 }}
                      >
                        {booking.sessionTime}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p
                        className="text-[10px] text-[#9b9bac] mb-1"
                        style={{ fontWeight: 500 }}
                      >
                        Amount
                      </p>
                      <p
                        className="text-[14px] text-[#1a1a2e]"
                        style={{ fontWeight: 700 }}
                      >
                        ₹{booking.amount.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-[10px] text-[#9b9bac] mb-1"
                        style={{ fontWeight: 500 }}
                      >
                        Payment
                      </p>
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded text-[10px] border",
                          pCfg.badge,
                          pCfg.text,
                        )}
                        style={{ fontWeight: 500 }}
                      >
                        {booking.payment}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p
                      className="text-[10px] text-[#9b9bac] mb-1"
                      style={{ fontWeight: 500 }}
                    >
                      Invoice
                    </p>
                    {booking.invoiceGenerated ? (
                      <p className="text-[11px] text-emerald-600 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Generated
                      </p>
                    ) : (
                      <p className="text-[11px] text-[#999]">
                        Not yet generated
                      </p>
                    )}
                  </div>
                  <div>
                    <p
                      className="text-[10px] text-[#9b9bac] mb-1"
                      style={{ fontWeight: 500 }}
                    >
                      Project
                    </p>
                    <p className="text-[12px] text-[#444]">{booking.project}</p>
                  </div>
                </div>

                {/* Item & Call Sheet */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-[#f0f0f8] flex items-center justify-center">
                      <Package className="h-3 w-3 text-[#8888aa]" />
                    </div>
                    <span
                      className="text-[10px] text-[#8888aa] uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Item & Schedule
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div
                      className={cn(
                        "h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border",
                        itCfg.bg,
                        itCfg.text,
                        itCfg.border,
                      )}
                    >
                      {itCfg.icon}
                    </div>
                    <div>
                      <p
                        className="text-[13px] text-[#1a1a2e]"
                        style={{ fontWeight: 600 }}
                      >
                        {booking.item}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className={cn(
                            "text-[9px] px-1.5 py-0.5 rounded border",
                            itCfg.bg,
                            itCfg.text,
                            itCfg.border,
                          )}
                          style={{ fontWeight: 500 }}
                        >
                          {booking.itemType}
                        </span>
                        <span className="text-[9px] text-[#9b9bac] font-mono">
                          {booking.itemId}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p
                      className="text-[10px] text-[#9b9bac] mb-1"
                      style={{ fontWeight: 500 }}
                    >
                      Location
                    </p>
                    <div className="flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#99aabb] mt-0.5 shrink-0" />
                      <p className="text-[11px] text-[#444]">
                        {booking.location}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#f7f5ff] border border-[#e4deff] rounded-lg p-3 space-y-2">
                    <div className="flex items-center gap-1.5">
                      {SHIFT_ICONS[booking.callSheet.shift] || (
                        <Sun className="h-3.5 w-3.5 text-yellow-500" />
                      )}
                      <span
                        className="text-[10px] text-[#6644cc]"
                        style={{ fontWeight: 600 }}
                      >
                        Call Sheet — {booking.callSheet.shift}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p
                          className="text-[9px] text-[#9b9bac]"
                          style={{ fontWeight: 500 }}
                        >
                          Report
                        </p>
                        <p
                          className="text-[11px] text-[#1a1a2e]"
                          style={{ fontWeight: 500 }}
                        >
                          {booking.callSheet.reportingTime}
                        </p>
                      </div>
                      <div>
                        <p
                          className="text-[9px] text-[#9b9bac]"
                          style={{ fontWeight: 500 }}
                        >
                          Wrap
                        </p>
                        <p
                          className="text-[11px] text-[#1a1a2e]"
                          style={{ fontWeight: 500 }}
                        >
                          {booking.callSheet.wrapTime}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p
                        className="text-[9px] text-[#9b9bac]"
                        style={{ fontWeight: 500 }}
                      >
                        Report To
                      </p>
                      <p className="text-[10px] text-[#444] truncate">
                        {booking.callSheet.location}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* OTP Section */}
              {booking.payMode === "Cash" && (
                <div className="mx-5 mb-4">
                  <div className="bg-[#fff8f0] border border-[#ffdab0] rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Banknote className="h-4 w-4 text-[#cc6600]" />
                      <p
                        className="text-[12px] text-[#cc6600]"
                        style={{ fontWeight: 600 }}
                      >
                        Cash Offline Payment — OTP Verification
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className={cn(
                          "rounded-xl border p-3",
                          booking.bookingOTPVerified
                            ? "bg-[#f0fff6] border-[#a8e6c0]"
                            : "bg-[#fffbf0] border-[#ffd580]",
                        )}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <Key
                              className={cn(
                                "h-3.5 w-3.5",
                                booking.bookingOTPVerified
                                  ? "text-emerald-500"
                                  : "text-[#cc8800]",
                              )}
                            />
                            <span
                              className={cn(
                                "text-[11px]",
                                booking.bookingOTPVerified
                                  ? "text-emerald-600"
                                  : "text-[#cc8800]",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              Start OTP
                            </span>
                          </div>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full border",
                              booking.bookingOTPVerified
                                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                : "bg-amber-50 border-amber-200 text-amber-600",
                            )}
                            style={{ fontWeight: 500 }}
                          >
                            {booking.bookingOTPVerified ? (
                              <>
                                <CheckCircle2 className="h-2.5 w-2.5" />{" "}
                                Verified
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-2.5 w-2.5" /> Pending
                              </>
                            )}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#666] mb-2">
                          {booking.bookingOTPVerified
                            ? "Agency started session via OTP"
                            : "Share with Agency to start session"}
                        </p>
                        {booking.bookingOTP !== "---" && (
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono text-[15px] tracking-[0.15em]"
                              style={{
                                fontWeight: 700,
                                color: booking.bookingOTPVerified
                                  ? "#00aa55"
                                  : "#cc8800",
                              }}
                            >
                              {showBookingOTP
                                ? booking.bookingOTP
                                : "● ● ● ● ● ●"}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowBookingOTP((p) => !p);
                              }}
                              className="text-[#888] hover:text-[#444]"
                            >
                              {showBookingOTP ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                      <div
                        className={cn(
                          "rounded-xl border p-3",
                          booking.closeOTPPending
                            ? "bg-[#fffbf0] border-[#ffd580]"
                            : "bg-[#f8f8fc] border-[#e8e8f0]",
                        )}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <Lock
                              className={cn(
                                "h-3.5 w-3.5",
                                booking.closeOTPPending
                                  ? "text-[#cc8800]"
                                  : "text-[#999]",
                              )}
                            />
                            <span
                              className={cn(
                                "text-[11px]",
                                booking.closeOTPPending
                                  ? "text-[#cc8800]"
                                  : "text-[#999]",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              Close OTP
                            </span>
                          </div>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full border",
                              booking.closeOTPPending
                                ? "bg-amber-50 border-amber-200 text-amber-600"
                                : "bg-gray-100 border-gray-200 text-gray-500",
                            )}
                            style={{ fontWeight: 500 }}
                          >
                            {booking.closeOTPPending ? (
                              <>
                                <AlertCircle className="h-2.5 w-2.5" /> Active
                              </>
                            ) : (
                              "Inactive"
                            )}
                          </span>
                        </div>
                        {booking.closeOTPPending ? (
                          <>
                            <p className="text-[10px] text-[#666] mb-2">
                              Share with Agency to close session
                            </p>
                            <div className="flex items-center gap-2">
                              <span
                                className="font-mono text-[15px] tracking-[0.15em] text-[#cc8800]"
                                style={{ fontWeight: 700 }}
                              >
                                {showCloseOTP
                                  ? booking.closeOTP
                                  : "● ● ● ● ● ●"}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowCloseOTP((p) => !p);
                                }}
                                className="text-[#888] hover:text-[#444]"
                              >
                                {showCloseOTP ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </>
                        ) : (
                          <p className="text-[10px] text-[#999]">
                            Activates once session starts
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {booking.payMode === "Online" && (
                <div className="mx-5 mb-4">
                  <div className="flex items-center justify-between bg-[#f0f4ff] border border-[#d0d8ff] rounded-xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-[#3355ff]/10 rounded-lg flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-[#3355ff]" />
                      </div>
                      <div>
                        <p
                          className="text-[12px] text-[#3355ff]"
                          style={{ fontWeight: 600 }}
                        >
                          Online Gateway Payment
                        </p>
                        <p className="text-[10px] text-[#6677cc] mt-0.5">
                          Payment processed via secure gateway
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-md text-[10px] border",
                        pCfg.badge,
                        pCfg.text,
                      )}
                      style={{ fontWeight: 500 }}
                    >
                      {booking.payment}
                    </span>
                  </div>
                </div>
              )}

              {booking.notes && (
                <div className="mx-5 mb-4">
                  <div className="bg-[#fafafc] border border-[#ebebf0] rounded-xl px-4 py-3">
                    <p
                      className="text-[9px] text-[#9b9bac] uppercase tracking-wider mb-1"
                      style={{ fontWeight: 600 }}
                    >
                      Notes
                    </p>
                    <p className="text-[11px] text-[#555] leading-relaxed">
                      {booking.notes}
                    </p>
                  </div>
                </div>
              )}

              {booking.status === "Completed" && (
                <div className="mx-5 mb-4">
                  <div className="bg-[#fffdf0] border border-[#f0e8c0] rounded-xl px-4 py-3 flex items-center gap-4">
                    <div>
                      <p
                        className="text-[10px] text-[#9b9bac] mb-1"
                        style={{ fontWeight: 500 }}
                      >
                        Rate this booking
                      </p>
                      <RatingStars rating={ratingValue} onRate={handleRate} />
                    </div>
                    {ratingValue > 0 && (
                      <p
                        className="text-[11px] text-amber-600"
                        style={{ fontWeight: 500 }}
                      >
                        {ratingValue === 5
                          ? "Excellent!"
                          : ratingValue >= 4
                            ? "Great!"
                            : ratingValue >= 3
                              ? "Good"
                              : ratingValue >= 2
                                ? "Fair"
                                : "Poor"}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="mx-5 mb-4 flex items-center gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied!" : "Copy ID"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast.info("Opening chat with " + booking.agency);
                  }}
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Contact Agency
                </Button>
                {booking.invoiceGenerated && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                    onClick={(e) => {
                      e.stopPropagation();
                      toast.success("Invoice downloaded");
                    }}
                  >
                    <Download className="h-3.5 w-3.5" /> Invoice
                  </Button>
                )}
                {booking.status !== "Completed" &&
                  booking.status !== "Cancelled" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.info("Reschedule request sent");
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reschedule
                    </Button>
                  )}
                {(booking.status === "Pending" ||
                  booking.status === "Confirmed") && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[11px] rounded-lg border-red-200 gap-1.5 text-red-500 hover:text-red-700 hover:border-red-300"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCancelModal(true);
                    }}
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </Button>
                )}
                <div className="ml-auto flex items-center gap-2">
                  {booking.status === "In Progress" && (
                    <Button
                      size="sm"
                      className="h-8 text-[11px] rounded-lg gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleCompleteSession}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Complete Session
                    </Button>
                  )}
                  {booking.status === "Confirmed" && (
                    <Button
                      size="sm"
                      className="h-8 text-[11px] rounded-lg gap-1.5 bg-[#1a1a2e] hover:bg-[#2a2a3e] text-white"
                      onClick={handleStartSession}
                    >
                      <PlayCircle className="h-3.5 w-3.5" /> Start Session
                    </Button>
                  )}
                  {booking.status === "Cancelled" && (
                    <Button
                      size="sm"
                      className="h-8 text-[11px] rounded-lg gap-1.5 bg-[#1a1a2e] hover:bg-[#2a2a3e] text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.info("Redirecting to marketplace…");
                      }}
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Rebook
                    </Button>
                  )}
                  {!booking.invoiceGenerated &&
                    booking.status !== "Pending" &&
                    booking.status !== "Cancelled" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-[11px] rounded-lg border-emerald-200 gap-1.5 text-emerald-600 hover:text-emerald-700"
                        onClick={handleRequestInvoice}
                      >
                        <FileText className="h-3.5 w-3.5" /> Request Invoice
                      </Button>
                    )}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────────── */
export function ProducerBookings() {
  const { orders, updateOrder, updateSubBooking } = useOrders();
  const [bookings, setBookings] = useState<ProducerBooking[]>(INITIAL_BOOKINGS);
  const [activeTab, setActiveTab] = useState<"orders" | "bookings">("orders");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "All">(
    "All",
  );
  const [typeFilter, setTypeFilter] = useState<ItemType | "All">("All");
  const [payFilter, setPayFilter] = useState<PaymentStatus | "All">("All");
  const [modeFilter, setModeFilter] = useState<PayMode | "All">("All");
  const [sortBy, setSortBy] = useState<
    "newest" | "oldest" | "amount-high" | "amount-low"
  >("newest");

  const { data, isLoading, error, refetch } = useProducerOrder();

  console.log(data, "d");

  const handleUpdate = useCallback(
    (id: string, changes: Partial<ProducerBooking>) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...changes } : b)),
      );
    },
    [],
  );

  const handleOrderUpdate = useCallback(
    (orderId: string, changes: Partial<ProductionOrder>) => {
      updateOrder(orderId, changes);
    },
    [updateOrder],
  );

  const bulkStartOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) return;
      const toStart = order.subBookings.filter(
        (s) => s.status === "Confirmed" || s.status === "Pending",
      );
      toStart.forEach((sub) =>
        updateSubBooking(orderId, sub.subId, {
          status: "In Progress",
          handoverVerified: true,
        }),
      );
      toast.success(
        `🎬 ${toStart.length} session${toStart.length > 1 ? "s" : ""} started for "${order.project}" — all agencies activated!`,
      );
    },
    [orders, updateSubBooking],
  );

  const bulkCloseOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) return;
      const toClose = order.subBookings.filter(
        (s) => s.status === "In Progress",
      );
      toClose.forEach((sub) =>
        updateSubBooking(orderId, sub.subId, {
          status: "Completed",
          closeVerified: true,
          paymentStatus: "Fully Paid",
        }),
      );
      toast.success(
        `✅ ${toClose.length} session${toClose.length > 1 ? "s" : ""} closed for "${order.project}" — wrap done!`,
      );
    },
    [orders, updateSubBooking],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: bookings.length };
    bookings.forEach((b) => {
      c[b.status] = (c[b.status] || 0) + 1;
    });
    return c;
  }, [bookings]);

  const totalSpent = useMemo(
    () =>
      bookings
        .filter((b) => b.payment === "Paid")
        .reduce((s, b) => s + b.amount, 0),
    [bookings],
  );
  const totalOrdersValue = useMemo(
    () => orders.reduce((s, o) => s + o.advancePaid, 0),
    [orders],
  );
  const pendingCount = counts["Pending"] || 0;
  const pendingOrders = orders.filter(
    (o) => o.overallStatus === "Pending" || o.overallStatus === "Partial",
  ).length;
  const activeFilters = [
    typeFilter !== "All",
    payFilter !== "All",
    modeFilter !== "All",
  ].filter(Boolean).length;

  const filtered = useMemo(() => {
    let result = bookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (typeFilter !== "All" && b.itemType !== typeFilter) return false;
      if (payFilter !== "All" && b.payment !== payFilter) return false;
      if (modeFilter !== "All" && b.payMode !== modeFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          b.id.toLowerCase().includes(q) ||
          b.agency.toLowerCase().includes(q) ||
          b.project.toLowerCase().includes(q) ||
          b.item.toLowerCase().includes(q)
        );
      }
      return true;
    });
    result.sort((a, b) => {
      if (sortBy === "amount-high") return b.amount - a.amount;
      if (sortBy === "amount-low") return a.amount - b.amount;
      if (sortBy === "oldest") return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id);
    });
    return result;
  }, [
    bookings,
    search,
    statusFilter,
    typeFilter,
    payFilter,
    modeFilter,
    sortBy,
  ]);

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.orderId.toLowerCase().includes(q) ||
          o.project.toLowerCase().includes(q) ||
          o.subBookings.some(
            (s) =>
              s.agencyName.toLowerCase().includes(q) ||
              s.items.some((i) => i.name.toLowerCase().includes(q)),
          ),
      );
    }
    if (statusFilter !== "All") {
      result = result.filter((o) => {
        if (statusFilter === "Pending")
          return o.overallStatus === "Pending" || o.overallStatus === "Partial";
        if (statusFilter === "Confirmed")
          return o.overallStatus === "Confirmed";
        if (statusFilter === "In Progress")
          return o.overallStatus === "In Progress";
        if (statusFilter === "Completed")
          return o.overallStatus === "Completed";
        if (statusFilter === "Cancelled")
          return o.overallStatus === "Cancelled";
        return true;
      });
    }
    return result;
  }, [orders, search, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
    setPayFilter("All");
    setModeFilter("All");
  };

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');`}</style>

      <div
        style={{ fontFamily: "'Inter', sans-serif" }}
        className="min-h-full bg-[#f5f5fa] p-6 space-y-4"
      >
        {/* ── Page Header ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-[20px] text-[#1a1a2e] leading-tight"
              style={{ fontWeight: 700 }}
            >
              My Bookings & Orders
            </h1>
            <p className="text-[12px] text-[#8888aa] mt-1">
              Track cart orders across agencies and individual bookings — all in
              one place
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px] rounded-lg border-[#ddd] gap-1.5 text-[#555]"
              onClick={() => toast.success("Exporting as CSV…")}
            >
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            <Button
              size="sm"
              className="h-8 text-[11px] rounded-lg bg-[#1a1a2e] hover:bg-[#2a2a3e] gap-1.5 px-3.5"
            >
              <span className="text-white" style={{ fontWeight: 600 }}>
                Browse Marketplace
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-white" />
            </Button>
          </div>
        </div>

        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-4 gap-3">
          {[
            {
              label: "Total Orders Value",
              value: formatINR(totalOrdersValue + totalSpent),
              icon: <IndianRupee className="h-4 w-4 text-blue-600" />,
              iconBg: "bg-blue-50",
              trend: `${orders.length} orders + ${bookings.length} bookings`,
              trendUp: true,
            },
            {
              label: "Cart Orders",
              value: String(orders.length),
              icon: <ShoppingBag className="h-4 w-4 text-indigo-600" />,
              iconBg: "bg-indigo-50",
              trend: `${orders.reduce((s, o) => s + o.totalAgencies, 0)} total agencies`,
              trendUp: true,
            },
            {
              label: "Awaiting Confirmation",
              value: String(pendingOrders + pendingCount),
              icon: <AlertCircle className="h-4 w-4 text-amber-500" />,
              iconBg: "bg-amber-50",
              trend:
                pendingOrders > 0
                  ? `${pendingOrders} orders pending`
                  : "All orders confirmed",
              trendUp: pendingOrders === 0,
            },
            {
              label: "Active Right Now",
              value: String(
                (counts["In Progress"] || 0) +
                  orders.filter((o) => o.overallStatus === "In Progress")
                    .length,
              ),
              icon: <Activity className="h-4 w-4 text-violet-600" />,
              iconBg: "bg-violet-50",
              trend: "Sessions in progress",
              trendUp: true,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-[#ebebf5] p-4 flex items-center gap-3"
            >
              <div
                className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                  card.iconBg,
                )}
              >
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wide"
                  style={{ fontWeight: 600 }}
                >
                  {card.label}
                </p>
                <p
                  className="text-[20px] text-[#1a1a2e] mt-0.5 leading-none"
                  style={{ fontWeight: 700 }}
                >
                  {card.value}
                </p>
                <p
                  className={cn(
                    "text-[10px] mt-1 flex items-center gap-1",
                    card.trendUp ? "text-emerald-600" : "text-amber-600",
                  )}
                >
                  {card.trendUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {card.trend}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search + Filters ── */}
        <div className="bg-white rounded-xl border border-[#ebebf5] p-3.5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex-1 flex items-center gap-2 border border-[#e0e0ec] rounded-lg px-3 h-8 bg-[#fafafc] focus-within:border-[#8888bb] transition-colors">
              <Search className="h-3.5 w-3.5 text-[#9b9bac] shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === "orders"
                    ? "Search orders, agencies, items, project…"
                    : "Search by agency, project, item, booking ID…"
                }
                className="bg-transparent text-[12px] text-[#1a1a2e] placeholder:text-[#bbbbc8] outline-none flex-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-[#bbb] hover:text-[#666]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {activeTab === "bookings" && (
              <>
                {(
                  [
                    {
                      label: "Inventory Type",
                      options: [
                        "All",
                        "Equipment",
                        "Location",
                        "Vehicle",
                        "Costume",
                        "Props",
                        "Studio",
                      ],
                      val: typeFilter,
                      set: setTypeFilter,
                    },
                    {
                      label: "Payment",
                      options: ["All", "Paid", "Unpaid", "Partial", "Refunded"],
                      val: payFilter,
                      set: setPayFilter,
                    },
                    {
                      label: "Pay Mode",
                      options: ["All", "Online", "Cash"],
                      val: modeFilter,
                      set: setModeFilter,
                    },
                  ] as const
                ).map((f) => (
                  <div key={f.label} className="relative">
                    <select
                      value={f.val}
                      onChange={(e) =>
                        (f.set as (v: any) => void)(e.target.value)
                      }
                      className={cn(
                        "appearance-none h-8 pl-2.5 pr-7 text-[11px] border rounded-lg bg-white outline-none cursor-pointer transition-colors",
                        f.val !== "All"
                          ? "border-[#1a1a2e] text-[#1a1a2e]"
                          : "border-[#e0e0ec] text-[#666] hover:border-[#bbbbd8]",
                      )}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: f.val !== "All" ? 500 : 400,
                      }}
                    >
                      {f.options.map((o) => (
                        <option key={o} value={o}>
                          {o === "All" ? f.label : o}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="h-3 w-3 text-[#9b9bac] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                ))}
              </>
            )}

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none h-8 pl-2.5 pr-7 text-[11px] text-[#666] border border-[#e0e0ec] rounded-lg bg-white outline-none cursor-pointer hover:border-[#bbbbd8]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="amount-high">Amount: High</option>
                <option value="amount-low">Amount: Low</option>
              </select>
              <ChevronDown className="h-3 w-3 text-[#9b9bac] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {(activeFilters > 0 || search) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-[10px] text-red-500 hover:text-red-700 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
              >
                <XCircle className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1">
            {(
              [
                "All",
                "Pending",
                "Confirmed",
                "In Progress",
                "Completed",
                "Cancelled",
              ] as const
            ).map((s) => {
              const cnt =
                activeTab === "orders"
                  ? s === "All"
                    ? orders.length
                    : orders.filter((o) => {
                        if (s === "Pending")
                          return (
                            o.overallStatus === "Pending" ||
                            o.overallStatus === "Partial"
                          );
                        return o.overallStatus === s;
                      }).length
                  : s === "All"
                    ? bookings.length
                    : counts[s] || 0;
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] transition-all",
                    active
                      ? "bg-[#1a1a2e] text-white shadow-sm"
                      : "text-[#666] hover:bg-[#f0f0f8]",
                  )}
                  style={{ fontWeight: active ? 600 : 400 }}
                >
                  {s !== "All" && (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        STATUS_CFG[s]?.dot,
                      )}
                    />
                  )}
                  {s}
                  <span
                    className={cn(
                      "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#ebebf5] text-[#888]",
                    )}
                    style={{ fontWeight: 500 }}
                  >
                    {cnt}
                  </span>
                </button>
              );
            })}

            {(pendingOrders > 0 || pendingCount > 0) && (
              <div className="ml-auto flex items-center gap-1.5 text-[10px] text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                <CircleDot className="h-3 w-3" />
                {pendingOrders + pendingCount} awaiting confirmation
              </div>
            )}
          </div>
        </div>

        {/* ── Table (Selected Element) ── */}
        <div className="bg-white rounded-xl border border-[#ebebf5] overflow-hidden">
          {/* Tab Switcher Header */}
          <div className="px-4 py-2.5 border-b border-[#f0f0f8] flex items-center gap-3">
            <div className="flex items-center bg-[#f4f4fa] rounded-lg p-0.5 gap-0.5">
              {/* Cart Orders Tab */}
              <button
                onClick={() => setActiveTab("orders")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] transition-all",
                  activeTab === "orders"
                    ? "bg-white text-[#1a1a2e] shadow-sm"
                    : "text-[#8888aa] hover:text-[#555]",
                )}
                style={{ fontWeight: activeTab === "orders" ? 600 : 400 }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Cart Orders
                <span
                  className={cn(
                    "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                    activeTab === "orders"
                      ? "bg-[#1a1a2e] text-white"
                      : "bg-[#e8e8f5] text-[#888]",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {filteredOrders.length}
                </span>
              </button>

              {/* Single Bookings Tab */}
              <button
                onClick={() => setActiveTab("bookings")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] transition-all",
                  activeTab === "bookings"
                    ? "bg-white text-[#1a1a2e] shadow-sm"
                    : "text-[#8888aa] hover:text-[#555]",
                )}
                style={{ fontWeight: activeTab === "bookings" ? 600 : 400 }}
              >
                <Calendar className="h-3.5 w-3.5" />
                Single Bookings
                <span
                  className={cn(
                    "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                    activeTab === "bookings"
                      ? "bg-[#1a1a2e] text-white"
                      : "bg-[#e8e8f5] text-[#888]",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {filtered.length}
                </span>
              </button>
            </div>

            {/* Description */}
            <p className="text-[10px] text-[#aaa]">
              {activeTab === "orders"
                ? "Multi-agency consolidated orders from cart checkout — with per-agency OTP & status tracking"
                : "Individual single-item bookings with agency OTP verification"}
            </p>

            <p className="ml-auto text-[11px] text-[#8888aa]">
              Showing{" "}
              <span className="text-[#1a1a2e]" style={{ fontWeight: 600 }}>
                {activeTab === "orders"
                  ? filteredOrders.length
                  : filtered.length}
              </span>{" "}
              of{" "}
              <span className="text-[#1a1a2e]" style={{ fontWeight: 600 }}>
                {activeTab === "orders" ? orders.length : bookings.length}
              </span>{" "}
              {activeTab === "orders" ? "orders" : "bookings"}
            </p>
          </div>

          {/* ── Shoot Day Command Center ── */}
          {activeTab === "orders" && (
            <ShootDayCommandCenter
              orders={filteredOrders}
              onBulkStart={bulkStartOrder}
              onBulkClose={bulkCloseOrder}
            />
          )}

          {/* ── Cart Orders Table ── */}
          {activeTab === "orders" && (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#f0f0f8] bg-[#fafafc]">
                  <th className="w-8 pl-4" />
                  {[
                    "ORDER ID",
                    "PROJECT",
                    "AGENCIES",
                    "ITEMS",
                    "DATE RANGE",
                    "TOTAL",
                    "STATUS",
                    "PAYMENT",
                    "MODE",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-left text-[9px] text-[#9b9bac] tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((o) => (
                    <OrderRow
                      key={o.orderId}
                      order={o}
                      onUpdate={handleOrderUpdate}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-[#f0f0f8] flex items-center justify-center">
                          <ShoppingBag className="h-5 w-5 text-[#bbbbc8]" />
                        </div>
                        <div>
                          <p
                            className="text-[13px] text-[#666]"
                            style={{ fontWeight: 500 }}
                          >
                            No cart orders found
                          </p>
                          <p className="text-[11px] text-[#9b9bac] mt-1">
                            Add multiple items to cart and check out to create
                            an order
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] rounded-lg mt-1"
                          onClick={clearFilters}
                        >
                          Clear filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {/* ── Single Bookings Table ── */}
          {activeTab === "bookings" && (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#f0f0f8] bg-[#fafafc]">
                  <th className="w-8 pl-4" />
                  {[
                    "BOOKING ID",
                    "AGENCY",
                    "PROJECT",
                    "ITEM BOOKED",
                    "SHOOT DATE",
                    "AMOUNT",
                    "STATUS",
                    "PAYMENT",
                    "PAY MODE",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-left text-[9px] text-[#9b9bac] tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((b) => (
                    <BookingRow
                      key={b.id}
                      booking={b}
                      onUpdate={handleUpdate}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-[#f0f0f8] flex items-center justify-center">
                          <Search className="h-5 w-5 text-[#bbbbc8]" />
                        </div>
                        <div>
                          <p
                            className="text-[13px] text-[#666]"
                            style={{ fontWeight: 500 }}
                          >
                            No bookings found
                          </p>
                          <p className="text-[11px] text-[#9b9bac] mt-1">
                            Try adjusting your search or filters
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] rounded-lg mt-1"
                          onClick={clearFilters}
                        >
                          Clear all filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
