import { useState } from "react";
import { ProducerBooking } from "../types";
import { PAYMENT_CFG, STATUS_CFG } from "../config";
import { ITEM_TYPE_CFG, PAYMODE_CFG, SHIFT_ICONS } from "./ProducerBookings";
import { toast } from "sonner";
import { CancelModal } from "./CancelModal";
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Key,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "./ProducerBookings";
import { Calendar } from "@/features/cast-crew/components/Settings/settings/profile/DateField";
import { RatingStars } from "./RisingStars";
import { Button } from "@/components/ui/button";

export function BookingRow({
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
