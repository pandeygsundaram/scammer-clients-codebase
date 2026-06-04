import { useState } from "react";
import { ProducerBooking } from "../types";
import { AlertCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CancelModal({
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
