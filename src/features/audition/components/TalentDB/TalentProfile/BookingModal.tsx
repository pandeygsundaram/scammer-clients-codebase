"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle2,
  Wallet,
  CreditCard,
  Building2,
  QrCode,
  ShieldCheck,
  ArrowRight,
  Star,
  MapPin,
  X,
  Share2,
  LayoutDashboard,
  Timer,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  PlusCircle,
  Sun,
  CloudSun,
  Moon,
  Sunrise,
} from "lucide-react";
import { format, addDays, differenceInDays, isSameDay, isBefore, startOfToday } from "date-fns";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import Image from "next/image";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import { useAuditionStore } from "@/store/useAuditionStore";
import AddLocationDialog, { type LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";

/** A shoot location - either an existing one (has `id`) or a newly added one. */
type BookingLocation = {
  id?: string;
  name: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
  link?: string;
};

const EMPTY_LOCATION_DRAFT: LocationDraft = { name: "", area: "", city: "", state: "", pincode: "", link: "" };

type Step = "selection" | "payment" | "verify" | "success";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: any;
  bookingType: "daily" | "monthly" | "project";
  rateData: any;
}

const SHIFTS = [
  { id: "regular", label: "Regular", time: "07AM - 06PM", hours: "11 hrs", from_time: "07:00", to_time: "18:00" },
  { id: "afternoon", label: "Afternoon", time: "02PM - 10PM", hours: "8 hrs", from_time: "14:00", to_time: "22:00" },
  { id: "night", label: "Night", time: "07PM - 02AM", hours: "7 hrs", from_time: "19:00", to_time: "02:00" },
  { id: "early_morning", label: "Early Morning", time: "04AM - 10AM", hours: "6 hrs", from_time: "04:00", to_time: "10:00" },
];

const getShiftColor = (id: string) => {
  switch (id) {
    case "regular": return "text-amber-500";
    case "afternoon": return "text-orange-400";
    case "night": return "text-indigo-500";
    case "early_morning": return "text-teal-500";
    case "custom": return "text-zinc-400";
    default: return "text-zinc-400";
  }
};

/** A selectable call sheet - either fetched from BE (`existing`, has `id`) or a
 *  user-created custom one (`is_custom`, sent as a new call sheet). */
type CallSheetOption = {
  id?: string;
  existing?: boolean;
  is_custom?: boolean;
  label: string;
  time: string;
  from_time: string;
  to_time: string;
  hours?: string;
};

