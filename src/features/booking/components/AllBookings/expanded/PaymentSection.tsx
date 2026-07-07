"use client";

import { useState } from "react";
import { Banknote, KeyRound, ShieldCheck, Unlock, RefreshCw, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Booking } from "../../../lib/utils/types";
import { useCloseBookingItem } from "../../../lib/api/queries";
import { PaymentStateBanner, resolvePaymentState } from "./paymentState";

function VerifiedPill({ label = "Verified" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-green-200 px-2 py-0.5 text-xs font-medium text-green-600">
      <ShieldCheck className="h-3 w-3" />
      {label}
    </span>
  );
}

/** Green "verified" card - used for Booking OTP and a closed Order OTP. */
function VerifiedOtpCard({ icon: Icon, title, subtitle }: { icon: typeof KeyRound; title: string; subtitle: string }) {
  return (
    <div className="flex-1 rounded-xl border border-green-100 bg-green-50/60 p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-green-700">
          <Icon className="h-4 w-4" />
          {title}
        </div>
        <VerifiedPill />
      </div>
      <div className="flex items-center gap-2 text-sm text-green-600">
        <ShieldCheck className="h-4 w-4" />
        {subtitle}
      </div>
    </div>
  );
}

/** Amber "share this OTP" card for booking verification (image 6). */
function ShareOtpCard({ code, expires }: { code: string; expires?: string }) {
  return (
    <div className="flex-1 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-orange-600">
          <KeyRound className="h-4 w-4" />
          Share this OTP with the talent/vendor
        </div>
        {expires && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-600">
            live · {expires}
          </span>
        )}
      </div>
      <div className="text-center text-3xl font-bold tracking-[0.4em] text-orange-600">{code}</div>
      <p className="mt-2 text-center text-xs text-orange-500">
        Ask the talent/vendor to enter this OTP on their device to verify the booking.
      </p>
      <button className="mt-2 flex items-center gap-1 text-xs font-medium text-orange-600">
        <RefreshCw className="h-3 w-3" /> Resend
      </button>
    </div>
  );
}

/** White "enter OTP to close" card (image 2 right). */
function CloseOtpCard({ booking, code: closeCode }: { booking: Booking; code?: string }) {
  const [code, setCode] = useState("");
  const closeBooking = useCloseBookingItem();

  const submit = () => {
    closeBooking.mutate(
      { orderItemId: String(booking.id), otp: code },
      {
        onSuccess: () => {
          toast.success("Booking closed successfully");
          setCode("");
        },
        onError: (err: any) =>
          toast.error(err?.response?.data?.message || err?.message || "Invalid OTP"),
      }
    );
  };

  return (
    <div className="flex-1 rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-orange-600">
          <Unlock className="h-4 w-4" />
          Order Close OTP
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600">Pending</span>
        </div>
        <button className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-700">
          <RefreshCw className="h-3 w-3" /> Resend
        </button>
      </div>
      <p className="mb-3 text-sm text-gray-500">
        Client shares Close OTP{closeCode ? ` (${closeCode})` : ""} after service.
      </p>
      <div className="flex items-center gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="# Enter 6-digit OTP"
          className="h-10"
        />
        <Button
          variant="brand"
          className="bg-green-600 hover:bg-green-700"
          disabled={code.length !== 6 || closeBooking.isPending}
          onClick={submit}
        >
          {closeBooking.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlock className="h-4 w-4" />} Close
        </Button>
      </div>
    </div>
  );
}

/** Cash offline dual-OTP verification panel (images 2, 5, 6). */
function DualOtpPanel({ booking }: { booking: Booking }) {
  const otp = booking.otp;
  const bothVerified = otp?.booking_verified && otp?.close_status === "verified";

  return (
    <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
          <Banknote className="h-4 w-4" />
        </span>
        <div>
          <div className="font-semibold text-orange-700">Cash Offline Payment - Dual OTP Verification</div>
          <div className="text-xs text-orange-500">
            {bothVerified
              ? "Payment verified - booking confirmed & order closed"
              : "Secure payment - verify OTPs to confirm booking & close order"}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        {/* Booking OTP */}
        {otp?.booking_verified ? (
          <VerifiedOtpCard
            icon={KeyRound}
            title={bothVerified ? "Booking OTP of Talent/Vendor is verified" : "Booking OTP"}
            subtitle={bothVerified ? "Booking Close confirmed by Talent/Vendor OTP" : "Booking confirmed by client OTP"}
          />
        ) : otp?.share_code ? (
          <ShareOtpCard code={otp.share_code} expires={otp.share_expires} />
        ) : null}

        {/* Order Close OTP */}
        {otp?.close_status === "verified" ? (
          <VerifiedOtpCard icon={Unlock} title="Order Close OTP" subtitle="Order closed & verified" />
        ) : (
          <CloseOtpCard booking={booking} code={otp?.share_code} />
        )}
      </div>
    </div>
  );
}

/**
 * Full-width payment block beneath the detail grid. The variant is DERIVED from
 * the booking's status/payment keys (see resolvePaymentState): a cash booking
 * mid-verification shows the dual-OTP panel; every other state renders the
 * payment-state banner.
 */
export function PaymentSection({
  booking,
  variant = "producer",
}: {
  booking: Booking;
  variant?: "producer" | "jobs";
}) {
  const state = resolvePaymentState(booking);
  if (state === "cash_dual_otp") return <DualOtpPanel booking={booking} />;
  return <PaymentStateBanner state={state} booking={booking} variant={variant} />;
}
