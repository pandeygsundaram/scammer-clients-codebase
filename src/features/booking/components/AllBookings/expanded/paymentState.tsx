"use client";

import { IndianRupee, Send, FileText, Loader2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import toast from "react-hot-toast";

import type { Booking } from "../../../lib/utils/types";
import { useSendBookingDetails } from "../../../lib/api/queries";

/**
 * The payment/booking-state banner variants (docs/booking-design-reference.md).
 * DERIVED from existing keys - no dedicated field:
 *   order/payment status + pay_mode + invoice_status + otp.
 * "Advance Paid" folds into "partial" until BE sends a distinct advance signal.
 */
export type PaymentState =
  | "paid_online"
  | "paid_offline"
  | "partial"
  | "overdue"
  | "unpaid"
  | "not_raised"
  | "refunded"
  | "cancelled"
  | "declined"
  | "cash_dual_otp"; // rendered as the interactive OTP panel, not a banner

export function resolvePaymentState(b: Booking): PaymentState {
  if (b.payment_status === "refunded") return "refunded";
  if (b.status === "declined") return "declined";
  // A cancelled booking has nothing pending - show a closed banner, not "unpaid".
  if (b.status === "cancelled") return "cancelled";
  if (b.pay_mode === "cash" && b.otp) {
    const done = b.otp.booking_verified && b.otp.close_status === "verified";
    return done ? "paid_offline" : "cash_dual_otp";
  }
  if (b.payment_status === "paid") return b.pay_mode === "cash" ? "paid_offline" : "paid_online";
  if (b.payment_status === "partial") return "partial";
  if (b.status === "completed" && b.payment_status === "unpaid") return "overdue";
  if (b.invoice_status === "not_generated" && b.status === "pending") return "not_raised";
  return "unpaid";
}

/** Coarse bucket used by the toolbar "All Payments" filter. */
export type PaymentFilter = "all" | "paid" | "partial" | "unpaid" | "overdue" | "refunded";

export function paymentCategory(b: Booking): Exclude<PaymentFilter, "all"> {
  const s = resolvePaymentState(b);
  if (s === "refunded") return "refunded";
  if (s === "overdue") return "overdue";
  if (s === "partial") return "partial";
  if (s === "paid_online" || s === "paid_offline") return "paid";
  return "unpaid"; // unpaid, not_raised, cancelled, declined, cash_dual_otp
}

// --- banner config ----------------------------------------------------------

type Tone = "red" | "amber" | "green" | "orange" | "gray";
type CtaTone = "red" | "blue";

interface StateBadge {
  label: string;
}
interface StateConfig {
  title: string;
  subtitle: string;
  tone: Tone;
  badges: StateBadge[];
  cta?: { label: string; tone: CtaTone };
}

const TONE: Record<Tone, { box: string; icon: string; title: string; sub: string; dot: string; badge: string }> = {
  red: { box: "border-red-200 bg-red-50/50", icon: "border-red-200 text-red-500", title: "text-red-600", sub: "text-red-500", dot: "bg-red-500", badge: "border-red-200 text-red-600" },
  amber: { box: "border-amber-200 bg-amber-50/50", icon: "border-amber-200 text-amber-500", title: "text-amber-700", sub: "text-amber-600", dot: "bg-amber-500", badge: "border-amber-200 text-amber-600" },
  green: { box: "border-green-100 bg-green-50/60", icon: "border-green-200 text-green-500", title: "text-green-700", sub: "text-green-600", dot: "bg-green-500", badge: "border-green-200 text-green-600" },
  orange: { box: "border-orange-200 bg-orange-50/60", icon: "border-orange-200 text-orange-500", title: "text-orange-600", sub: "text-orange-500", dot: "bg-orange-500", badge: "border-orange-200 text-orange-600" },
  gray: { box: "border-gray-200 bg-gray-50", icon: "border-gray-200 text-gray-400", title: "text-gray-700", sub: "text-gray-500", dot: "bg-gray-400", badge: "border-gray-300 text-gray-500" },
};

const CTA_TONE: Record<CtaTone, string> = {
  red: "bg-red-600 text-white hover:bg-red-700",
  blue: "bg-blue-600 text-white hover:bg-blue-700",
};

const CONFIG: Record<Exclude<PaymentState, "cash_dual_otp">, StateConfig> = {
  paid_online: {
    title: "Paid in Full", tone: "green", badges: [{ label: "Online Payment" }],
    subtitle: "All dues cleared, including applicable GST if registered.",
  },
  paid_offline: {
    title: "Paid in Full", tone: "green", badges: [{ label: "Offline by Cash" }],
    subtitle: "Access was verified with OTP and all dues were settled directly with the provider.",
  },
  partial: {
    title: "Partially Paid", tone: "amber", badges: [{ label: "Partial" }],
    subtitle: "Partial payment received. Outstanding balance to be cleared.",
    cta: { label: "Request Balance", tone: "blue" },
  },
  overdue: {
    title: "Payment Overdue", tone: "red", badges: [{ label: "Overdue" }],
    subtitle: "Work completed. Payment not received beyond agreed timeline. Follow up immediately.",
    cta: { label: "Send Payment Reminder", tone: "red" },
  },
  unpaid: {
    title: "Payment Pending", tone: "gray", badges: [{ label: "Unpaid" }],
    subtitle: "Awaiting payment for this booking.",
    cta: { label: "Send Payment Reminder", tone: "blue" },
  },
  not_raised: {
    title: "Invoice Not Raised Yet", tone: "gray", badges: [{ label: "Not Raised" }],
    subtitle: "Booking pending confirmation. Invoice to be raised post-acceptance.",
    cta: { label: "Raise Invoice", tone: "blue" },
  },
  refunded: {
    title: "Refunded", tone: "orange", badges: [{ label: "Refunded" }, { label: "Cancelled" }],
    subtitle: "Booking cancelled. Fees refunded per cancellation policy.",
  },
  cancelled: {
    title: "Booking Cancelled", tone: "red", badges: [{ label: "Cancelled" }],
    subtitle: "This booking has been cancelled. No further action is required.",
  },
  declined: {
    title: "Booking Request Closed", tone: "red", badges: [{ label: "Declined" }],
    subtitle: "This booking has been marked as declined and is now closed. Notifications have been sent to the production team.",
  },
};

function StateIcon({ icon: Icon, cls }: { icon: LucideIcon; cls: string }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${cls}`}>
      <Icon className="h-4 w-4" />
    </span>
  );
}

/** Full-width payment-state banner. `cash_dual_otp` is handled by PaymentSection.
 *  The payment/balance reminder CTA is a payee action: it messages the producer
 *  (the payer) via send-booking-details, so it only shows on the non-producer
 *  ("jobs") view. The producer sees the banner as informational only. */
export function PaymentStateBanner({
  state,
  booking,
  variant = "producer",
}: {
  state: Exclude<PaymentState, "cash_dual_otp">;
  booking: Booking;
  variant?: "producer" | "jobs";
}) {
  const cfg = CONFIG[state];
  const t = TONE[cfg.tone];
  const isInvoiceCta = cfg.cta?.label.includes("Invoice") ?? false;
  const CtaIcon = isInvoiceCta ? FileText : Send;
  const sendMut = useSendBookingDetails();
  // Reminder/balance nudges only make sense from the payee (non-producer).
  const showCta = variant === "jobs" && !!cfg.cta;

  const onCta = () => {
    if (!cfg.cta) return;
    // "Raise Invoice" has no backend action (invoices auto-generate); the rest
    // are reminders/balance nudges routed through send-booking-details.
    if (isInvoiceCta) {
      toast("Invoices are auto-generated after payment.");
      return;
    }
    sendMut.mutate(
      { orderItemId: String(booking.id), subject: cfg.cta.label, message: cfg.subtitle },
      {
        onSuccess: () => toast.success("Reminder sent"),
        onError: (e: any) =>
          toast.error(e?.response?.data?.message || e?.message || "Failed to send reminder"),
      }
    );
  };

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4 ${t.box}`}>
      <div className="flex items-center gap-3">
        <StateIcon icon={IndianRupee} cls={t.icon} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${t.dot}`} />
            <span className={`font-semibold ${t.title}`}>{cfg.title}</span>
            {cfg.badges.map((b) => (
              <span key={b.label} className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${t.badge}`}>
                {b.label}
              </span>
            ))}
          </div>
          <p className={`mt-1 text-sm ${t.sub}`}>{cfg.subtitle}</p>
        </div>
      </div>
      {showCta && cfg.cta && (
        <button
          onClick={onCta}
          disabled={sendMut.isPending}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium disabled:opacity-60 ${CTA_TONE[cfg.cta.tone]}`}
        >
          {sendMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CtaIcon className="h-4 w-4" />}
          {cfg.cta.label}
        </button>
      )}
    </div>
  );
}
