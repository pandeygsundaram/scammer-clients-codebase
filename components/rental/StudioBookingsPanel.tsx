"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Search,
  Calendar,
  Clock,
  IndianRupee,
  User,
  Phone,
  Mail,
  Building2,
  FileText,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  CalendarCheck,
  CalendarX,
  RefreshCw,
  Filter,
  ArrowUpDown,
  TrendingUp,
  BarChart3,
  Percent,
  MapPin,
  Mic2,
  Video,
  Monitor,
  Download,
  MoreHorizontal,
  CreditCard,
  Send,
  MessageSquare,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// ── Types ──────────────────────────────────────────────────

type BookingStatus =
  | "Confirmed"
  | "Pending"
  | "Completed"
  | "Cancelled"
  | "In Progress";
type PaymentStatus = "Paid" | "Pending" | "Partial" | "Refunded";

interface Booking {
  id: string;
  studioId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany: string;
  projectName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  amount: string;
  amountNum: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes: string;
  createdAt: string;
  engineer?: string;
}

interface StudioInfo {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  image: string;
  ratePerHour: string;
}

// ── Status Config ──────────────────────────────────────────

const bookingStatusConfig: Record<
  BookingStatus,
  { className: string; dot: string; icon: React.ElementType }
> = {
  Confirmed: {
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    icon: CheckCircle2,
  },
  Pending: {
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    icon: AlertCircle,
  },
  "In Progress": {
    className: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
    icon: Timer,
  },
  Completed: {
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: CheckCircle2,
  },
  Cancelled: {
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    icon: XCircle,
  },
};

