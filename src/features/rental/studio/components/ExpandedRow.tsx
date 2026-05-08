import { Separator } from "@/components/ui/seperator";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Phone,
  RefreshCw,
  Send,
  Timer,
  User,
  XCircle,
} from "lucide-react";
import { Booking, BookingStatus, PaymentStatus } from "../types/addStudio";
import { Calendar } from "@/features/cast-crew/components/Settings/settings/profile/DateField";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Dispatch, SetStateAction } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ExpandedRowProps {
  booking: Booking;
  formattedDate: string;
  payConf: { className: string };
  onStatusChange: (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
  ) => void;
  setCancelDialogOpen: Dispatch<SetStateAction<boolean>>;
}

export const ExpandedRow = ({
  booking,
  formattedDate,
  payConf,
  onStatusChange,
  setCancelDialogOpen,
}: ExpandedRowProps) => {
  return (
    <div className="px-3 pb-3 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
      <Separator />

      {/* Detail Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2.5">
          <div className="flex items-start gap-2">
            <User className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] text-zinc-400">Client</p>
              <p
                className="text-[12px] text-zinc-800"
                style={{ fontWeight: 500 }}
              >
                {booking.clientName}
              </p>
              <p className="text-[11px] text-zinc-500">
                {booking.clientCompany}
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
              <p className="text-[12px] text-zinc-700">{booking.clientPhone}</p>
            </div>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="flex items-start gap-2">
            <Calendar className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] text-zinc-400">Schedule</p>
              <p
                className="text-[12px] text-zinc-800"
                style={{ fontWeight: 500 }}
              >
                {formattedDate}
              </p>
              <p className="text-[11px] text-zinc-500">
                {booking.startTime} – {booking.endTime} ({booking.duration})
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CreditCard className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] text-zinc-400">Payment</p>
              <p
                className="text-[12px] text-zinc-800"
                style={{ fontWeight: 500 }}
              >
                {booking.amount}
              </p>
              <Badge
                variant="outline"
                className={cn(
                  "text-[9px] px-1.5 py-0 mt-0.5",
                  payConf.className,
                )}
              >
                {booking.paymentStatus}
              </Badge>
            </div>
          </div>
          {booking.engineer && (
            <div className="flex items-start gap-2">
              <Building2 className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-zinc-400">Assigned Engineer</p>
                <p className="text-[12px] text-zinc-700">{booking.engineer}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {booking.notes && (
        <div className="bg-zinc-50 rounded-lg p-2.5">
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
      <div className="flex items-center gap-2 pt-1">
        {booking.status === "Pending" && (
          <>
            <Button
              size="sm"
              className="h-7 text-[11px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
              onClick={() => {
                onStatusChange(booking.id, "Confirmed");
                toast.success("Booking confirmed", {
                  description: `${booking.clientName}'s session on ${formattedDate}`,
                });
              }}
            >
              <CheckCircle2 className="h-3 w-3" />
              Confirm
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-[11px] gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={() => setCancelDialogOpen(true)}
            >
              <XCircle className="h-3 w-3" />
              Decline
            </Button>
          </>
        )}
        {booking.status === "Confirmed" && (
          <>
            <Button
              size="sm"
              className="h-7 text-[11px] gap-1.5 bg-violet-600 hover:bg-violet-700"
              onClick={() => {
                onStatusChange(booking.id, "In Progress");
                toast.success("Session started", {
                  description: `${booking.clientName}'s session is now in progress`,
                });
              }}
            >
              <Timer className="h-3 w-3" />
              Start Session
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-[11px] gap-1.5"
              onClick={() =>
                toast.info("Reschedule", {
                  description: "Reschedule feature coming soon",
                })
              }
            >
              <RefreshCw className="h-3 w-3" />
              Reschedule
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-[11px] gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={() => setCancelDialogOpen(true)}
            >
              <XCircle className="h-3 w-3" />
              Cancel
            </Button>
          </>
        )}
        {booking.status === "In Progress" && (
          <Button
            size="sm"
            className="h-7 text-[11px] gap-1.5 bg-emerald-600 hover:bg-emerald-700"
            onClick={() => {
              onStatusChange(booking.id, "Completed", "Paid");
              toast.success("Session completed", {
                description: `${booking.clientName}'s session marked as complete`,
              });
            }}
          >
            <CheckCircle2 className="h-3 w-3" />
            Mark Complete
          </Button>
        )}
        {(booking.status === "Completed" || booking.status === "Cancelled") && (
          <span className="text-[11px] text-zinc-400 italic">
            {booking.status === "Completed"
              ? "Session completed"
              : "Booking was cancelled"}{" "}
            &middot; {booking.createdAt}
          </span>
        )}

        {/* Quick actions dropdown */}
        <div className="ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-3.5 w-3.5 text-zinc-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer"
                onClick={() => {
                  navigator.clipboard.writeText(booking.id);
                  toast.success("Booking ID copied", {
                    description: booking.id,
                  });
                }}
              >
                <FileText className="h-3.5 w-3.5 text-zinc-500" />
                Copy Booking ID
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer"
                onClick={() =>
                  toast.info("Send reminder", {
                    description: `Email reminder sent to ${booking.clientEmail}`,
                  })
                }
              >
                <Send className="h-3.5 w-3.5 text-zinc-500" />
                Send Reminder
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer"
                onClick={() =>
                  toast.info("Invoice", {
                    description: `Invoice generated for ${booking.amount}`,
                  })
                }
              >
                <Download className="h-3.5 w-3.5 text-zinc-500" />
                Download Invoice
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer"
                onClick={() =>
                  toast.info("Message", {
                    description: `Opening chat with ${booking.clientName}`,
                  })
                }
              >
                <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
                Message Client
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};
