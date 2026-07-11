import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Banknote,
  Calculator,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Info,
  MapPin,
  Shield,
  Sun,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import {
  addDays,
  differenceInDays,
  format,
  isBefore,
  startOfToday,
} from "date-fns";
import { cn } from "@/lib/utils";
import { BookingConfirmation } from "./BookingConfirmation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CrewSelection } from "./CrewSelection";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import { apiClient } from "@/lib/api-client";
import toast from "react-hot-toast";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import AssignLocationModal, {
  type BookingLocation,
  locationSubtitle,
} from "@/components/booking/AssignLocationModal";
import CallSheetSelectModal, {
  type CallSheetOption,
  iconForOption,
} from "@/components/booking/CallSheetSelectModal";
import type { RentalItemPayload } from "../utils/rentalBookingPayload";

type BookingDialogProps = {
  isBookingOpen: boolean;
  setIsBookingOpen: (isBookingOpen: boolean) => void;
  bookingSuccess: boolean;
  product: any;
  setBookingSuccess: (bookingSuccess: boolean) => void;
  galleryImages: string[];
  billingMode: string;
  quantity: number;
  dateRange: DateRange | undefined;
  isMultiDay: boolean;
  selectedDays: number[];
  setDateRange: (dateRange: DateRange | undefined) => void;
  timeSlot: { start: string; end: string };
  financials: any;
  isHourlyBilling?: boolean;
  isDailyBilling?: boolean;
  /** Shared rental payload built from ProductDetail's current selection. */
  rentalConfig: RentalItemPayload;
  /** Full list to book (Full Suite is decomposed into one item per component). */
  rentalItems: RentalItemPayload[];
  /** Owner/agency UserAccount id used to fetch shoot-date availability. */
  availabilityUserId?: string;
};