const paymentStatusConfig: Record<PaymentStatus, { className: string }> = {
  Paid: { className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  Pending: { className: "bg-amber-50 text-amber-700 border-amber-200" },
  Partial: { className: "bg-sky-50 text-sky-700 border-sky-200" },
  Refunded: { className: "bg-zinc-50 text-zinc-500 border-zinc-200" },
};

const typeIcons: Record<string, React.ElementType> = {
  Audio: Mic2,
  Video: Video,
  "VFX & CG": Monitor,
};

// ── Mock Bookings Generator ────────────────────────────────

function generateMockBookings(studioId: string): Booking[] {
  const clients = [
    {
      name: "Rahul Verma",
      email: "rahul@sonicsphere.in",
      phone: "+91 98765 43210",
      company: "Sonic Sphere Productions",
      project: "Album Mastering — Midnight Echoes",
    },
    {
      name: "Priya Deshmukh",
      email: "priya@vizcraft.co",
      phone: "+91 87654 32109",
      company: "VizCraft Studios",
      project: "TV Commercial — Tata Motors",
    },
    {
      name: "Arjun Mehta",
      email: "arjun@cinelux.in",
      phone: "+91 76543 21098",
      company: "CineLux Films",
      project: "Feature Film Post — Dharavi Dreams",
    },
    {
      name: "Sneha Iyer",
      email: "sneha@audiomint.com",
      phone: "+91 65432 10987",
      company: "AudioMint",
      project: "Podcast Recording — Tech Untold S3",
    },
    {
      name: "Vikram Singh",
      email: "vikram@pixelforge.co",
      phone: "+91 54321 09876",
      company: "PixelForge VFX",
      project: "VFX Compositing — Mythic Wars",
    },
    {
      name: "Ananya Das",
      email: "ananya@storyarc.in",
      phone: "+91 43210 98765",
      company: "StoryArc Media",
      project: "Documentary Score — Ganges Rising",
    },
    {
      name: "Kabir Joshi",
      email: "kabir@beatlab.in",
      phone: "+91 32109 87654",
      company: "BeatLab Records",
      project: "Hip-Hop EP — Street Cipher",
    },
    {
      name: "Meera Patel",
      email: "meera@adwave.co",
      phone: "+91 21098 76543",
      company: "AdWave Digital",
      project: "Radio Jingle — Flipkart Diwali",
    },
    {
      name: "Rohan Kapoor",
      email: "rohan@skyline.film",
      phone: "+91 10987 65432",
      company: "Skyline Productions",
      project: "Web Series ADR — Broken Silence",
    },
    {
      name: "Divya Sharma",
      email: "divya@harmonic.in",
      phone: "+91 99887 76655",
      company: "Harmonic Audio",
      project: "Audiobook — The Last Monsoon",
    },
  ];

  const engineers = [
    "Sanjay K.",
    "Ritika M.",
    "Farhan A.",
    "Kavitha S.",
    "Aditya R.",
  ];

  const statuses: BookingStatus[] = [
    "Confirmed",
    "Pending",
    "Completed",
    "Cancelled",
    "In Progress",
  ];
  const payStatuses: PaymentStatus[] = [
    "Paid",
    "Pending",
    "Partial",
    "Refunded",
  ];

  const dates = [
    "2026-02-03",
    "2026-02-05",
    "2026-02-07",
    "2026-02-08",
    "2026-02-10",
    "2026-02-11",
    "2026-02-12",
    "2026-02-14",
    "2026-02-16",
    "2026-02-18",
    "2026-02-20",
    "2026-02-22",
    "2026-02-24",
  ];

  const timeSlots = [
    { start: "09:00 AM", end: "12:00 PM", dur: "3 hrs" },
    { start: "10:00 AM", end: "02:00 PM", dur: "4 hrs" },
    { start: "01:00 PM", end: "05:00 PM", dur: "4 hrs" },
    { start: "02:00 PM", end: "06:00 PM", dur: "4 hrs" },
    { start: "06:00 PM", end: "10:00 PM", dur: "4 hrs" },
    { start: "09:00 AM", end: "06:00 PM", dur: "9 hrs" },
    { start: "10:00 AM", end: "01:00 PM", dur: "3 hrs" },
    { start: "03:00 PM", end: "08:00 PM", dur: "5 hrs" },
  ];

  const amounts = [
    3500, 7000, 10500, 14000, 15000, 28000, 31500, 45000, 60000, 80000,
  ];

  const notes = [
    "Client requested additional vocal booth setup. Engineer Sanjay confirmed.",
    "Full-day block with catering included. Priority client — handle with care.",
    "Rescheduled from Feb 1. Client needs Dolby Atmos room specifically.",
    "First-time client. Referred by Priya Deshmukh. Offer 10% introductory discount.",
    "Recurring weekly session. Auto-renews until March end.",
    "Late cancellation — 50% cancellation fee applied per policy.",
    "Equipment rental add-on: Neumann U87 + Apollo Twin. Added to invoice.",
    "Post-production mixing session. Client bringing external hard drive with stems.",
    "Live recording session. 6-piece band. Additional mics reserved.",
    "",
  ];

  // Generate deterministic bookings based on studioId hash
  const seed = studioId
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const count = 8 + (seed % 5); // 8–12 bookings per studio

  return Array.from({ length: count }, (_, i) => {
    const idx = (seed + i * 7) % clients.length;
    const client = clients[idx];
    const timeSlot = timeSlots[(seed + i * 3) % timeSlots.length];
    const status =
      i === 0
        ? "In Progress"
        : i < 3
          ? "Confirmed"
          : statuses[(seed + i * 5) % statuses.length];
    const payStat =
      status === "Cancelled"
        ? "Refunded"
        : status === "Completed"
          ? "Paid"
          : payStatuses[(seed + i * 2) % payStatuses.length];
    const amt = amounts[(seed + i * 4) % amounts.length];

    return {
      id: `BKG-${studioId.replace("STD-", "")}${String(i + 1).padStart(2, "0")}`,
      studioId,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientCompany: client.company,
      projectName: client.project,
      date: dates[i % dates.length],
      startTime: timeSlot.start,
      endTime: timeSlot.end,
      duration: timeSlot.dur,
      amount: `₹${amt.toLocaleString("en-IN")}`,
      amountNum: amt,
      status,
      paymentStatus: payStat,
      notes: notes[(seed + i) % notes.length],
      createdAt: `2026-01-${String(15 + (i % 15)).padStart(2, "0")}`,
      engineer: engineers[(seed + i) % engineers.length],
    };
  });
}

// ── Booking Row Component ──────────────────────────────────

function BookingRow({
  booking,
  isExpanded,
  onToggle,
  onStatusChange,
}: {
  booking: Booking;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
  ) => void;
}) {
  const conf = bookingStatusConfig[booking.status];
  const payConf = paymentStatusConfig[booking.paymentStatus];
  const StatusIcon = conf.icon;
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const formattedDate = new Date(booking.date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const isPast =
    booking.status === "Completed" || booking.status === "Cancelled";

  return (
    <>
      <div
        className={cn(
          "border rounded-xl transition-all duration-200 overflow-hidden",
          isExpanded
            ? "border-[#007FFF]/30 shadow-sm bg-white"
            : "border-zinc-200/80 hover:border-zinc-300 bg-white hover:shadow-sm",
          isPast && !isExpanded && "opacity-75",
        )}
      >
        {/* Summary Row */}
        <button
          className="w-full flex items-center gap-3 p-3 text-left cursor-pointer"
          onClick={onToggle}
        >
          {/* Date Block */}
          <div
            className={cn(
              "h-11 w-14 rounded-lg flex flex-col items-center justify-center shrink-0 text-center",
              booking.status === "In Progress"
                ? "bg-violet-50"
                : booking.status === "Cancelled"
                  ? "bg-red-50"
                  : "bg-zinc-50",
            )}
          >
            <span className="text-[10px] text-zinc-400 leading-tight">
              {new Date(booking.date).toLocaleDateString("en-IN", {
                weekday: "short",
              })}
            </span>
            <span
              className="text-[16px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {new Date(booking.date).getDate()}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="text-[13px] text-zinc-900 truncate"
                style={{ fontWeight: 600 }}
              >
                {booking.clientName}
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[9px] px-1.5 py-0 font-medium shrink-0",
                  conf.className,
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full mr-1 shrink-0",
                    conf.dot,
                  )}
                />
                {booking.status}
              </Badge>
            </div>
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              {booking.projectName}
            </p>
          </div>

          {/* Time */}
          <div className="hidden sm:block text-right shrink-0">
            <p
              className="text-[12px] text-zinc-700"
              style={{ fontWeight: 500 }}
            >
              {booking.startTime} – {booking.endTime}
            </p>
            <p className="text-[10px] text-zinc-400">{booking.duration}</p>
          </div>

          {/* Amount */}
          <div className="text-right shrink-0 w-[70px]">
            <p
              className="text-[13px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {booking.amount}
            </p>
            <Badge
              variant="outline"
              className={cn(
                "text-[9px] px-1.5 py-0 font-medium",
                payConf.className,
              )}
            >
              {booking.paymentStatus}
            </Badge>
          </div>

          {/* Expand Chevron */}
          <div className="shrink-0">
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </div>
        </button>

        {/* Expanded Detail */}
        {isExpanded && (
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
                    <p className="text-[12px] text-zinc-700">
                      {booking.clientPhone}
                    </p>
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
                      {booking.startTime} – {booking.endTime} (
                      {booking.duration})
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
                      <p className="text-[11px] text-zinc-400">
                        Assigned Engineer
                      </p>
                      <p className="text-[12px] text-zinc-700">
                        {booking.engineer}
                      </p>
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
              {(booking.status === "Completed" ||
                booking.status === "Cancelled") && (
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
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[16px]">
              Cancel this booking?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px]">
              This will cancel{" "}
              <span className="font-medium text-zinc-700">
                {booking.clientName}
              </span>
              's session on{" "}
              <span className="font-medium text-zinc-700">{formattedDate}</span>{" "}
              ({booking.startTime} – {booking.endTime}). The client will be
              notified and any payment will be processed for refund per your
              cancellation policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-[12px] h-8">
              Keep Booking
            </AlertDialogCancel>
            <AlertDialogAction
              className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                onStatusChange(booking.id, "Cancelled", "Refunded");
                toast.success("Booking cancelled", {
                  description: `${booking.clientName}'s session has been cancelled and refund initiated`,
                });
              }}
            >
              Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ── Panel Component ────────────────────────────────────────

interface StudioBookingsPanelProps {
  open: boolean;
  onClose: () => void;
  studio: StudioInfo | null;
}

export function StudioBookingsPanel({
  open,
  onClose,
  studio,
}: StudioBookingsPanelProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "date-asc" | "date-desc" | "amount-desc" | "amount-asc"
  >("date-asc");
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(
    null,
  );

  // Generate bookings when studio changes
  React.useEffect(() => {
    if (studio) {
      setBookings(generateMockBookings(studio.id));
      setExpandedBookingId(null);
      setSearchQuery("");
      setStatusFilter("all");
    }
  }, [studio?.id]);

  // Stats
  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "In Progress",
    ).length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    const cancelled = bookings.filter((b) => b.status === "Cancelled").length;
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const revenue = bookings
      .filter((b) => b.status !== "Cancelled")
      .reduce((sum, b) => sum + b.amountNum, 0);
    const completionRate =
      total > 0 ? Math.round(((completed + confirmed) / total) * 100) : 0;

    return {
      total,
      confirmed,
      completed,
      cancelled,
      pending,
      revenue,
      completionRate,
    };
  }, [bookings]);

  // Filtered + sorted bookings
  const filteredBookings = useMemo(() => {
    let result = bookings.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      const matchesSearch =
        searchQuery === "" ||
        b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "date-desc":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "amount-desc":
          return b.amountNum - a.amountNum;
        case "amount-asc":
          return a.amountNum - b.amountNum;
        default:
          return 0;
      }
    });

    return result;
  }, [bookings, statusFilter, searchQuery, sortBy]);

  // Status counts for filter tabs
  const statusCounts = useMemo(
    () => ({
      all: bookings.length,
      Pending: bookings.filter((b) => b.status === "Pending").length,
      Confirmed: bookings.filter((b) => b.status === "Confirmed").length,
      "In Progress": bookings.filter((b) => b.status === "In Progress").length,
      Completed: bookings.filter((b) => b.status === "Completed").length,
      Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
    }),
    [bookings],
  );

  // Handle booking status change
  const handleBookingStatusChange = (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status, paymentStatus: paymentStatus ?? b.paymentStatus }
          : b,
      ),
    );
  };

  const TypeIcon = studio ? typeIcons[studio.type] || Mic2 : Mic2;

  if (!open || !studio) return null;

  return (
    <div
      className="fixed right-0 top-0 bottom-0 z-[100] w-full max-w-[680px] bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.12)] flex flex-col animate-in slide-in-from-right duration-300"
      style={{ contain: "layout style paint" }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* ─── Header ──────────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Studio Thumbnail */}
            <div className="h-10 w-14 rounded-lg overflow-hidden shrink-0 relative">
              <img
                src={studio.image}
                alt={studio.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className="text-[16px] text-zinc-900"
                  style={{ fontWeight: 600 }}
                >
                  Bookings
                </h2>
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 font-medium bg-[#007FFF]/10 text-[#007FFF] border-[#007FFF]/20"
                >
                  <TypeIcon className="h-2.5 w-2.5 mr-1" />
                  {studio.type}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[12px] text-zinc-500">{studio.name}</span>
                <span className="text-zinc-300">&middot;</span>
                <span className="text-[11px] text-zinc-400">{studio.id}</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
          >
            <X className="h-4 w-4 text-zinc-500" />
          </Button>
        </div>
      </div>

      {/* ─── Stats Strip ─────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-3 shrink-0">
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-zinc-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-zinc-400"
              style={{ fontWeight: 500 }}
            >
              Total
            </p>
            <p
              className="text-[18px] text-zinc-800"
              style={{ fontWeight: 700 }}
            >
              {stats.total}
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-blue-500"
              style={{ fontWeight: 500 }}
            >
              Active
            </p>
            <p
              className="text-[18px] text-blue-700"
              style={{ fontWeight: 700 }}
            >
              {stats.confirmed + stats.pending}
            </p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-emerald-500"
              style={{ fontWeight: 500 }}
            >
              Revenue
            </p>
            <p
              className="text-[16px] text-emerald-700"
              style={{ fontWeight: 700 }}
            >
              ₹{(stats.revenue / 1000).toFixed(0)}K
            </p>
          </div>
          <div className="bg-violet-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-violet-500"
              style={{ fontWeight: 500 }}
            >
              Success
            </p>
            <p
              className="text-[18px] text-violet-700"
              style={{ fontWeight: 700 }}
            >
              {stats.completionRate}%
            </p>
          </div>
        </div>
      </div>

      {/* ─── Filter Bar ──────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-3 space-y-2.5 shrink-0">
        {/* Search + Sort */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              placeholder="Search by client, project, or booking ID..."
              className="h-8 pl-8 text-[12px] rounded-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as typeof sortBy)}
          >
            <SelectTrigger className="h-8 w-[140px] text-[11px] rounded-lg shrink-0">
              <ArrowUpDown className="h-3 w-3 mr-1 text-zinc-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[200]">
              <SelectItem value="date-asc" className="text-[12px]">
                Date (earliest)
              </SelectItem>
              <SelectItem value="date-desc" className="text-[12px]">
                Date (latest)
              </SelectItem>
              <SelectItem value="amount-desc" className="text-[12px]">
                Amount (high)
              </SelectItem>
              <SelectItem value="amount-asc" className="text-[12px]">
                Amount (low)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              "all",
              "Pending",
              "Confirmed",
              "In Progress",
              "Completed",
              "Cancelled",
            ] as const
          ).map((tab) => {
            const count = statusCounts[tab];
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full transition-colors border",
                  isActive
                    ? "bg-[#007FFF] text-white border-[#007FFF]"
                    : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-700",
                )}
                onClick={() => setStatusFilter(tab)}
              >
                {tab === "all" ? "All" : tab}
                <span
                  className={cn(
                    "ml-1",
                    isActive ? "text-white/70" : "text-zinc-400",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Booking List ────────────────────────────────── */}
      <ScrollArea className="flex-1">
        <div className="px-5 py-3 space-y-2">
          {filteredBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <CalendarX className="h-5 w-5 text-zinc-400" />
              </div>
              <h3
                className="text-[14px] text-zinc-700"
                style={{ fontWeight: 600 }}
              >
                No bookings found
              </h3>
              <p className="text-[12px] text-zinc-400 mt-1 max-w-[240px]">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : `No bookings have been made for ${studio.name} yet`}
              </p>
              {(searchQuery || statusFilter !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 h-7 text-[11px]"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Results count */}
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] text-zinc-400">
                  {filteredBookings.length} booking
                  {filteredBookings.length !== 1 ? "s" : ""}
                  {statusFilter !== "all" && ` · ${statusFilter}`}
                </span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] gap-1 text-zinc-400 hover:text-zinc-600 px-2"
                      onClick={() =>
                        toast.info("Export", {
                          description: "CSV export for bookings — coming soon",
                        })
                      }
                    >
                      <Download className="h-3 w-3" />
                      Export
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-[11px]">Export bookings as CSV</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Booking Rows */}
              {filteredBookings.map((booking) => (
                <BookingRow
                  key={booking.id}
                  booking={booking}
                  isExpanded={expandedBookingId === booking.id}
                  onToggle={() =>
                    setExpandedBookingId((prev) =>
                      prev === booking.id ? null : booking.id,
                    )
                  }
                  onStatusChange={handleBookingStatusChange}
                />
              ))}
            </>
          )}
        </div>
      </ScrollArea>

      {/* ─── Bottom Bar ──────────────────────────────────── */}
      <div className="border-t border-zinc-200/80 px-5 py-3 shrink-0 bg-zinc-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 mr-1" />
              Pending:{" "}
              <span className="font-medium text-zinc-600">{stats.pending}</span>
            </span>
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500 mr-1" />
              Confirmed:{" "}
              <span className="font-medium text-zinc-600">
                {stats.confirmed}
              </span>
            </span>
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" />
              Completed:{" "}
              <span className="font-medium text-zinc-600">
                {stats.completed}
              </span>
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
