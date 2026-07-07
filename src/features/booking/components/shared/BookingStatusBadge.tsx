import { Badge } from "@/components/ui/badge";
import type { BookingStatus, PayMode } from "../../lib/utils/types";

// Status pill palette (design legend, image 7). Confirmed = filled green,
// Completed = green outline, so they read differently at a glance.
const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-600 border-amber-100",
  confirmed: "bg-green-50 text-green-600 border-green-100",
  in_progress: "bg-violet-50 text-violet-600 border-violet-100",
  completed: "bg-white text-green-600 border-green-300",
  cancelled: "bg-red-50 text-red-500 border-red-100",
  declined: "bg-gray-100 text-gray-500 border-gray-200",
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  declined: "Declined",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge className={STATUS_STYLES[status]}>{STATUS_LABEL[status]}</Badge>;
}

/** Blue "Online / Offline Payment" pill (image 7). */
export function PaymentTypeBadge({ mode }: { mode: PayMode }) {
  return (
    <Badge className="border-blue-100 bg-blue-50 text-blue-600">
      {mode === "online" ? "Online Payment" : "Offline Payment"}
    </Badge>
  );
}