// "07:00" -> "07AM", "18:00" -> "06PM", "10:10" -> "10:10AM".
const fmtTime = (t?: string) => {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}${m ? ":" + String(m).padStart(2, "0") : ""}${ampm}`;
};

// "07:00" -> "07:00 AM", "20:00" -> "08:00 PM".
const fmtTimeFull = (t?: string) => {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

const optionKeywords = (opt: CallSheetOption) => `${opt.id ?? ""} ${opt.label ?? ""}`.toLowerCase();

const iconForOption = (opt: CallSheetOption) => {
  if (opt.is_custom) return Pencil;
  const k = optionKeywords(opt);
  if (k.includes("afternoon")) return CloudSun;
  if (k.includes("night")) return Moon;
  if (k.includes("early") || k.includes("morning")) return Sunrise;
  return Sun;
};

const colorForOption = (opt: CallSheetOption) => {
  if (opt.is_custom) return "text-zinc-400";
  const k = optionKeywords(opt);
  if (k.includes("afternoon")) return "text-orange-400";
  if (k.includes("night")) return "text-indigo-500";
  if (k.includes("early") || k.includes("morning")) return "text-teal-500";
  if (k.includes("regular") || k.includes("day")) return "text-amber-500";
  return "text-amber-500";
};

const optionKey = (opt: CallSheetOption) => opt.id ?? opt.label;

export default function BookingModal({
  isOpen,
  onClose,
  userData,
  bookingType,
  rateData,
}: BookingModalProps) {
  const [step, setStep] = useState<Step>("selection");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 3),
  });
  // Call sheets: fetched from BE (/api/call-sheet/); fall back to presets.
  const [callSheetOptions, setCallSheetOptions] = useState<CallSheetOption[]>(SHIFTS);
  const [selectedShift, setSelectedShift] = useState<CallSheetOption>(SHIFTS[0]);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  // Custom call sheet editor (shown inline when "Custom" is picked).
  const [customEditing, setCustomEditing] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "studio">("online");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  // Full booking response (POST /api/ad-order/booking/) used to fill the
  // post-payment success / thank-you screen.
  const [bookingResult, setBookingResult] = useState<any>(null);
  // date (yyyy-MM-dd) -> availability status_code ("booked" | "tentative" | "unavailable" | ...)
  const [dateStatuses, setDateStatuses] = useState<Record<string, string>>({});
  const [fetchedEndDate, setFetchedEndDate] = useState<Date | null>(null);
  // Month count for the monthly booking mode (1 month = 30 days).
  const [monthCount, setMonthCount] = useState(1);
  // Shoot location: fetched existing options + the current selection.
  const [locations, setLocations] = useState<BookingLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<BookingLocation | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [draftLocation, setDraftLocation] = useState<BookingLocation | null>(null); // in-picker selection
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState<LocationDraft>(EMPTY_LOCATION_DRAFT);

  const { selectedMovie } = useAuditionStore();

  useEffect(() => {
    if (!isOpen) return;

    const fetchAvailability = async (startDate: Date, endDate: Date) => {
      try {
        const userId = userData?.user_account_id || userData?.id;
        if (!userId) return;

        const startStr = format(startDate, "yyyy-MM-dd");
        const endStr = format(endDate, "yyyy-MM-dd");
        const res: any = await apiClient.get(`/api/stripboard/user-list/?user=${userId}&start_date=${startStr}&end_date=${endStr}`);

        const rows = res?.data ?? res;
        if (Array.isArray(rows)) {
          const statuses: Record<string, string> = {};
          rows.forEach((item: any) => {
            const na = item?.non_availability;
            if (na && typeof na === "object") {
              Object.entries(na).forEach(([date, info]: [string, any]) => {
                // status_code: "booked" | "tentative" | "unavailable" | ...
                statuses[date] = (info?.events?.[0]?.status_code || "booked").toLowerCase();
              });
            }
          });
          setDateStatuses((prev) => ({ ...prev, ...statuses }));
        }
      } catch (err) {
        console.error("Failed to fetch availability:", err);
      }
    };

    const targetEndDate = dateRange?.to;
    const initialEndDate = addDays(startOfToday(), 60);

    if (!fetchedEndDate) {
      // Initial fetch
      fetchAvailability(startOfToday(), initialEndDate);
      setFetchedEndDate(initialEndDate);
    } else if (targetEndDate && isBefore(fetchedEndDate, targetEndDate)) {
      fetchAvailability(addDays(fetchedEndDate, 1), targetEndDate);
      setFetchedEndDate(targetEndDate);
    }
  }, [isOpen, dateRange?.to, fetchedEndDate, userData]);

  // Load the project's call sheets so the selector shows real options and we can
  // send the selected sheet's id in `call_sheets`.
  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    (async () => {
      try {
        const res: any = await apiClient.get("/api/call-sheet/");
        const raw = res?.data?.results ?? res?.results ?? res?.data ?? res;
        const list = Array.isArray(raw) ? raw : [];
        if (!mounted || list.length === 0) return;
        const opts: CallSheetOption[] = list.map((cs: any) => ({
          id: cs.id,
          existing: true,
          is_custom: !!cs.is_custom,
          label: cs.name || cs.code || "Call Sheet",
          from_time: cs.from_time || "",
          to_time: cs.to_time || "",
          time: `${fmtTime(cs.from_time)} - ${fmtTime(cs.to_time)}`,
        }));
        setCallSheetOptions(opts);
        // Default the selection to the first real call sheet (unless the user
        // already picked a custom one).
        setSelectedShift((prev) => (prev.is_custom ? prev : opts[0]));
      } catch (err) {
        console.error("Failed to fetch call sheets:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  // Load existing shoot locations so the producer can pick one (or add new).
  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;
    (async () => {
      try {
        const res: any = await apiClient.get("/api/breakdown/locations/");
        const raw = res?.data?.results ?? res?.results ?? res?.data ?? res;
        const list = Array.isArray(raw) ? raw : [];
        if (!mounted) return;
        setLocations(
          list.map((l: any) => ({
            id: l.id,
            name: l.name || l.set_name || "Location",
            area: l.address ?? "",
            city: l.city ?? "",
            state: l.state ?? "",
            pincode: l.pincode ?? "",
            link: l.google_map_url ?? "",
          }))
        );
      } catch (err) {
        console.error("Failed to fetch locations:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isOpen]);

  const locationSubtitle = (l: BookingLocation) =>
    [l.city, l.state].filter(Boolean).join(", ").toUpperCase();

  const openLocationPicker = () => {
    setDraftLocation(selectedLocation);
    setIsLocationModalOpen(true);
  };

  const saveLocationSelection = () => {
    setSelectedLocation(draftLocation);
    setIsLocationModalOpen(false);
  };

  const handleAddLocation = () => {
    if (!locationDraft.name.trim()) return;
    const created: BookingLocation = {
      name: locationDraft.name.trim(),
      area: locationDraft.area.trim(),
      city: locationDraft.city.trim(),
      state: locationDraft.state.trim(),
      pincode: locationDraft.pincode.trim(),
      link: locationDraft.link.trim(),
    };
    setLocations((prev) => [created, ...prev]);
    setDraftLocation(created);
    setLocationDraft(EMPTY_LOCATION_DRAFT);
    setIsAddLocationOpen(false);
  };

  // Reset the modal each time it opens, and prefill the calendar based on the
  // booking type so a previous selection never carries over.
  useEffect(() => {
    if (!isOpen) return;
    setStep("selection");
    setSelectedLocation(null);
    setMonthCount(1);
    setOtp(["", "", "", "", "", ""]);
    setCustomEditing(false);
    if (bookingType === "monthly") {
      setDateRange({ from: startOfToday(), to: addDays(startOfToday(), 29) });
    } else if (bookingType === "project") {
      setDateRange(undefined);
    } else {
      setDateRange({ from: startOfToday(), to: addDays(startOfToday(), 3) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, bookingType]);

  const duration = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return 0;
    return differenceInDays(dateRange.to, dateRange.from) + 1;
  }, [dateRange]);

  const pricing = useMemo(() => {
    const rate = rateData?.rate || rateData?.total || 0;
    const baseAmount =
      bookingType === "daily" ? rate * duration : bookingType === "monthly" ? rate * monthCount : rate;
    const gst = baseAmount * 0.18;
    const total = baseAmount + gst;
    const advance = total * 0.3;
    return {
      base: baseAmount,
      gst: gst,
      total: total,
      advance: advance,
      platformFee: 10,
    };
  }, [rateData, duration, bookingType, monthCount]);

  // --- Calendar availability (from /api/stripboard/user-list) ---
  const dfmt = (d: Date) => format(d, "yyyy-MM-dd");
  const isBookedOrUnavailable = (d: Date) => {
    const s = dateStatuses[dfmt(d)];
    return s === "booked" || s === "unavailable" || s === "on_leave";
  };
  const calendarDisabled = (date: Date) =>
    isBefore(date, startOfToday()) || date < new Date("1900-01-01") || isBookedOrUnavailable(date);
  const calendarModifiers = {
    booked: (d: Date) => dateStatuses[dfmt(d)] === "booked",
    tentative: (d: Date) => dateStatuses[dfmt(d)] === "tentative",
    onleave: (d: Date) => ["unavailable", "on_leave"].includes(dateStatuses[dfmt(d)]),
  };
  const calendarModifiersClassNames = {
    booked: "!text-red-400 line-through",
    tentative: "!text-orange-600",
    onleave: "!text-zinc-400 line-through",
  };

  const renderLegend = () => (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-[11px] font-normal tracking-wide text-zinc-700">
      <span className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-200" /> Available
      </span>
      <span className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full bg-blue-500" /> Selected
      </span>
      <span className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full border-2 border-red-300 flex items-center justify-center relative overflow-hidden">
          <span className="absolute w-[200%] h-[1.5px] bg-red-300 rotate-45" />
        </span>{" "}
        Booked
      </span>
      <span className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full bg-orange-500" /> Tentative
      </span>
      <span className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full bg-zinc-400" /> On Leave
      </span>
    </div>
  );

  // Monthly mode: 1 month = 30 days; the stepper drives the end date off `from`.
  const setMonths = (n: number) => {
    const clamped = Math.max(1, Math.min(12, n));
    setMonthCount(clamped);
    setDateRange((prev) => {
      const from = prev?.from ?? startOfToday();
      return { from, to: addDays(from, clamped * 30 - 1) };
    });
  };

  // Big duration indicator next to the call-sheet chip: Days (daily) or a Month
  // stepper (monthly). Project skips date selection entirely.
  const renderDurationDisplay = () =>
    bookingType === "monthly" ? (
      <div className="flex items-center gap-2 ml-1">
        <span className="text-[28px] font-semibold text-zinc-900 leading-none">{monthCount}</span>
        <div className="flex flex-col">
          <button type="button" onClick={() => setMonths(monthCount + 1)} className="p-0.5 text-zinc-400 hover:text-zinc-700">
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setMonths(monthCount - 1)} className="p-0.5 text-zinc-400 hover:text-zinc-700">
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="leading-tight">
          <div className="text-[13px] font-semibold text-zinc-700">Month</div>
          <div className="text-[10px] font-medium text-zinc-400">Tot {monthCount * 30} Days</div>
        </div>
      </div>
    ) : (
      <div className="flex items-baseline ml-1">
        <span className="text-[28px] font-semibold text-zinc-900 leading-none">{duration}</span>
        <span className="text-[12px] font-semibold text-zinc-400 ml-1 tracking-tight">Days</span>
      </div>
    );

  // Left panel on the payment step: schedule/session summary (image spec).
  // Booking-type-aware labels shared by the summary / session / verify / success
  // panels so nothing is hardcoded per step.
  const serviceLabel =
    bookingType === "project" ? "Complete Project" : bookingType === "monthly" ? "Monthly Hire" : "Daily Hire";
  // Project duration = the configured value on the rate/service (no hardcoded
  // fallback); empty when nothing is configured.
  const configuredProjectDays =
    rateData?.working_days ?? rateData?.duration ?? rateData?.total_days ?? rateData?.days ?? null;
  const durationText =
    bookingType === "project"
      ? configuredProjectDays != null
        ? `${configuredProjectDays} Working days`
        : ""
      : bookingType === "monthly"
      ? `${monthCount * 30} Working days`
      : `${duration} Working days`;
  const rateLabel =
    bookingType === "monthly"
      ? `Rate (${monthCount} ${monthCount === 1 ? "month" : "months"})`
      : bookingType === "project"
      ? "Project Rate"
      : `Rate (${duration} days)`;

  // Post-payment summary, sourced from the booking response with fallbacks.
  const successSummary = (() => {
    const b = bookingResult;
    const item = b?.items?.[0];
    const det = item?.detail?.details;
    const cs = det?.call_sheet_snapshot?.[0];
    const fromD = det?.from_date ? new Date(det.from_date) : dateRange?.from ?? null;
    const toD = det?.to_date ? new Date(det.to_date) : dateRange?.to ?? null;
    return {
      ref: b?.order_number ?? orderId ?? "-",
      status: (b?.order_status ?? "Confirmed") as string,
      name: det?.user_details?.screen_name ?? userData?.user?.full_name ?? userData?.screen_name ?? "",
      fromDate: fromD as Date | null,
      toDate: toD as Date | null,
      durationText: det?.duration != null ? `${det.duration} Production Days` : durationText,
      callSheetLabel: cs?.name ?? selectedShift.label,
      callSheetFrom: cs?.from_time ?? selectedShift.from_time,
      callSheetTo: cs?.to_time ?? selectedShift.to_time,
      total: b?.total_amount != null ? Number(b.total_amount) : pricing.total,
      paymentMethod: (b?.payment_method ?? (paymentMethod === "online" ? "Online" : "Offline")) as string,
      paymentStatus: (b?.payment_status ?? "") as string,
    };
  })();

  const renderSessionDetails = () => {
    const showSchedule = bookingType !== "project";
    const card = "bg-zinc-50/60 rounded-2xl p-4 flex items-start gap-4";
    const iconWrap = "w-10 h-10 rounded-full bg-white border border-zinc-100 flex items-center justify-center shrink-0";
    const cap = "text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1";

    return (
      <div className="space-y-4">
        <div>
          <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Schedule Summary</div>
          <h3 className="text-lg font-bold text-zinc-900">Session Details</h3>
        </div>
        <div className="space-y-3">
          <div className={card}>
            <div className={iconWrap}>
              <CalendarIcon className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <div className={cap}>Selected Service</div>
              <div className="text-[15px] font-semibold text-zinc-900">{serviceLabel}</div>
            </div>
          </div>

          {showSchedule && (
            <>
              <div className={card}>
                <div className={iconWrap}>
                  <CalendarIcon className="w-5 h-5 text-zinc-400" />
                </div>
                <div>
                  <div className={cap}>Selected Dates</div>
                  <div className="text-[15px] font-semibold text-zinc-900">
                    {dateRange?.from ? format(dateRange.from, "MMMM do, yyyy") : ""}
                    {dateRange?.to ? ` - ${format(dateRange.to, "MMMM do, yyyy")}` : ""}
                  </div>
                </div>
              </div>

              <div className={card}>
                <div className={iconWrap}>
                  <Clock className="w-5 h-5 text-zinc-400" />
                </div>
                <div>
                  <div className={cap}>Time Slot</div>
                  <div className="text-[15px] font-semibold text-zinc-900">
                    {fmtTimeFull(selectedShift.from_time)} - {fmtTimeFull(selectedShift.to_time)}{" "}
                    <span className="text-zinc-400 font-medium">({selectedShift.label} Call Sheet)</span>
                  </div>
                </div>
              </div>

            </>
          )}

          {selectedLocation && (
            <div className={card}>
              <div className={iconWrap}>
                <MapPin className="w-5 h-5 text-zinc-400" />
              </div>
              <div>
                <div className={cap}>Location</div>
                <div className="text-[15px] font-semibold text-zinc-900">{selectedLocation.name}</div>
                {locationSubtitle(selectedLocation) && (
                  <div className="text-[12px] font-medium text-zinc-400">{locationSubtitle(selectedLocation)}</div>
                )}
              </div>
            </div>
          )}

          <div className="bg-blue-50/40 rounded-2xl p-4 flex items-start gap-4 border border-blue-100">
            <div className="w-10 h-10 rounded-full bg-white border border-blue-100 flex items-center justify-center shrink-0">
              <Timer className="w-5 h-5 text-[#4880FF]" />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-[#4880FF] uppercase tracking-widest mb-1">Total Duration</div>
              <div className="text-[15px] font-semibold text-[#4880FF]">{durationText}</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleConfirmSelection = () => {
    setStep("payment");
  };

  const applyCustomCallSheet = () => {
    if (!customName.trim() || !customStart || !customEnd) return;
    setSelectedShift({
      is_custom: true,
      existing: false,
      label: customName.trim(),
      time: `${fmtTime(customStart)} - ${fmtTime(customEnd)}`,
      from_time: customStart,
      to_time: customEnd,
    });
    setCustomEditing(false);
  };


  const handleInitiatePayment = async () => {
    setIsLoading(true);
    try {
      // Step 1: create payment. purpose "order_payment" charges the full amount
      // online (3-step flow); "platform_fee" charges only the platform fee and
      // settles the balance with the provider, closed later via OTP (4-step).
      toast.loading("Initiating payment...", { id: "payment" });
      const purpose = paymentMethod === "online" ? "order_payment" : "platform_fee";
      const payload = {
        purpose,
        booking_data: {
          movie: (selectedMovie as any)?.movie?.id || selectedMovie?.id,
          payment_method: paymentMethod === "online" ? "online" : "offline",
          items: [
            {
              cast_crew_items: [
                {
                  user_account: userData?.user_account_id || userData?.id,
                  billing_rate: rateData?.id,
                  duration: bookingType === "monthly" ? monthCount : duration,
                  // Existing BE call sheet -> send its id in `call_sheets`.
                  // A user-created custom one -> send in `new_callsheets`.
                  ...(selectedShift.existing && selectedShift.id
                    ? { call_sheets: [selectedShift.id] }
                    : {
                        new_callsheets: [
                          {
                            name: selectedShift.label,
                            from_time: selectedShift.from_time,
                            to_time: selectedShift.to_time,
                          },
                        ],
                      }),
                  ...(bookingType === "daily" && {
                    from_date: format(dateRange?.from || new Date(), "yyyy-MM-dd"),
                    to_date: format(dateRange?.to || new Date(), "yyyy-MM-dd"),
                  }),
                  // Shoot location: existing -> `location` (PK); newly added
                  // (no id) -> `new_location` object.
                  ...(selectedLocation
                    ? selectedLocation.id
                      ? { location: selectedLocation.id }
                      : {
                          new_location: {
                            name: selectedLocation.name,
                            address: selectedLocation.area,
                            city: selectedLocation.city,
                            state: selectedLocation.state,
                            pincode: selectedLocation.pincode,
                            google_map_url: selectedLocation.link,
                            set_name: selectedLocation.name,
                          },
                        }
                    : {}),
                },
              ],
            },
          ],
        },
      };
      const paymentInitRes: any = await apiClient.post("/api/ad-order/create-payment/", payload);
      toast.dismiss("payment");
      toast.dismiss();

      const orderData = paymentInitRes?.data || paymentInitRes;
      if (!orderData || (!paymentInitRes?.status && paymentInitRes?.status !== undefined)) {
        throw new Error(paymentInitRes?.message || "Failed to initiate payment");
      }

      const transactionId = orderData.transaction_id || orderData.id;
      const razorpayOrderId = orderData.razorpay_order_id || orderData.order_id;
      const amount = orderData.amount || Math.round((paymentMethod === "online" ? pricing.total : pricing.platformFee) * 100);
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY || orderData?.key || "rzp_test_vIgLtuGbYTrRnc";

      if (!razorpayOrderId) throw new Error("Razorpay order ID missing from backend response.");

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay SDK failed to load");

      const options = {
        key: razorpayKey,
        amount: amount,
        currency: orderData.currency || "INR",
        name: "CineArtery",
        description: paymentMethod === "online" ? "Full Talent Booking" : "Talent Booking Platform Fee",
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            toast.loading("Verifying payment...");
            const verifyRes: any = await apiClient.post("/api/ad-order/verify-payment/", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            toast.dismiss();

            if (verifyRes?.status === false) {
              throw new Error(verifyRes?.message || "Payment verification failed");
            }

            setTransactionId(transactionId);

            // Step 3: complete the payment / create the booking.
            toast.loading("Confirming booking...");
            const bookingRes: any = await apiClient.post("/api/ad-order/booking/", {
              transaction: transactionId,
            });
            toast.dismiss();
            const created = bookingRes?.data?.data ?? bookingRes?.data ?? bookingRes;
            setBookingResult(created);
            setOrderId(created?.id ?? created?.order_number ?? null);

            if (paymentMethod === "online") {
              // Online: 3-step flow ends here.
              toast.success("Booking completed successfully!");
              setStep("success");
            } else {
              // Offline/cash: continue to Step 4 (OTP) on the verify screen.
              setStep("verify");
            }
          } catch (err: any) {
            toast.dismiss();
            toast.error(err.message || "An error occurred during booking finalization");
          }
        },
        prefill: {
          name: "Producer",
          email: "producer@example.com",
        },
        theme: { color: "#007FFF" }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        toast.error(`Payment Failed: ${response.error.description}`);
      });
      rzp.open();

    } catch (error: any) {
      toast.error(error.message || "Checkout failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    try {
      // Step 4 (offline/cash): verify the OTP to confirm and close the booking.
      await apiClient.post("/api/ad-order/booking/verify-otp/", {
        order: orderId,
        otp: otp.join(""),
      });
      toast.success("Booking completed successfully!");
      setStep("success");
    } catch (error: any) {
      toast.error(error.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value[value.length - 1];
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center ">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-[1000px] h-full max-h-[600px] bg-white shadow-2xl rounded-3xl overflow-hidden flex flex-col animate-in zoom-in-95 fade-in duration-300">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-[110] w-10 h-10 rounded-full bg-white/80 backdrop-blur border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:scale-110 transition-all shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>
        {step === "selection" && (
          <div className="flex flex-col md:flex-row h-full min-h-[550px]">
            {/* LEFT SIDE: SELECTION */}
            <div className="flex-1 p-6 border-r border-zinc-200 overflow-y-auto">
              {/* Profile Header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-sm">
                  <Image
                    src={userData?.image || "/placeholder-user.jpg"}
                    alt={userData?.user?.full_name || userData?.screen_name || "Actor"}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900 leading-tight mb-0.5">
                    {userData?.user?.full_name || userData?.screen_name}
                  </h2>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Badge className="bg-blue-50 text-blue-600 hover:bg-blue-50 border-none text-[9px] font-semibold px-1.5 py-0.5 rounded-md">
                      {userData?.user_type?.toUpperCase() === "CAST" ? "CAST" : "CREW"}
                    </Badge>
                    <Badge className="bg-[#E0F2FE] text-[#0369A1] hover:bg-[#E0F2FE] border-none text-[9px] font-semibold px-1.5 py-0.5 rounded-md">
                      {userData?.user?.department?.name || userData?.acting_type}
                    </Badge>

                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <MapPin className="w-2.5 h-2.5" />
                    {userData?.city || userData?.location}
                  </div>
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={openLocationPicker}
                    className="flex items-center gap-3 px-3 py-1.5 bg-white transition-all group"
                  >
                    <MapPin className="w-4 h-4 text-[#4880FF]" />
                    <div className="text-left">
                      <div className="text-[7px] font-semibold text-zinc-400 uppercase tracking-widest leading-none mb-0.5">Location</div>
                      <div className="text-[12px] font-semibold text-zinc-900 flex items-center gap-1.5">
                        {selectedLocation?.name || "Assign Location"}
                        <ChevronDown className="w-2.5 h-2.5 text-zinc-300 ml-0.5" />
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsShiftModalOpen(true)}
                      className="flex items-center gap-3 px-3 py-1.5 bg-white  transition-all group"
                    >
                      {(() => {
                        const Icon = iconForOption(selectedShift);
                        return <Icon className="w-4 h-4 text-orange-500" />;
                      })()}
                      <div className="text-left">
                        <div className="text-[7px] font-semibold text-zinc-400 uppercase tracking-widest leading-none mb-0.5">Call Sheet</div>
                        <div className="text-[12px] font-semibold text-zinc-900 flex items-center gap-1.5">
                          {selectedShift.label} <span className="text-zinc-400 font-medium tracking-tight">{selectedShift.time}</span>
                          <ChevronDown className="w-2.5 h-2.5 text-zinc-300 ml-0.5" />
                        </div>
                      </div>
                    </button>
                    {renderDurationDisplay()}
                  </div>
                </div>

                <div className=" rounded-[28px] p-4 flex justify-center items-center  relative overflow-hidden">

                  <Calendar

                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    className="p-0"
                    disabled={calendarDisabled}
                    modifiers={calendarModifiers}
                    modifiersClassNames={calendarModifiersClassNames}
                    classNames={{
                      root: "w-full pt-8 relative",
                      months: "flex flex-col md:flex-row gap-6 justify-center",
                      month: "space-y-4 flex-1",
                      month_caption: "flex justify-center pt-1 relative items-center mb-3 px-8",
                      caption_label: "text-[13px] font-semibold text-zinc-900",
                      nav: "absolute top-0 inset-x-0 flex items-center justify-between h-7 z-10",
                      button_previous: "h-7 w-7 bg-white border border-zinc-100 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-colors shadow-sm",
                      button_next: "h-7 w-7 bg-white border border-zinc-100 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-colors shadow-sm",
                      table: "w-full border-collapse space-y-1",
                      weekdays: "flex mb-1.5 justify-between px-1",
                      weekday: "text-zinc-400 rounded-md w-8 font-semibold text-[10px] uppercase tracking-widest text-center",
                      week: "flex w-full mt-1 justify-between px-1",
                      day: "h-8 w-8 p-0 font-semibold text-zinc-900 aria-selected:opacity-100 hover:bg-zinc-100 rounded-full transition-colors",
                      today: "bg-zinc-100",
                      outside: "text-zinc-300 opacity-50",
                      disabled: "text-zinc-300 opacity-50 line-through",
                      // Selected range -> blue, matching the legend's "Selected".
                      day_button:
                        "data-[range-start=true]:!bg-blue-500 data-[range-start=true]:!text-white data-[range-end=true]:!bg-blue-500 data-[range-end=true]:!text-white data-[range-middle=true]:!bg-blue-100 data-[range-middle=true]:!text-blue-700 data-[selected-single=true]:!bg-blue-500 data-[selected-single=true]:!text-white",
                    }}
                  />
                </div>

                {/* Legend */}
                {renderLegend()}

                <p className="text-center text-[11px] text-zinc-500 font-light">
                  *Dates are subject to studio confirmation
                </p>
              </div>
            </div>

            {/* RIGHT SIDE: SUMMARY */}
            <div className="w-full md:w-[400px] bg-white p-6 flex flex-col">
              <div className="flex-1">
                <h3 className="text-base font-semibold text-zinc-900 mb-0.5">Booking Summary</h3>
                <p className="text-[11px] text-zinc-500 font-medium mb-3">Review pricing and details</p>

                <div className="bg-white rounded-2xl border border-zinc-200 p-4 mt-8  space-y-2.5">
                  {/* Date Preview */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Start</div>
                      <div className="text-[14px] font-semibold text-zinc-900">
                        {dateRange?.from ? format(dateRange.from, "MMM dd, yyyy") : "Select date"}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-200" />
                    <div className="text-right">
                      <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">End</div>
                      <div className="text-[14px] font-semibold text-zinc-900">
                        {dateRange?.to ? format(dateRange.to, "MMM dd, yyyy") : "Select date"}
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-zinc-100 border-dashed border-t" />

                  {/* Shift Selection Display */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Call Sheet</div>
                      <div className="text-[13px] font-semibold text-zinc-900">{selectedShift.label}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsShiftModalOpen(true)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-orange-50 text-orange-600 text-[12px] font-semibold hover:bg-orange-100 transition-colors"
                    >
                      {(() => {
                        const Icon = iconForOption(selectedShift);
                        return <Icon className="w-3.5 h-3.5" />;
                      })()}
                      {selectedShift.time}
                    </button>
                  </div>

                  <div className="h-px bg-zinc-100 border-dashed border-t" />

                  {/* Cost Breakdown */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[12px] font-medium text-zinc-400">{rateLabel}</span>
                      <span className="text-[14px] font-semibold text-zinc-900">₹{pricing.base.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[12px] font-medium text-zinc-400">GST (18%)</span>
                      <span className="text-[14px] font-semibold text-zinc-900">₹{pricing.gst.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="h-px bg-zinc-100 border-dashed border-t" />

                  <div className="space-y-4 pt-1">
                    <div className="flex justify-between items-end">
                      <span className="text-[13px] font-semibold text-zinc-400">Total Payable</span>
                      <span className="text-[24px] font-semibold text-zinc-900 leading-none">₹{pricing.total.toLocaleString("en-IN")}</span>
                    </div>

                    {/* Advance Highlight Box */}
                    <div className="bg-yellow-200 rounded-xl p-2.5 border border-[#FEF0C7] flex items-center justify-between">
                      <div>
                        <div className="text-sm font-normal text-black tracking-wide mb-0.5">Advance (30%)</div>
                      </div>
                      <div className=" flex items-center justify-center ">
                        <div className="text-[16px] font-semibold text-black">₹{pricing.advance.toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 ">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 h-12 rounded-[16px] border-zinc-200 text-zinc-600 font-semibold text-[15px] hover:bg-zinc-50 transition-all"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmSelection}
                  disabled={!dateRange?.from || !dateRange?.to}
                  className="flex-1 h-12 rounded-[16px] bg-[#4D80FF] hover:bg-[#3D70EF] text-white font-semibold text-[15px] shadow-md transition-all"
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === "payment" && (
          <div className="flex flex-col md:flex-row h-full min-h-[550px]">
            {/* LEFT SIDE: SAME AS SELECTION */}
            <div className="flex-1 p-6 border-r border-zinc-200 overflow-y-auto">
              {/* Profile Header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-sm">
                  <Image
                    src={userData?.image || "/placeholder-user.jpg"}
                    alt={userData?.user?.full_name || userData?.screen_name || "Actor"}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900 leading-tight mb-0.5">
                    {userData?.user?.full_name || userData?.screen_name}
                  </h2>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Badge className="bg-blue-50 text-blue-600 hover:bg-blue-50 border-none text-[9px] font-semibold px-1.5 py-0.5 rounded-md">
                      {userData?.user_type?.toUpperCase() === "CAST" ? "CAST" : "CREW"}
                    </Badge>
                    <Badge className="bg-[#E0F2FE] text-[#0369A1] hover:bg-[#E0F2FE] border-none text-[9px] font-semibold px-1.5 py-0.5 rounded-md">
                      {userData?.user?.department?.name || userData?.acting_type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <MapPin className="w-2.5 h-2.5" />
                    {userData?.city || userData?.location}
                  </div>
                </div>
              </div>

              {/* Session details (replaces the calendar on the payment step) */}
              {renderSessionDetails()}
            </div>


            {/* RIGHT SIDE: PAYMENT SELECT */}
            <div className="w-full md:w-[400px] bg-white p-6 flex flex-col border-l border-zinc-100 overflow-y-auto">
              <div className="flex-1">
                <h3 className="text-base font-semibold text-zinc-900 mb-0.5">Select Payment</h3>
                <p className="text-[11px] text-zinc-500 font-medium mb-3">Select Payment Method</p>

                <div className="space-y-4">
                  {/* Full Payment */}
                  <button
                    onClick={() => setPaymentMethod("online")}
                    className={cn(
                      "w-full p-2 rounded-xl border-2 text-left transition-all",
                      paymentMethod === "online"
                        ? "bg-white border-[#4D80FF] shadow-sm"
                        : "bg-white border-zinc-100 hover:border-zinc-200"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                          paymentMethod === "online" ? "border-[#4D80FF] bg-[#4D80FF]" : "border-zinc-200 bg-white"
                        )}>
                          {paymentMethod === "online" ? <Check className="w-3 h-3 text-white stroke-[3px]" /> : <div className="w-2 h-2 rounded-full border border-zinc-200" />}
                        </div>
                        <span className="text-[15px] font-semibold text-zinc-900">Pay Full Amount Online</span>
                      </div>
                      <CreditCard className="w-4 h-4 text-zinc-400" />
                    </div>
                    <p className="text-[12px] text-zinc-500 font-medium ml-10">Credit/Debit Card, UPI, Netbanking</p>
                  </button>

                  {/* Pay at Studio */}
                  <div className={cn(
                    "w-full rounded-xl border-2 transition-all p-2 overflow-hidden",
                    paymentMethod === "studio"
                      ? "bg-white border-[#4D80FF] shadow-sm"
                      : "bg-white border-zinc-100 hover:border-zinc-200"
                  )}>
                    <button
                      onClick={() => setPaymentMethod("studio")}
                      className="w-full  text-left"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                            paymentMethod === "studio" ? "border-[#4D80FF] bg-[#4D80FF]" : "border-zinc-200 bg-white"
                          )}>
                            {paymentMethod === "studio" ? <Check className="w-3 h-3 text-white stroke-[3px]" /> : <div className="w-2 h-2 rounded-full border border-zinc-200" />}
                          </div>
                          <span className="text-[15px] font-semibold text-zinc-900">Pay at Studio</span>
                        </div>
                        <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                      </div>
                      <p className="text-[12px] text-zinc-500 font-medium ml-10">Book with small fee, pay rest at venue</p>
                    </button>

                    {paymentMethod === "studio" && (
                      <div className="  mt-3">
                        <div className="flex gap-3">
                          <div className="flex flex-col items-center gap-1.5 pt-1">
                            <div className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-medium flex items-center justify-center">1</div>
                            <div className="w-[1.5px] h-10 bg-zinc-50" />
                            <div className="w-5 h-5 rounded-full border-[1px] border-zinc-200 text-zinc-400 text-[11px] font-medium flex items-center justify-center">2</div>
                          </div>
                          <div className="flex-1 space-y-3">
                            <div>
                              <div className="text-xs font-medium text-blue-600  uppercase tracking-wide mb-0.5">Booking Confirmation Charges</div>
                              <div className="bg-white border border-zinc-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                                <span className="text-sm font-medium text-zinc-900">₹10 <span className="text-zinc-400 text-xs font-light ml-1">Platform Fee</span></span>
                                <div className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-light  rounded-lg border border-blue-100">Generates OTP</div>
                              </div>
                            </div>
                            <div>
                              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-0.5">Pay at Studio</div>
                              <div className="bg-white border border-zinc-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                                <span className="text-sm font-medium text-zinc-900">₹{pricing.total.toLocaleString("en-IN")} <span className="text-zinc-400 text-xs font-light ml-1">Balance</span></span>
                                <div className="px-2.5 py-1 bg-zinc-50 text-zinc-400 text-[10px] font-light   rounded-lg border border-zinc-100">Cash / UPI</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 bg-blue-50 rounded-lg p-2.5 border border-blue-100 flex gap-3">
                          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <p className="text-[12px] text-blue-900/90 font-normal ">
                            You&apos;ll receive a <span className="text-blue-600 font-mdeium">booking OTP</span> immediately after paying the ₹10 fee. Show this OTP at the studio to verify and start your session.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <Button variant="outline" onClick={() => setStep("selection")} className="flex-1 h-12 rounded-2xl border-zinc-200 font-semibold text-[15px]">Cancel</Button>
                <Button
                  onClick={handleInitiatePayment}
                  loading={isLoading}
                  className="flex-1 h-12 rounded-2xl bg-[#4D80FF] hover:bg-blue-700 text-white font-semibold text-[15px] shadow-md"
                >
                  Confirm
                </Button>
              </div>
            </div>
          </div>
        )}



        {step === "verify" && (
          <div className="flex flex-col md:flex-row h-full min-h-[550px]">
            {/* LEFT: REVIEW */}
            <div className="flex-1 p-6 border-r border-zinc-100">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-xl bg-zinc-100 overflow-hidden relative">
                  <Image src={userData?.image || "/placeholder-user.jpg"} alt="Profile" fill className="object-cover" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900 leading-tight">{userData?.user?.full_name || userData?.screen_name}</h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-medium">
                    {userData?.user?.department?.name || userData?.acting_type} • {userData?.city || userData?.location}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">Review Schedule</div>
                  <h3 className="text-base font-semibold text-zinc-900">Session Details</h3>
                </div>
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-zinc-100 flex items-center gap-5 shadow-sm transition-all hover:border-zinc-200">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center shrink-0">
                      <LayoutDashboard className="w-5 h-5 text-zinc-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Selected Service</div>
                      <div className="text-[14px] font-semibold text-zinc-900">{serviceLabel}</div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-zinc-100 flex items-center gap-5 shadow-sm transition-all hover:border-zinc-200">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center shrink-0">
                      <CalendarIcon className="w-5 h-5 text-zinc-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Selected Dates</div>
                      <div className="text-[14px] font-semibold text-zinc-900">
                        {dateRange?.from ? format(dateRange.from, "MMM dd, yyyy") : ""} - {dateRange?.to ? format(dateRange.to, "MMM dd, yyyy") : ""}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-zinc-100 flex items-center gap-5 shadow-sm transition-all hover:border-zinc-200">
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-zinc-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Time Slot</div>
                      <div className="text-[14px] font-semibold text-zinc-900">{selectedShift.label} <span className="text-zinc-400 font-medium ml-1">({selectedShift.time})</span></div>
                    </div>
                  </div>

                  <div className="bg-blue-50/30 p-4 rounded-2xl border border-blue-50 flex items-center gap-5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-blue-100 flex items-center justify-center shrink-0 shadow-sm">
                      <Timer className="w-5 h-5 text-[#4D80FF]" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-[#4D80FF] uppercase tracking-widest mb-1">Total Duration</div>
                      <div className="text-[14px] font-semibold text-[#4D80FF]">{durationText}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: OTP VERIFY */}
            <div className="w-full md:w-[380px] bg-white p-6 flex flex-col relative">
              <button onClick={() => setStep("payment")} className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-600 transition-colors">
                <X className="w-5 h-5" />
              </button>

              <div className="flex-1">
                <h3 className="text-base font-semibold text-zinc-900 mb-0.5">Verify Booking</h3>
                <p className="text-[11px] text-zinc-500 font-medium mb-12">Select a payment method to continue</p>
                <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm text-center">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck className="w-6 h-6 text-[#4D80FF]" />
                  </div>

                  <h4 className="text-[15px] font-semibold text-zinc-900 mb-1.5">Enter Verification Code</h4>
                  <p className="text-[12px] text-zinc-500 font-medium mb-6">A 6-digit OTP has been sent to your registered mobile number</p>

                  <div className="flex justify-center gap-2 mb-6">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        id={`otp-${i}`}
                        type="text"
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        className="w-10 h-12 bg-zinc-50 border border-zinc-200 rounded-xl text-center text-lg font-semibold text-zinc-900 focus:bg-white focus:border-[#4D80FF] focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                      />
                    ))}
                  </div>

                  <p className="text-[13px] text-zinc-500 font-medium mb-8">
                    Didn&apos;t receive the code? <button className="text-blue-600 font-bold hover:underline">Resend OTP</button>
                  </p>

                  <div className="bg-zinc-50 rounded-xl p-3.5 flex items-center justify-between border border-zinc-100">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">Total Payable</span>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-zinc-900">₹{pricing.total.toLocaleString("en-IN")}</span>
                      <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                        <Check className="w-3 h-3 text-emerald-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <Button variant="outline" onClick={() => setStep("payment")} className="flex-1 h-12 rounded-2xl border-zinc-200 font-semibold text-[15px]">Back</Button>
                <Button
                  onClick={handleVerifyOtp}
                  loading={isLoading}
                  className="flex-1 h-12 rounded-2xl bg-[#4D80FF] hover:bg-blue-700 text-white font-semibold text-[15px] shadow-md"
                >
                  Verify & Book
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900 leading-tight">Booking Confirmed</h2>
                  <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest">Production slot successfully reserved for {userData?.user?.full_name || userData?.screen_name}</p>
                </div>
              </div>
              <div className="flex items-center mr-[50px] gap-2">
                <Button variant="outline" size="icon" className="h-10 w-10 rounded-full border-zinc-200"><Share2 className="w-4 h-4 text-zinc-500" /></Button>
                <Button
                  onClick={() => {
                    onClose();
                    window.location.href = "/audition?tab=projectsetup";
                  }}
                  className="h-10 bg-[#4880FF] hover:bg-[#3D70EF] text-white rounded-xl font-semibold px-5 text-xs gap-1.5"
                >
                  RETURN TO PROJECT SETUP
                  <LayoutDashboard className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* LEFT: TICKET */}
              <div className="flex-1 space-y-5">
                <div className="bg-white border border-zinc-100 rounded-[24px] shadow-sm overflow-hidden">
                  {/* Actor Card */}
                  <div className="p-6 flex items-center justify-between border-b border-zinc-50 border-dashed">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-zinc-100 overflow-hidden relative shadow-sm">
                        <Image src={userData?.image || "/placeholder-user.jpg"} alt="Profile" fill className="object-cover" />
                      </div>
                      <div>
                        <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest mb-0.5">Cast • Artist</div>
                        <h3 className="text-lg font-semibold text-zinc-900 mb-0.5">{userData?.user?.full_name || userData?.screen_name}</h3>
                        <div className="flex items-center gap-2 text-[12px] text-zinc-500 font-medium">
                          <span>{userData?.city || userData?.location}</span>
                          <span className="w-1 h-1 bg-zinc-300 rounded-full" />
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            5
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest mb-0.5">Booking Ref</div>
                      <div className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md mb-1.5 tracking-wider">{successSummary.ref}</div>
                      <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 text-[9px] font-semibold px-3 py-1 rounded-full uppercase">{successSummary.status}</Badge>
                    </div>
                  </div>

                  {/* Timeline Details */}
                  <div className="p-6 grid grid-cols-2 gap-y-6 border-b border-zinc-50 border-dashed relative">
                    {/* Dotted separator line between columns/rows visualization */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-zinc-50 border-l border-dashed border-zinc-100" />
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-zinc-50 border-t border-dashed border-zinc-100" />

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        <CalendarIcon className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Check-in</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{successSummary.fromDate ? format(successSummary.fromDate, "MMM dd, yyyy") : "-"}</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">Starts at {fmtTimeFull(successSummary.callSheetFrom)}</div>
                      </div>
                    </div>

                    <div className="flex gap-4 pl-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        <ArrowRight className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Check-out</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{successSummary.toDate ? format(successSummary.toDate, "MMM dd, yyyy") : "-"}</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">Ends at {fmtTimeFull(successSummary.callSheetTo)}</div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        <Timer className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Duration</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{successSummary.durationText}</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">1 Billing Cycle</div>
                      </div>
                    </div>

                    <div className="flex gap-4 pl-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        {(() => {
                          const Icon = iconForOption(selectedShift);
                          return <Icon className="w-4 h-4 text-zinc-400" />;
                        })()}
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Call Sheet</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{successSummary.callSheetLabel} <span className="text-zinc-500 font-medium text-[11px] ml-1">{fmtTimeFull(successSummary.callSheetFrom)} - {fmtTimeFull(successSummary.callSheetTo)}</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Detail Footer */}
                  <div className="p-6 bg-[#FDFDFD] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                        <Wallet className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Payment Method</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{successSummary.paymentMethod === "Online" ? "Paid Full Online" : "Pay at Studio (Cash)"}</div>
                        <div className="text-[11px] text-emerald-600 font-semibold uppercase tracking-widest mt-0.5">Advance platform fee paid</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Net Payable</div>
                      <div className="text-[24px] font-semibold text-zinc-900 leading-none mb-1">₹{successSummary.total.toLocaleString("en-IN")}</div>
                      <div className="text-[10px] text-emerald-600 font-semibold uppercase tracking-widest">Balance at Studio</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: TRACKING */}
              <div className="w-full lg:w-[320px] space-y-6">
                <div className="bg-white border border-zinc-100 rounded-[32px] p-6 shadow-sm relative overflow-hidden h-full">
                  {/* Background decoration */}
                  {/* <div className="absolute right-0 top-0 opacity-5">
                    <CheckCircle2 className="w-48 h-48 text-zinc-900 -mr-12 -mt-12" />
                  </div> */}

                  <div className="flex items-center gap-3 mb-6">
                    <Clock className="w-4 h-4 text-zinc-400" />
                    <h4 className="text-[11px] font-semibold text-zinc-900 uppercase tracking-widest">Studio Tracking</h4>
                  </div>

                  {/* Tracking Steps */}
                  <div className="space-y-4 relative">
                    <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-zinc-50" />

                    {[
                      { label: "Booking Created", sub: successSummary.ref, active: true },
                      { label: "Payment Mode", sub: successSummary.paymentMethod, active: true },
                      { label: "Notification Via", sub: "EMAIL, APP, MESSAGE", active: true },
                      { label: "Status", sub: successSummary.status.toUpperCase(), active: true },
                      { label: "Payment Status", sub: (successSummary.paymentStatus || "-").toUpperCase(), active: true },
                      { label: "Session Time", sub: successSummary.fromDate ? format(successSummary.fromDate, "MMM dd") : "-", active: true },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-4 relative">
                        <div className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center shrink-0 z-10 border border-white shadow-sm",
                          item.active ? "bg-emerald-500" : "bg-zinc-100"
                        )}>
                          {item.active && <Check className="w-3 text-white" />}
                        </div>
                        <div>
                          <div className="text-[12px] font-semibold text-zinc-900">{item.label}</div>
                          <div className="text-[9px] font-semibold text-zinc-400 uppercase tracking-tight mt-0.5">{item.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex items-center justify-between pt-5 border-t border-zinc-50">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest">Active</span>
                    </div>
                    <button className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest hover:text-zinc-600 transition-colors">Sync</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SHIFT SELECTION MODAL (OVERLAY) */}
        {isShiftModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="w-[420px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-5 transform animate-in fade-in zoom-in duration-300">
              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-[#4880FF]" />
                <h4 className="text-[13px] font-bold uppercase tracking-[0.12em] text-zinc-700">
                  Select Production Call Sheet
                </h4>
              </div>

              {/* Call sheets (from BE) + Custom */}
              <div className="space-y-2">
                {callSheetOptions.map((opt) => {
                  const selected = !customEditing && !selectedShift.is_custom && optionKey(selectedShift) === optionKey(opt);
                  const Icon = iconForOption(opt);
                  return (
                    <button
                      key={optionKey(opt)}
                      onClick={() => {
                        setSelectedShift(opt);
                        setCustomEditing(false);
                      }}
                      className={cn(
                        "w-full p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all",
                        selected
                          ? "bg-white border-[#4880FF] shadow-[0_2px_10px_rgba(72,128,255,0.10)]"
                          : "bg-white border-zinc-100 hover:border-zinc-300"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center">
                          <Icon className={cn("w-5 h-5", colorForOption(opt))} />
                        </div>
                        <div className="text-left">
                          <div className="text-[15px] font-semibold text-zinc-900 leading-tight">{opt.label}</div>
                          <div className="text-[12px] font-medium text-zinc-400">{opt.time}</div>
                        </div>
                      </div>
                      {selected && <CheckCircle2 className="w-5 h-5 text-[#4880FF]" strokeWidth={2} />}
                    </button>
                  );
                })}

                {/* Custom */}
                <button
                  onClick={() => setCustomEditing(true)}
                  className={cn(
                    "w-full p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all",
                    customEditing || selectedShift.is_custom
                      ? "bg-white border-[#4880FF] shadow-[0_2px_10px_rgba(72,128,255,0.10)]"
                      : "bg-white border-zinc-100 hover:border-zinc-300"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center">
                      <Pencil className={cn("w-5 h-5", getShiftColor("custom"))} />
                    </div>
                    <div className="text-left">
                      <div className="text-[15px] font-semibold text-zinc-900 leading-tight">Custom</div>
                      <div className="text-[12px] font-medium text-zinc-400">
                        {selectedShift.is_custom && !customEditing ? selectedShift.time : "Pick any time"}
                      </div>
                    </div>
                  </div>
                  {selectedShift.is_custom && !customEditing && (
                    <CheckCircle2 className="w-5 h-5 text-[#4880FF]" strokeWidth={2} />
                  )}
                </button>
              </div>

              {/* Custom call sheet editor */}
              {customEditing && (
                <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400 mb-2">
                    Custom Call Sheet
                  </div>
                  <input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Name (e.g. Split Call Sheet)"
                    className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#4880FF]"
                  />
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400 mb-1">Start</div>
                      <input
                        type="time"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 focus:outline-none focus:border-[#4880FF]"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400 mb-1">End</div>
                      <input
                        type="time"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 focus:outline-none focus:border-[#4880FF]"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCustomEditing(false)}
                      className="h-10 rounded-lg border-zinc-200 text-zinc-600 font-semibold px-5"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={applyCustomCallSheet}
                      disabled={!customName.trim() || !customStart || !customEnd}
                      className="flex-1 h-10 rounded-lg bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold disabled:opacity-50"
                    >
                      Add
                    </Button>
                  </div>
                </div>
              )}

              <p className="mt-4 text-center text-[11px] italic text-zinc-400">
                * Call sheet timings apply to the entire roster.
              </p>

              {!customEditing && (
                <Button
                  onClick={() => setIsShiftModalOpen(false)}
                  className="w-full h-11 mt-3 rounded-xl bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold text-[15px] shadow-md"
                >
                  Confirm
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Assign Location picker - hidden while the add-new form is open so we
            never stack a modal over a modal (and the add form is never hidden
            behind this list). */}
        {isLocationModalOpen && !isAddLocationOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="w-[560px] max-h-[85vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Header - stays visible */}
              <div className="shrink-0 px-6 pt-6 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-zinc-900" />
                  <h2 className="text-xl font-bold text-zinc-900">Assign Location</h2>
                </div>

                <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                  Shoot Location
                </label>
                <div className="mt-1 flex items-center gap-2 border-b-2 border-[#4880FF] pb-1.5">
                  <input
                    readOnly
                    value={draftLocation?.name ?? ""}
                    placeholder="Assign Location..."
                    className="flex-1 text-[15px] italic text-zinc-500 bg-transparent outline-none placeholder:text-zinc-300"
                  />
                  <MapPin className="w-4 h-4 text-[#4880FF]" />
                </div>
              </div>

              {/* Scrollable list - only this overflows */}
              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
                <div className="rounded-xl border border-zinc-100 divide-y divide-zinc-50">
                {locations.length === 0 ? (
                  <div className="p-4 text-center text-sm text-zinc-400">No saved locations yet.</div>
                ) : (
                  locations.map((loc, i) => {
                    const isSelected = draftLocation
                      ? loc.id
                        ? draftLocation.id === loc.id
                        : !draftLocation.id && draftLocation.name === loc.name
                      : false;
                    return (
                      <div key={loc.id ?? `new-${i}`} className="flex items-center justify-between p-3">
                        <button
                          onClick={() => setDraftLocation(loc)}
                          className="flex items-center gap-3 flex-1 text-left"
                        >
                          <MapPin className="w-5 h-5 text-[#4880FF] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[15px] font-bold text-zinc-900 truncate">{loc.name}</div>
                            {locationSubtitle(loc) && (
                              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide truncate">
                                {locationSubtitle(loc)}
                              </div>
                            )}
                          </div>
                        </button>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {isSelected ? (
                            <>
                              <span className="rounded bg-green-50 px-2 py-0.5 text-[10px] font-bold uppercase text-green-600">
                                Selected
                              </span>
                              <CheckCircle2 className="w-5 h-5 text-[#4880FF]" />
                            </>
                          ) : (
                            <button
                              onClick={() => setDraftLocation(loc)}
                              className="w-5 h-5 rounded-full border-2 border-zinc-200 hover:border-[#4880FF]"
                            />
                          )}
                          <button
                            onClick={() => {
                              setLocations((prev) => prev.filter((_, j) => j !== i));
                              if (isSelected) setDraftLocation(null);
                            }}
                            className="text-zinc-300 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
                </div>
              </div>

              {/* Footer - stays visible */}
              <div className="shrink-0 px-6 pt-4 pb-6 border-t border-zinc-100">
                <button
                  onClick={() => {
                    setLocationDraft(EMPTY_LOCATION_DRAFT);
                    setIsAddLocationOpen(true);
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 mb-3 rounded-xl border border-dashed border-[#4880FF]/40 text-[12px] font-bold uppercase tracking-wide text-[#4880FF] hover:bg-blue-50/50"
                >
                  <PlusCircle className="w-4 h-4" /> Add New Location
                </button>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsLocationModalOpen(false)}
                    className="flex-1 h-11 rounded-xl border-zinc-200 text-zinc-600 font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={saveLocationSelection}
                    className="flex-1 h-11 rounded-xl bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add New Location form (reused stripboard dialog) */}
        {isAddLocationOpen && (
          <AddLocationDialog
            draft={locationDraft}
            onDraftChange={setLocationDraft}
            onClose={() => setIsAddLocationOpen(false)}
            onSave={handleAddLocation}
          />
        )}
      </div>
    </div>
  );
}

