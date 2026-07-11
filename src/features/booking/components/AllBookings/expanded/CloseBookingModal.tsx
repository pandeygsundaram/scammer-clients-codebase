"use client";

import { useState } from "react";
import {
  X,
  CreditCard,
  Smartphone,
  ShieldCheck,
  KeyRound,
  Eye,
  FileText,
  AlertCircle,
  Share2,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import type { Booking } from "../../../lib/utils/types";
import { useOrderDetailQuery, useCloseBookingItem } from "../../../lib/api/queries";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type PayMethod = "online" | "offline";
type ReceivedVia = "upi" | "bank" | "cash";

/**
 * Producer "Close Booking" popup (design-complete). The ONLY backend-persisted
 * action is verifying the talent/vendor completion OTP to close the booking
 * (POST order/verify-completion-otp). Payment method / how-received / UTR /
 * proof / note / date are captured client-side for the producer's reference but
 * are NOT yet persisted (no backend fields); the "share OTP" code is hidden
 * because `producer_otp` isn't exposed by the API. See the inline notes.
 */
export function CloseBookingModal({
  open,
  onClose,
  booking,
  variant = "producer",
}: {
  open: boolean;
  onClose: () => void;
  booking: Booking;
  /** "jobs" = non-producer side of the two-way completion. */
  variant?: "producer" | "jobs";
}) {
  const { data: detail, isLoading } = useOrderDetailQuery(
    variant === "jobs" ? booking.id : booking.order_id ?? booking.id,
    variant,
  );
  const closeMut = useCloseBookingItem();

  const [payMethod, setPayMethod] = useState<PayMethod>("offline");
  const [receivedVia, setReceivedVia] = useState<ReceivedVia>("upi");
  const [utr, setUtr] = useState("");
  const [note, setNote] = useState("");
  const [dateReceived, setDateReceived] = useState("");
  const [otp, setOtp] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);

  if (!open) return null;

  const gstPct =
    detail && detail.subtotal > 0
      ? Math.round((detail.gstAmount / detail.subtotal) * 100)
      : 0;
  const company = [detail?.project, detail?.clientName].filter(Boolean).join(" - ");

  // The other party in the two-way completion. From the non-producer view it is
  // always the producer; from the producer view it is whoever fulfils - a cast
  // member, crew member, or a vendor/agency.
  const counterparty =
    variant === "jobs"
      ? "the producer"
      : booking.type === "crew"
        ? "the crew member"
        : booking.type === "cast"
          ? "the talent"
          : "the talent/vendor";

  const submit = () => {
    const receiveMap: Record<ReceivedVia, "upi" | "bank_transfer" | "cash"> = {
      upi: "upi",
      bank: "bank_transfer",
      cash: "cash",
    };
    closeMut.mutate(
      {
        orderItemId: String(booking.id),
        otp,
        variant,
        proofFile: payMethod === "offline" ? proofFile : null,
        details: {
          payment_method: payMethod,
          // How-received + proof only apply to an offline/cash settlement.
          ...(payMethod === "offline"
            ? {
                receive_method: receiveMap[receivedVia],
                transaction_proof: utr.trim() || undefined,
                note: note.trim() || undefined,
                date_received: dateReceived || undefined,
              }
            : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success(
            variant === "jobs"
              ? "Completion confirmed"
              : "Booking closed successfully",
          );
          onClose();
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message || e?.message || "Invalid OTP"),
      },
    );
  };

  // Native OS share sheet (Web Share API) for coordinating the completion OTP
  // with the counterparty. The OTP itself is delivered out-of-band (SMS/app),
  // so we share the booking reference + a prompt; falls back to clipboard.
  const shareBooking = async () => {
    const ref = detail?.orderNumber ?? booking.order_no ?? "";
    const text =
      `Booking ${ref}: please confirm completion in CineArtery. ` +
      `Enter the completion OTP shared with you to close this booking with ${counterparty}.`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "Confirm booking completion", text });
      } else if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
      } else {
        toast("Sharing is not supported on this device.");
      }
    } catch {
      /* user dismissed the share sheet - no-op */
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm sm:items-center">
      <div className="my-auto flex max-h-[92vh] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Close Booking</h2>
            <p className="mt-0.5 truncate text-sm font-semibold capitalize text-gray-800">
              {detail?.talentName ?? booking.resource_name}
            </p>
            {company && <p className="truncate text-xs text-gray-400">From {company}</p>}
          </div>
          <div className="flex shrink-0 items-start gap-2">
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                Booking Number
              </p>
              <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                {detail?.orderNumber ?? booking.order_no ?? "-"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-gray-400">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading booking...
            </div>
          ) : (
            <BookingSummary detail={detail} gstPct={gstPct} fallbackAmount={booking.amount} />
          )}

          {/* Payment method */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Select payment method to close
            </h3>
            <div className="space-y-3">
              <MethodCard
                active={payMethod === "online"}
                onClick={() => setPayMethod("online")}
                icon={<CreditCard className="h-5 w-5" />}
                title="Online Payment"
                subtitle="Full payment via UPI / bank transfer"
                badge={{ label: "GST auto-calculated", icon: <ShieldCheck className="h-3 w-3" /> }}
              />
              <MethodCard
                active={payMethod === "offline"}
                onClick={() => setPayMethod("offline")}
                icon={<Smartphone className="h-5 w-5" />}
                title="Offline Payment or Cash"
                subtitle="Confirm via OTP sent to producer's mobile"
                badge={{ label: "Booking confirmation OTP", icon: <KeyRound className="h-3 w-3" /> }}
              />
            </div>
          </section>

          {/* Receipt capture (offline) - NOT yet persisted */}
          {payMethod === "offline" && (
            <section className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                  How did you receive it?
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["upi", "UPI/Gpay/PhonePe"],
                      ["bank", "Bank Transfer"],
                      ["cash", "Cash"],
                    ] as [ReceivedVia, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setReceivedVia(id)}
                      className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                        receivedVia === id
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-gray-200 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Transaction Proof
                </label>
                <Input
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="UTR / reference number"
                />
                <label
                  className={`mt-2 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm hover:bg-gray-50 ${
                    proofFile
                      ? "border-blue-300 bg-blue-50/40 text-blue-700"
                      : "border-gray-200 text-gray-500"
                  }`}
                >
                  <FileText className="h-4 w-4 shrink-0 text-gray-400" />
                  <span className="min-w-0 truncate">
                    {proofFile ? (
                      proofFile.name
                    ) : (
                      <>
                        Attach payment proof screenshot
                        <span className="ml-1 text-xs text-gray-400">
                          JPG, PNG or PDF (optional)
                        </span>
                      </>
                    )}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 text-wrap">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <p className="text-xs text-amber-700">
                  <span className="font-semibold">Keep your proof:</span> Save your UPI screenshot or
                  bank SMS as proof of payment. This helps during tax filing or disputes.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Note (optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="e.g. received via Paytm from Apoorva Mehta"
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Date Received
                </label>
                <Input
                  type="date"
                  value={dateReceived}
                  onChange={(e) => setDateReceived(e.target.value)}
                />
              </div>

            </section>
          )}

          {/* Dual-OTP verification */}
          <section className="space-y-4 border-t border-gray-100 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-green-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900">Dual-OTP Verification</p>
                <p className="text-xs text-gray-500">
                  Secure payment confirmation through cross-verification between both parties.
                </p>
              </div>
            </div>

            {/* Coordinate completion. The completion OTP is delivered to both
                parties out-of-band (SMS / app), so we offer a native share to
                nudge the counterparty rather than displaying the code. */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/60 p-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    Coordinate with {counterparty}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    A completion OTP was sent to both parties. Both must confirm to close.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={shareBooking}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>

            {/* Enter completion OTP - THE real close action */}
            <div className="rounded-xl border border-green-200 bg-green-50/50 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-green-700">
                <Eye className="h-4 w-4" /> Enter the completion OTP to confirm
              </div>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={setOtp}
                  containerClassName="gap-2"
                >
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot
                        key={i}
                        index={i}
                        className="h-12 w-11 rounded-lg border border-green-200 bg-white text-lg"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <p className="mt-3 text-center text-xs text-green-600">
                Enter the OTP shared by the talent/vendor to close the verification process.
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
              <span>Completion OTP sent to both parties via SMS and app.</span>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center">
          <Button variant="outline" className="sm:flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="h-auto gap-2 whitespace-normal bg-green-600 py-2.5 text-center leading-tight text-white hover:bg-green-700 sm:flex-2"
            disabled={otp.length !== 6 || closeMut.isPending}
            onClick={submit}
          >
            {closeMut.isPending ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            {variant === "jobs"
              ? "Confirm Completion"
              : "Confirm & Close - Payment Received"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Booking summary card ---------- */

function BookingSummary({
  detail,
  gstPct,
  fallbackAmount,
}: {
  detail: ReturnType<typeof useOrderDetailQuery>["data"];
  gstPct: number;
  fallbackAmount?: number;
}) {
  if (!detail) {
    return (
      <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
        {fallbackAmount != null ? `Net payable ${inr(fallbackAmount)}` : "Booking details unavailable."}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-gray-50/70">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">{detail.shootDaysLabel}</p>
          <p className="truncate text-xs text-gray-500">{detail.service}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Base Fee</p>
          <p className="whitespace-nowrap text-sm font-bold text-gray-900">{inr(detail.subtotal)}</p>
        </div>
      </div>

      {/* Day rows */}
      <div className="divide-y divide-gray-100 border-y border-gray-100 bg-white">
        {detail.days.map((d, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2.5">
            <div className="flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-50 text-center">
              <span className="text-[9px] font-semibold uppercase text-gray-400">{d.label}</span>
              <span className="text-[11px] font-semibold text-gray-700">
                {d.dateText.split(",")[0]}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {d.callSheet?.name ?? "Shoot Day"}
              </p>
              <p className="truncate text-xs text-gray-400">{d.dateText}</p>
            </div>
            {(d.callSheet?.from || d.callSheet?.to) && (
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  Call Time
                </p>
                <p className="whitespace-nowrap text-xs font-medium text-gray-700">
                  {[d.callSheet?.from, d.callSheet?.to].filter(Boolean).join(" - ")}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm">
        <span className="min-w-0 text-gray-500">
          <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-blue-500 align-middle" />
          GST ({gstPct}%) · govt. tax added
        </span>
        <span className="shrink-0 whitespace-nowrap font-semibold text-blue-600">
          +{inr(detail.gstAmount)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 bg-green-50/70 px-4 py-3">
        <span className="min-w-0 text-sm text-green-700">
          <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-green-500 align-middle" />
          Net Payable <span className="text-xs text-green-500">· after GST {gstPct}%</span>
        </span>
        <span className="shrink-0 whitespace-nowrap text-base font-bold text-green-700">
          {inr(detail.totalAmount)}
        </span>
      </div>
    </div>
  );
}

/* ---------- Payment-method selectable card ---------- */

function MethodCard({
  active,
  onClick,
  icon,
  title,
  subtitle,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge: { label: string; icon: React.ReactNode };
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
        active ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-200" : "border-gray-200 hover:bg-gray-50"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          active ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
        }`}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs leading-snug text-gray-500">{subtitle}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-600">
        <span className="shrink-0">{badge.icon}</span>
        {badge.label}
      </span>
    </button>
  );
}
