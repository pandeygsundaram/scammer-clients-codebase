"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  RotateCcw,
  XCircle,
  Send,
  Receipt,
  LogIn,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Ban,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { useBookingChatStore } from "@/store/useBookingChatStore";
import type { Booking } from "../../../lib/utils/types";
import {
  useCancelBookingItem,
  useRescheduleBookingItem,
  useCloseBookingItem,
  useSendBookingDetails,
  useUpdateAgencyItemStatus,
} from "../../../lib/api/queries";

export type BookingActionsVariant = "producer" | "jobs";

type Tone = "neutral" | "blue" | "red" | "greenOutline" | "greenFilled";
type ActionId = "cancel" | "reschedule" | "close" | "remind" | "msg" | "gen" | "accept" | "decline";

interface Action {
  id: ActionId;
  label: string;
  icon: LucideIcon;
  tone?: Tone;
}

const OUTLINE_TONE: Record<Exclude<Tone, "greenFilled">, string> = {
  neutral: "border-gray-200 text-gray-600 hover:bg-gray-50",
  blue: "border-blue-200 text-blue-600 hover:bg-blue-50",
  red: "border-red-200 text-red-500 hover:bg-red-50",
  greenOutline: "border-green-200 text-green-600 hover:bg-green-50",
};

function messageLabel(b: Booking): string {
  if (b.party === "client") return "Message Client";
  if (b.party === "talent") return "Message Talent/Vendor";
  return "Message Vendor";
}

/** Action descriptors per status (no handlers - wired in the component).
 *  Producer variant manages the booking; jobs variant (non-producer) accepts/
 *  rejects the work and messages the client. */
function resolveActions(booking: Booking, variant: BookingActionsVariant): Action[] {
  const cancel: Action = { id: "cancel", label: "Cancel Booking", icon: XCircle, tone: "red" };
  const reschedule: Action = { id: "reschedule", label: "Reschedule", icon: RotateCcw, tone: "neutral" };
  const close: Action = { id: "close", label: "Close Booking", icon: LogIn, tone: "blue" };
  const remind: Action = { id: "remind", label: "Send Reminder", icon: Send, tone: "neutral" };
  const msg: Action = { id: "msg", label: messageLabel(booking), icon: MessageSquare, tone: "blue" };
  const gen: Action = { id: "gen", label: "Generate Invoice", icon: Receipt, tone: "greenOutline" };
  const accept: Action = { id: "accept", label: "Accept", icon: CheckCircle2, tone: "greenFilled" };
  const decline: Action = { id: "decline", label: "Decline", icon: Ban, tone: "red" };

  const isCash = booking.pay_mode === "cash";

  // Non-producer "Jobs" view: they fulfil the booking and are the payee, so the
  // payment/booking reminder (nudges the producer, who is the payer) lives here.
  if (variant === "jobs") {
    switch (booking.status) {
      case "pending":
        return [accept, decline, msg];
      case "confirmed":
      case "in_progress":
        return [msg, remind];
      case "completed":
        return [msg, remind];
      case "cancelled":
      case "declined":
        return [];
      default:
        return [msg];
    }
  }

  // Producer is the payer - no payment reminder here (the backend reminder
  // endpoint always targets the producer, so a producer reminder is a no-op).
  switch (booking.status) {
    case "pending":
      return [msg, reschedule, cancel];
    case "confirmed":
    case "in_progress":
      return [cancel, reschedule, isCash ? close : gen, msg];
    case "completed":
      return [gen, msg];
    case "cancelled":
    case "declined":
      // Closed booking - no actions (Message hidden by design), just View Details.
      return [];
    default:
      return [msg];
  }
}

const errMsg = (err: any, fallback: string) =>
  err?.response?.data?.message || err?.message || fallback;