export const BookingDialog = ({
  isBookingOpen,
  setIsBookingOpen,
  bookingSuccess,
  setBookingSuccess,
  product,
  galleryImages,
  billingMode,
  quantity,
  dateRange,
  isMultiDay,
  selectedDays,
  timeSlot,
  setDateRange,
  financials,
  isHourlyBilling = false,
  isDailyBilling = false,
  rentalConfig,
  rentalItems,
  availabilityUserId,
}: BookingDialogProps) => {
  const movieId = useSelectedMovieId();
  const [bookingStep, setBookingStep] = useState<"summary" | "payment" | "otp">(
    "summary",
  );
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online" | null>(
    null,
  );
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);

  // Real booking state, sourced from the ad-order APIs.
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<any>(null);

  // Shoot location + call sheet selection (parity with Cast/Crew Book Now).
  const [selectedLocation, setSelectedLocation] =
    useState<BookingLocation | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedCallSheet, setSelectedCallSheet] =
    useState<CallSheetOption | null>(null);
  const [isCallSheetModalOpen, setIsCallSheetModalOpen] = useState(false);

  // --- Shoot-date availability (parity with Cast/Crew calendar) ---
  // Sourced from /api/stripboard/user-list for the asset's owner: dates the
  // owner is booked/tentative/unavailable, keyed by "yyyy-MM-dd".
  const [dateStatuses, setDateStatuses] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isBookingOpen || !availabilityUserId) return;
    let mounted = true;
    (async () => {
      try {
        const start = format(startOfToday(), "yyyy-MM-dd");
        const end = format(addDays(startOfToday(), 90), "yyyy-MM-dd");
        const res: any = await apiClient.get(
          `/api/stripboard/user-list/?user=${availabilityUserId}&start_date=${start}&end_date=${end}`,
        );
        const rows = res?.data ?? res;
        if (!mounted || !Array.isArray(rows)) return;
        const statuses: Record<string, string> = {};
        rows.forEach((item: any) => {
          const na = item?.non_availability;
          if (na && typeof na === "object") {
            Object.entries(na).forEach(([date, info]: [string, any]) => {
              statuses[date] = (
                info?.events?.[0]?.status_code || "booked"
              ).toLowerCase();
            });
          }
        });
        setDateStatuses(statuses);
      } catch (err) {
        console.error("Failed to fetch availability:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isBookingOpen, availabilityUserId]);

  const dfmt = (d: Date) => format(d, "yyyy-MM-dd");
  const isBookedOrUnavailable = (d: Date) => {
    const s = dateStatuses[dfmt(d)];
    return s === "booked" || s === "unavailable" || s === "on_leave";
  };
  const calendarDisabled = (date: Date) =>
    isBefore(date, startOfToday()) || isBookedOrUnavailable(date);
  const calendarModifiers = {
    booked: (d: Date) => dateStatuses[dfmt(d)] === "booked",
    tentative: (d: Date) => dateStatuses[dfmt(d)] === "tentative",
    onleave: (d: Date) =>
      ["unavailable", "on_leave"].includes(dateStatuses[dfmt(d)]),
  };
  const calendarModifiersClassNames = {
    booked: "!text-red-400 line-through",
    tentative: "!text-orange-600",
    onleave: "!text-zinc-400 line-through",
  };

  // Booking reference/status sourced from the real order response; only the
  // display strings fall back to "-" before the booking call resolves.
  const bookingRef = useMemo(() => {
    const b = bookingResult;
    return {
      id: String(b?.order_number ?? b?.id ?? orderId ?? "-"),
      txnId: String(transactionId ?? b?.transaction ?? "-"),
      invoiceNo: String(b?.invoice_number ?? b?.order_number ?? "-"),
    };
  }, [bookingResult, orderId, transactionId]);

  // Attach the picked location + call sheet onto every rental item (Full Suite
  // is decomposed into several component items - each carries the shoot context).
  const buildRentalItems = (): any[] => {
    const source = rentalItems?.length ? rentalItems : [rentalConfig];
    const locationPatch: any = {};
    if (selectedLocation) {
      if (selectedLocation.id) {
        locationPatch.location = selectedLocation.id;
      } else {
        locationPatch.new_location = {
          name: selectedLocation.name,
          address: selectedLocation.area ?? "",
          city: selectedLocation.city ?? "",
          state: selectedLocation.state ?? "",
          pincode: selectedLocation.pincode ?? "",
          google_map_url: selectedLocation.link ?? "",
          set_name: selectedLocation.name,
        };
      }
    }
    if (selectedCallSheet) {
      if (selectedCallSheet.existing && selectedCallSheet.id) {
        locationPatch.call_sheets = [selectedCallSheet.id];
      } else {
        locationPatch.new_callsheets = [
          {
            name: selectedCallSheet.label,
            from_time: selectedCallSheet.from_time,
            to_time: selectedCallSheet.to_time,
          },
        ];
      }
    }
    return source.map((it) => ({ ...it, ...locationPatch }));
  };

  const resetBookingState = useCallback(() => {
    setBookingStep("summary");
    setPaymentMethod(null);
    setOtp(["", "", "", "", "", ""]);
    setTransactionId(null);
    setOrderId(null);
    setBookingResult(null);
    setSelectedLocation(null);
    setSelectedCallSheet(null);
  }, []);

  // Start a fresh booking flow every time the dialog opens. The overlay-click
  // and Back close paths only flip `isBookingOpen` off - they do not reset - so
  // without this a Book Now after a completed booking would re-show the previous
  // success screen (and stale step/result) instead of a new flow.
  useEffect(() => {
    if (!isBookingOpen) return;
    setBookingSuccess(false);
    resetBookingState();
  }, [isBookingOpen, setBookingSuccess, resetBookingState]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleBookingConfirm = () => {
    if (bookingStep === "summary") {
      setBookingStep("payment");
    } else if (bookingStep === "payment") {
      void handleInitiatePayment();
    } else if (bookingStep === "otp") {
      void handleVerifyOtp();
    }
  };

  // Online path: create-payment (order_payment) -> Razorpay -> verify-payment
  // -> booking. Cash path: create-payment (platform_fee) -> Razorpay -> booking
  // -> OTP step (closed via booking/verify-otp). Mirrors Cast/Crew BookingModal.
  const handleInitiatePayment = async () => {
    if (!paymentMethod) return;
    if (!rentalConfig?.rental_item) {
      toast.error("Missing rental item. Please retry.");
      return;
    }
    setIsLoading(true);
    try {
      const purpose =
        paymentMethod === "online" ? "order_payment" : "platform_fee";
      const payload = {
        purpose,
        booking_data: {
          movie: movieId,
          payment_method: paymentMethod === "online" ? "online" : "offline",
          // DirectBookingSerializer requires `items` (many); each entry carries
          // rental_items / cast_crew_items. Same shape as the Cast/Crew flow.
          items: [{ rental_items: buildRentalItems() }],
        },
      };

      const paymentInitRes: any = await apiClient.post(
        "/api/ad-order/create-payment/",
        payload,
      );
      const orderData = paymentInitRes?.data || paymentInitRes;
      if (!orderData) throw new Error("Failed to initiate payment");

      const txnId = orderData.transaction_id || orderData.id;
      const razorpayOrderId =
        orderData.razorpay_order_id || orderData.order_id;
      const amount =
        orderData.amount ||
        Math.round(
          (paymentMethod === "online"
            ? financials.netPayable
            : financials.platformFee || 10) * 100,
        );
      const razorpayKey =
        process.env.NEXT_PUBLIC_RAZORPAY_KEY ||
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        orderData?.key ||
        "rzp_test_vIgLtuGbYTrRnc";

      if (!razorpayOrderId) {
        throw new Error("Razorpay order ID missing from backend response.");
      }

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay SDK failed to load");

      // Keep the dialog open behind Razorpay (Razorpay's overlay renders above
      // everything), so it doesn't visibly vanish and re-appear around payment.
      const options = {
        key: razorpayKey,
        amount,
        currency: orderData.currency || "INR",
        name: "CineArtery",
        description:
          paymentMethod === "online"
            ? "Rental Booking Payment"
            : "Rental Booking Platform Fee",
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            const verifyRes: any = await apiClient.post(
              "/api/ad-order/verify-payment/",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            );
            if (verifyRes?.status === false) {
              throw new Error(
                verifyRes?.message || "Payment verification failed",
              );
            }

            setTransactionId(txnId);

            const bookingRes: any = await apiClient.post(
              "/api/ad-order/booking/",
              { transaction: txnId },
            );
            const created =
              bookingRes?.data?.data ?? bookingRes?.data ?? bookingRes;
            setBookingResult(created);
            setOrderId(created?.id ?? created?.order_number ?? null);

            if (paymentMethod === "online") {
              toast.success("Booking completed successfully!");
              setBookingSuccess(true);
            } else {
              setBookingStep("otp");
            }
          } catch (err: any) {
            toast.error(
              err?.message || "An error occurred during booking finalization",
            );
          }
        },
        prefill: {
          name: "Producer",
          email: "producer@example.com",
          contact: "9999999999",
        },
        notes: { rentalItem: rentalConfig.rental_item },
        theme: { color: "#4880FF" },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (resp: any) => {
        toast.error(`Payment Failed: ${resp?.error?.description ?? ""}`);
      });
      razorpay.open();
    } catch (error: any) {
      toast.error(error?.message || "Checkout failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!orderId) {
      toast.error("Missing order reference.");
      return;
    }
    setIsLoading(true);
    try {
      await apiClient.post("/api/ad-order/booking/verify-otp/", {
        order: orderId,
        otp: otp.join(""),
      });
      toast.success("Booking completed successfully!");
      setBookingSuccess(true);
    } catch (error: any) {
      toast.error(error?.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    {/* Custom fixed overlay (not Radix) so the Assign Location / Call Sheet
        pickers - which are fixed z-[100] overlays - stack ABOVE this dialog in
        the same context instead of behind Radix's body-portaled content. Same
        pattern as the Cast/Crew BookingModal. */}
    {isBookingOpen && (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Booking Confirmation"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setIsBookingOpen(false)}
      />
      <div className="relative flex h-[80vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-zinc-50 shadow-2xl">
        {bookingSuccess ? (
          <BookingConfirmation
            product={product}
            galleryImages={galleryImages}
            dateRange={dateRange}
            timeSlot={timeSlot}
            quantity={quantity}
            billingMode={billingMode}
            paymentMethod={paymentMethod}
            financials={financials}
            bookingRef={bookingRef}
            bookingResult={bookingResult}
            onClose={() => {
              setIsBookingOpen(false);
              setBookingSuccess(false);
              resetBookingState();
            }}
          />
        ) : (
          <div className="flex flex-col md:flex-row h-full md:min-h-[600px]">
            {/* Left Column: Calendar & Selection */}
            <div className="flex-1 p-6 bg-white flex flex-col font-sans overflow-y-auto">
              {/* Studio Header - Compact Visual Hierarchy */}
              <div className="flex items-start justify-between mb-6 pb-6 border-b border-zinc-100">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shadow-sm shrink-0">
                    <ImageWithFallback
                      src={galleryImages[0]}
                      alt="Studio"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] uppercase tracking-wider font-semibold text-zinc-500 border-zinc-200 bg-zinc-50/50 mb-1 px-2 py-0 h-5"
                    >
                      Recording Suite
                    </Badge>
                    <h4 className="font-bold text-lg text-zinc-900 leading-none tracking-tight">
                      {product?.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-zinc-500 text-xs font-medium mt-1">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{product?.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border border-zinc-200 rounded-xl px-3 pt-3 pb-0.5 bg-zinc-50/30">
                <CrewSelection />
              </div>

              {/* Once dates are confirmed (payment/otp steps) the calendar is
                  replaced by the session summary here on the left - same as the
                  Cast/Crew flow. The right column stays payment methods. */}
              {bookingStep !== "summary" ? (
                <div className="flex-1 flex flex-col pt-1">
                  <div className="mb-4 mt-6">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 block">
                      Review Booking
                    </span>
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                      Session Summary
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0 shadow-sm">
                        <CalendarDays className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                          Selected Dates
                        </span>
                        <div className="text-[13px] font-semibold text-zinc-900">
                          {dateRange?.from ? format(dateRange.from, "PPP") : "-"}
                          {dateRange?.to && dateRange.to !== dateRange.from
                            ? ` - ${format(dateRange.to, "PPP")}`
                            : ""}
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0 shadow-sm">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                          Location
                        </span>
                        <div className="text-[13px] font-semibold text-zinc-900 truncate">
                          {selectedLocation?.name || "Not assigned"}
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0 shadow-sm">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                          Call Sheet
                        </span>
                        <div className="text-[13px] font-semibold text-zinc-900 truncate">
                          {selectedCallSheet
                            ? `${selectedCallSheet.label}${selectedCallSheet.time ? ` (${selectedCallSheet.time})` : ""}`
                            : "Not selected"}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Subtotal</span>
                      <span className="font-medium text-zinc-800">
                        ₹{financials.baseCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">GST ({financials.taxRate ?? 18}%)</span>
                      <span className="font-medium text-zinc-800">
                        ₹{financials.gst.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-zinc-200 pt-2 text-[15px] font-bold text-zinc-900">
                      <span>Total Payable</span>
                      <span>₹{financials.netPayable.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ) : (isHourlyBilling || isDailyBilling) && dateRange?.from ? (
                <div className="flex-1 flex flex-col pt-1">
                  <div className="flex justify-between items-end mb-4 mt-6">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 block">
                        Review Schedule
                      </span>
                      <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                        Session Details
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0 shadow-sm">
                          <CalendarDays className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                            Selected Dates
                          </span>
                          <div className="text-[13px] font-semibold text-zinc-900 truncate">
                            {dateRange?.from
                              ? format(dateRange.from, "PPP")
                              : "Select date"}
                            {dateRange?.to &&
                              dateRange.to !== dateRange.from &&
                              ` - ${format(dateRange.to, "PPP")}`}
                          </div>
                        </div>
                      </div>

                      {isMultiDay && isHourlyBilling && (
                        <div className="pl-11">
                          <div className="flex gap-1 flex-wrap">
                            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-bold border transition-colors",
                                  selectedDays.includes(i)
                                    ? "bg-zinc-900 text-white border-zinc-900"
                                    : "bg-white text-zinc-400 border-zinc-200",
                                )}
                              >
                                {d}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {!isDailyBilling && (
                      <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0 shadow-sm">
                          <Clock className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                            Time Slot
                          </span>
                          <div className="text-[13px] font-semibold text-zinc-900 truncate">
                            {timeSlot.start} - {timeSlot.end}{" "}
                            <span className="text-zinc-400 font-normal">
                              ({isMultiDay ? "Daily" : "Single Session"})
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
                        <Calculator className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                          Total Duration
                        </span>
                        <div className="text-[13px] font-bold text-blue-900">
                          {quantity} {isDailyBilling ? (quantity === 1 ? "Day" : "Days") : "Total Hours"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Date Selection Header - Tighter Spacing */}
                  <div className="flex justify-between items-end mb-4 px-1">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5 block">
                        Select Sessions
                      </span>
                      <h3 className="text-xl font-bold text-zinc-900 tracking-tight">
                        Choose Dates
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="flex items-baseline gap-1 justify-end">
                        <span className="text-3xl font-bold text-zinc-900 tracking-tighter">
                          {dateRange?.from && dateRange?.to
                            ? differenceInDays(dateRange.to, dateRange.from) + 1
                            : 0}
                        </span>
                        <span className="text-sm font-bold text-zinc-400">
                          Days
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-medium">
                        Total Duration
                      </p>
                    </div>
                  </div>

                  {/* Calendar - Compact & Refined */}
                  <div className="flex-1 w-full flex justify-center mb-2">
                    <Calendar
                      mode="range"
                      defaultMonth={dateRange?.from || new Date()}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      pagedNavigation
                      disabled={calendarDisabled}
                      modifiers={calendarModifiers}
                      modifiersClassNames={calendarModifiersClassNames}
                      // react-day-picker v9 paints the selected/range days via
                      // the day button's data-attributes (bg-primary = black by
                      // theme). Override them to the rental blue so the calendar
                      // matches the "Selected" legend.
                      className="bg-transparent pointer-events-auto [&_[data-selected-single=true]]:!bg-[#4880FF] [&_[data-selected-single=true]]:!text-white [&_[data-range-start=true]]:!bg-[#4880FF] [&_[data-range-start=true]]:!text-white [&_[data-range-end=true]]:!bg-[#4880FF] [&_[data-range-end=true]]:!text-white [&_[data-range-middle=true]]:!bg-blue-100 [&_[data-range-middle=true]]:!text-zinc-800"
                      classNames={{
                        months:
                          "flex flex-col md:flex-row space-y-4 md:space-x-8 md:space-y-0",
                        month: "space-y-4",
                        caption:
                          "flex justify-center pt-1 relative items-center mb-4",
                        caption_label: "text-sm font-semibold text-zinc-800",
                        nav: "space-x-1 flex items-center",
                        nav_button:
                          "h-7 w-7 bg-white border border-zinc-200 p-0 hover:bg-zinc-100 transition-colors rounded-full shadow-sm flex items-center justify-center",
                        nav_button_previous: "absolute left-1",
                        nav_button_next: "absolute right-1",
                        table: "w-full border-collapse space-y-1",
                        head_row: "flex",
                        head_cell:
                          "text-zinc-400 rounded-md w-9 font-medium text-[0.75rem] text-center",
                        row: "flex w-full mt-2",
                        cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-blue-100 [&:has([aria-selected].day-range-start)]:rounded-l-full [&:has([aria-selected].day-range-end)]:rounded-r-full first:[&:has([aria-selected])]:rounded-l-full last:[&:has([aria-selected])]:rounded-r-full focus-within:relative focus-within:z-20",
                        day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-zinc-100 rounded-full transition-colors",
                        day_selected:
                          "bg-[#4880FF] text-white hover:bg-[#3D70EF] focus:bg-[#4880FF] rounded-full font-semibold",
                        day_today:
                          "bg-zinc-100 text-zinc-900 font-bold ring-1 ring-inset ring-zinc-300 rounded-full",
                        day_outside:
                          "text-zinc-300 opacity-40 aria-selected:bg-blue-50 aria-selected:text-zinc-300",
                        day_disabled:
                          "text-zinc-300 line-through decoration-red-400 decoration-2 cursor-not-allowed opacity-60",
                        day_range_start: "day-range-start rounded-full",
                        day_range_end: "day-range-end rounded-full",
                        day_range_middle:
                          "aria-selected:bg-blue-100 aria-selected:text-zinc-800 rounded-none",
                        day_hidden: "invisible",
                      }}
                    />
                  </div>

                  {/* Legend - matches Cast/Crew availability legend */}
                  <div className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-zinc-100 pt-6 text-[11px] font-normal tracking-wide text-zinc-700">
                    <span className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-zinc-200" />
                      Available
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 rounded-full bg-[#4880FF]" />
                      Selected
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="relative flex h-3.5 w-3.5 items-center justify-center overflow-hidden rounded-full border-2 border-red-300">
                        <span className="absolute h-[1.5px] w-[200%] rotate-45 bg-red-300" />
                      </span>
                      Booked
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 rounded-full bg-orange-500" />
                      Tentative
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 rounded-full bg-zinc-400" />
                      On Leave
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Right Column: Checkout Summary */}
            <div className="w-full md:w-96 bg-zinc-50 border-l border-zinc-200 p-6 flex flex-col h-full relative">
              <div className="mb-6">
                <h3 className="font-bold text-[22px] text-zinc-900 leading-tight">
                  {bookingStep === "summary" && "Booking Summary"}
                  {bookingStep === "payment" && "Select Payment"}
                  {bookingStep === "otp" && "Verify Booking"}
                </h3>
                {bookingStep === "summary" && (
                  <p className="text-sm text-zinc-500 font-medium mt-1">
                    Review pricing and details
                  </p>
                )}
              </div>

              {bookingStep === "summary" && (
                <div className="bg-white rounded-[32px] border border-zinc-200 shadow-sm p-5 space-y-4">
                  {/* Date Range Section */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                        START
                      </p>
                      <p className="text-[15px] font-bold text-zinc-900 leading-tight">
                        {dateRange?.from
                          ? format(dateRange.from, "MMM dd, yyyy")
                          : "—"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-zinc-300" />
                    <div className="space-y-0.5 text-right">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                        END
                      </p>
                      <p className="text-[15px] font-bold text-zinc-900 leading-tight">
                        {dateRange?.to
                          ? format(dateRange.to, "MMM dd, yyyy")
                          : "—"}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-zinc-100" />

                  {/* Location Section */}
                  <button
                    type="button"
                    onClick={() => setIsLocationModalOpen(true)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                        LOCATION
                      </p>
                      <p className="text-[15px] font-bold text-zinc-900 leading-tight">
                        {selectedLocation?.name || "Assign Location"}
                      </p>
                      {selectedLocation && locationSubtitle(selectedLocation) && (
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                          {locationSubtitle(selectedLocation)}
                        </p>
                      )}
                    </div>
                    <div className="bg-blue-50 text-[#4880FF] px-3 py-1 rounded-full flex items-center gap-1.5 border border-blue-100">
                      <MapPin className="h-3 w-3" />
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        {selectedLocation ? "Change" : "Select"}
                      </span>
                    </div>
                  </button>

                  <div className="h-px bg-zinc-100" />

                  {/* Call Sheet Section */}
                  <button
                    type="button"
                    onClick={() => setIsCallSheetModalOpen(true)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                        CALL SHEET
                      </p>
                      <p className="text-[15px] font-bold text-zinc-900 leading-tight">
                        {selectedCallSheet?.label || "Select Call Sheet"}
                      </p>
                    </div>
                    <div className="bg-[#FEFCE8] text-[#A16207] px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#FEF08A]/50">
                      {(() => {
                        const Icon = selectedCallSheet
                          ? iconForOption(selectedCallSheet)
                          : Sun;
                        return <Icon className="h-3 w-3" />;
                      })()}
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        {selectedCallSheet?.time || "Pick time"}
                      </span>
                    </div>
                  </button>

                  <div className="h-px bg-zinc-100" />

                  {/* Pricing Breakdown */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 text-[13px] font-medium">
                        Rate (
                        {dateRange?.from && dateRange?.to
                          ? differenceInDays(dateRange.to, dateRange.from) + 1
                          : 0}{" "}
                        days)
                      </span>
                      <span className="text-[14px] font-bold text-zinc-900">
                        ₹{financials.baseCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 text-[13px] font-medium">
                        GST ({financials.taxRate ?? 18}%)
                      </span>
                      <span className="text-[14px] font-bold text-zinc-900">
                        ₹{financials.gst.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-zinc-200" />

                  {/* Total */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-zinc-500 text-sm font-medium pb-0.5">
                        Total Payable
                      </span>
                      <span className="text-[26px] font-black text-zinc-900 tracking-tight leading-none">
                        ₹{financials.netPayable.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {bookingStep === "payment" && (
                <div className="space-y-4">
                  <p className="text-sm text-zinc-500 mb-4 font-medium">
                    Select Payment Method
                  </p>

                  <div
                    onClick={() => setPaymentMethod("online")}
                    className={cn(
                      "group relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 overflow-hidden",
                      paymentMethod === "online"
                        ? "border-blue-600 bg-blue-50/40 shadow-sm"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50",
                    )}
                  >
                    <div className="flex items-start justify-between relative z-10">
                      <div className="flex gap-3">
                        <div
                          className={cn(
                            "mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200",
                            paymentMethod === "online"
                              ? "border-blue-600 bg-blue-600"
                              : "border-zinc-300",
                          )}
                        >
                          {paymentMethod === "online" && (
                            <Check
                              className="h-3 w-3 text-white"
                              strokeWidth={3}
                            />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-zinc-900">
                            Pay Full Amount Online
                          </h4>
                          <p className="text-xs text-zinc-500 mt-1">
                            Credit/Debit Card, UPI, Netbanking
                          </p>
                        </div>
                      </div>
                      <CreditCard
                        className={cn(
                          "h-5 w-5 transition-colors",
                          paymentMethod === "online"
                            ? "text-blue-600"
                            : "text-zinc-400",
                        )}
                      />
                    </div>
                  </div>

                  <div
                    onClick={() => setPaymentMethod("cash")}
                    className={cn(
                      "group relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
                      paymentMethod === "cash"
                        ? "border-blue-600 bg-blue-50/40 shadow-sm"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50",
                    )}
                  >
                    <div className="flex items-start justify-between relative z-10">
                      <div className="flex gap-3">
                        <div
                          className={cn(
                            "mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200",
                            paymentMethod === "cash"
                              ? "border-blue-600 bg-blue-600"
                              : "border-zinc-300",
                          )}
                        >
                          {paymentMethod === "cash" && (
                            <Check
                              className="h-3 w-3 text-white"
                              strokeWidth={3}
                            />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-zinc-900">
                            Pay at Studio
                          </h4>
                          <p className="text-xs text-zinc-500 mt-1">
                            Book with small fee, pay rest at venue
                          </p>
                        </div>
                      </div>
                      <Banknote
                        className={cn(
                          "h-5 w-5 transition-colors",
                          paymentMethod === "cash"
                            ? "text-blue-600"
                            : "text-zinc-400",
                        )}
                      />
                    </div>

                    {/* Timeline Visualization for Cash Flow */}
                    {paymentMethod === "cash" && (
                      <div className="mt-3 pt-3 border-t border-blue-100/50 animate-in fade-in slide-in-from-top-1 duration-300">
                        <div className="relative pl-1 pt-2 space-y-3">
                          {/* Connecting Line */}
                          <div className="absolute left-[13px] top-3 bottom-6 w-0.5 bg-zinc-100"></div>

                          {/* Step 1 */}
                          <div className="relative flex gap-3">
                            <div className="mt-0.5 h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 z-10 shadow-sm ring-4 ring-white">
                              1
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wide mb-1">
                                Booking Confirmation Charges
                              </p>
                              <div className="bg-white border border-blue-200 p-2 rounded-lg flex justify-between items-center shadow-sm">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-sm font-bold text-zinc-900">
                                    ₹10
                                  </span>
                                  <span className="text-[10px] text-zinc-500">
                                    Platform Fee
                                  </span>
                                </div>
                                <span className="text-[10px] font-medium text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded shadow-sm">
                                  Generates OTP
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Step 2 */}
                          <div className="relative flex gap-3">
                            <div className="mt-0.5 h-5 w-5 rounded-full bg-white border-2 border-zinc-200 text-zinc-400 flex items-center justify-center text-[10px] font-bold shrink-0 z-10 ring-4 ring-white">
                              2
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1">
                                Pay at Studio
                              </p>
                              <div className="bg-zinc-50 border border-zinc-200 p-2 rounded-lg flex justify-between items-center">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-sm font-bold text-zinc-700">
                                    ₹
                                    {(
                                      financials.netPayable - 10
                                    ).toLocaleString()}
                                  </span>
                                  <span className="text-[10px] text-zinc-500">
                                    Balance
                                  </span>
                                </div>
                                <span className="text-[10px] text-zinc-400 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                                  Cash / UPI
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex gap-2 items-start bg-blue-50 p-2.5 rounded-lg border border-blue-100">
                          <Info className="h-4 w-4 shrink-0 text-blue-600 mt-0.5" />
                          <p className="text-xs text-blue-800 leading-snug font-[Inter]">
                            You&apos;ll receive a <b>booking OTP</b> immediately
                            after paying the ₹10 fee. Show this OTP at the
                            studio to verify and start your session.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {bookingStep === "otp" && (
                <div
                  className="flex-1 flex flex-col items-center justify-center text-center border border-zinc-200 rounded-2xl shadow-md p-6 bg-white"
                >
                  {/* Shield Icon */}
                  <div className="h-16 w-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-6">
                    <Shield className="h-8 w-8 text-[#4880FF]" />
                  </div>

                  <h4
                    className="text-zinc-900 mb-1"
                    style={{ fontSize: "16px", fontWeight: 700 }}
                  >
                    Enter Verification Code
                  </h4>
                  <p className="text-xs text-zinc-500 mb-6 max-w-[260px] leading-normal">
                    A 6-digit OTP has been sent to your registered mobile number
                  </p>

                  {/* OTP Inputs */}
                  <div className="flex justify-center gap-2.5 mb-6">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        className="w-11 h-13 text-center text-lg border-2 border-zinc-200 rounded-xl bg-white focus:border-[#4880FF] focus:ring-4 focus:ring-blue-50 focus:outline-none transition-all duration-200"
                        style={{ fontWeight: 700 }}
                      />
                    ))}
                  </div>

                  {/* Resend Link */}
                  <p className="text-xs text-zinc-400 mb-8">
                    Didn&apos;t receive the code?{" "}
                    <button className="text-[#4880FF] font-medium hover:underline">
                      Resend OTP
                    </button>
                  </p>

                  {/* Amount Card */}
                  <div className="w-full bg-white rounded-xl border border-zinc-100 p-4 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="text-left">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-0.5">
                          Total Payable at Venue
                        </p>
                        <p
                          className="text-xl text-zinc-900"
                          style={{ fontWeight: 700 }}
                        >
                          ₹{financials.netPayable.toLocaleString()}
                        </p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Check className="h-5 w-5 text-emerald-600" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-auto flex items-stretch gap-3 pt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (bookingStep === "summary") setIsBookingOpen(false);
                    else if (bookingStep === "payment")
                      setBookingStep("summary");
                    else if (bookingStep === "otp") setBookingStep("payment");
                  }}
                  className="h-12 shrink-0 rounded-xl border-zinc-200 px-6 font-semibold hover:bg-zinc-100 text-zinc-700"
                >
                  {bookingStep === "summary" ? "Cancel" : "Back"}
                </Button>
                <Button
                  onClick={handleBookingConfirm}
                  disabled={
                    isLoading ||
                    (bookingStep === "payment" && !paymentMethod) ||
                    (bookingStep === "otp" && otp.join("").length < 6)
                  }
                  className="h-auto min-h-12 min-w-0 flex-1 whitespace-normal rounded-xl bg-[#4880FF] px-3 py-2 text-center text-[13px] font-semibold leading-tight text-white shadow-lg shadow-blue-200 transition-all hover:bg-[#4880FF]/90 hover:shadow-blue-300"
                >
                  {isLoading
                    ? "Processing..."
                    : bookingStep === "summary"
                      ? "Proceed to Payment"
                      : bookingStep === "payment"
                        ? paymentMethod === "online"
                          ? `Pay ₹${financials.netPayable.toLocaleString()} Now`
                          : "Pay ₹10 & Get OTP"
                        : "Verify & Confirm"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    )}

    <AssignLocationModal
      isOpen={isLocationModalOpen}
      selected={selectedLocation}
      onSave={(loc) => {
        setSelectedLocation(loc);
        setIsLocationModalOpen(false);
      }}
      onClose={() => setIsLocationModalOpen(false)}
    />

    <CallSheetSelectModal
      isOpen={isCallSheetModalOpen}
      selected={selectedCallSheet}
      onSelect={(sheet) => {
        setSelectedCallSheet(sheet);
        setIsCallSheetModalOpen(false);
      }}
      onClose={() => setIsCallSheetModalOpen(false)}
    />
    </>
  );
};