export function BookingActions({
  booking,
  variant = "producer",
  hideViewDetails = false,
}: {
  booking: Booking;
  variant?: BookingActionsVariant;
  /** On the detail page itself, the "View Details" link would be circular. */
  hideViewDetails?: boolean;
}) {
  const router = useRouter();
  const actions = resolveActions(booking, variant);
  const orderItemId = String(booking.id);

  const cancelMut = useCancelBookingItem();
  const rescheduleMut = useRescheduleBookingItem();
  const closeMut = useCloseBookingItem();
  const sendMut = useSendBookingDetails();
  const agencyStatusMut = useUpdateAgencyItemStatus();
  const openChat = useBookingChatStore((s) => s.open);

  const [dialog, setDialog] = useState<null | "reschedule" | "close" | "cancel" | "decline">(null);
  const [fromDate, setFromDate] = useState(booking.start_date || "");
  const [toDate, setToDate] = useState(booking.end_date || "");
  const [otp, setOtp] = useState("");

  const handle = (id: ActionId) => {
    switch (id) {
      case "cancel":
        setDialog("cancel");
        return;
      case "accept":
        agencyStatusMut.mutate(
          { orderItemId, orderStatus: "accepted" },
          {
            onSuccess: () => toast.success("Job accepted"),
            onError: (e) => toast.error(errMsg(e, "Failed to accept")),
          }
        );
        return;
      case "decline":
        setDialog("decline");
        return;
      case "remind":
        sendMut.mutate(
          { orderItemId, subject: "Booking Reminder", message: "This is a reminder for your booking." },
          {
            onSuccess: () => toast.success("Reminder sent"),
            onError: (e) => toast.error(errMsg(e, "Failed to send reminder")),
          }
        );
        return;
      case "reschedule":
        setFromDate(booking.start_date || "");
        setToDate(booking.end_date || "");
        setDialog("reschedule");
        return;
      case "msg":
        if (!booking.resource_id) {
          toast.error("No contact linked to this booking to message.");
          return;
        }
        openChat({
          userId: booking.resource_id,
          name: booking.resource_name,
          userType: booking.type,
          // Jobs: resource_id is already the producer/client's auth user id.
          preResolved: variant === "jobs",
        });
        return;
      case "close":
        setOtp("");
        setDialog("close");
        return;
      case "gen":
        // No backend "generate invoice" action - invoices are auto-generated.
        toast("Invoices are auto-generated after payment.");
        return;
    }
  };

  const submitReschedule = () => {
    rescheduleMut.mutate(
      { orderItemId, dates: { from_date: fromDate || undefined, to_date: toDate || undefined } },
      {
        onSuccess: () => {
          toast.success("Booking rescheduled");
          setDialog(null);
        },
        onError: (e) => toast.error(errMsg(e, "Failed to reschedule")),
      }
    );
  };

  const submitClose = () => {
    closeMut.mutate(
      { orderItemId, otp },
      {
        onSuccess: () => {
          toast.success("Booking closed successfully");
          setDialog(null);
        },
        onError: (e) => toast.error(errMsg(e, "Invalid OTP")),
      }
    );
  };

  const busy = (id: ActionId) =>
    (id === "cancel" && cancelMut.isPending) ||
    (id === "remind" && sendMut.isPending) ||
    (id === "accept" && agencyStatusMut.isPending);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {actions.map((a) => {
          const Icon = a.icon;
          const tone = a.tone ?? "neutral";
          if (tone === "greenFilled") {
            return (
              <Button
                key={a.id}
                size="sm"
                className="gap-1.5 bg-green-600 text-white hover:bg-green-700"
                disabled={busy(a.id)}
                onClick={() => handle(a.id)}
              >
                {busy(a.id) ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
                {a.label}
              </Button>
            );
          }
          return (
            <Button
              key={a.id}
              variant="outline"
              size="sm"
              className={`gap-1.5 ${OUTLINE_TONE[tone]}`}
              disabled={busy(a.id)}
              onClick={() => handle(a.id)}
            >
              {busy(a.id) ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
              {a.label}
            </Button>
          );
        })}
        {/* View Details pinned right - bold text link (design). */}
        {!hideViewDetails && (
          <button
            type="button"
            onClick={() =>
              // Producer detail keys on the order id; jobs detail keys on the
              // order-item id (that endpoint carries the full item detail).
              router.push(
                `/booking/order/${variant === "jobs" ? booking.id : booking.order_id ?? booking.id}?role=${variant}`
              )
            }
            className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-[#202224] hover:text-black"
          >
            View Details
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Reschedule */}
      <Dialog open={dialog === "reschedule"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Booking</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500">From</label>
              <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">To</label>
              <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="mt-1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant="brand" onClick={submitReschedule} disabled={rescheduleMut.isPending || (!fromDate && !toDate)}>
              {rescheduleMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Reschedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close Booking (completion OTP) */}
      <Dialog open={dialog === "close"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Close Booking</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500">
            Enter the 6-digit Close OTP the talent/vendor shares after the service.
          </p>
          <Input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="Enter 6-digit OTP"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={submitClose}
              disabled={otp.length !== 6 || closeMut.isPending}
            >
              {closeMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Close Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Booking - design-system confirmation (danger) */}
      <ConfirmationModal
        isOpen={dialog === "cancel"}
        onClose={() => setDialog(null)}
        onConfirm={async () => {
          await cancelMut.mutateAsync({ orderItemId });
          toast.success("Booking cancelled");
          setDialog(null);
        }}
        variant="danger"
        title="Cancel this booking?"
        message={`This cancels the booking${booking.resource_name ? ` for ${booking.resource_name}` : ""}. This can't be undone.`}
        confirmText="Cancel Booking"
        cancelText="Keep Booking"
        isLoading={cancelMut.isPending}
      />

      {/* Decline job - non-producer confirmation (danger) */}
      <ConfirmationModal
        isOpen={dialog === "decline"}
        onClose={() => setDialog(null)}
        onConfirm={async () => {
          await agencyStatusMut.mutateAsync({ orderItemId, orderStatus: "rejected" });
          toast.success("Job declined");
          setDialog(null);
        }}
        variant="danger"
        title="Decline this job?"
        message="The producer will be notified that you've declined this booking."
        confirmText="Decline Job"
        cancelText="Go Back"
        isLoading={agencyStatusMut.isPending}
      />
    </>
  );
}
