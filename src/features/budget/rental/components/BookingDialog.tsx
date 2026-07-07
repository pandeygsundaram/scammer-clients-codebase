import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { addDays, differenceInDays, format } from "date-fns";
import { cn } from "@/lib/utils";
import { BookingConfirmation } from "./BookingConfirmation";
import { useMemo, useState } from "react";
import { CrewSelection } from "./CrewSelection";
import { loadRazorpay } from "@/lib/scripts/razorPay";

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
}: BookingDialogProps) => {
  const [bookingStep, setBookingStep] = useState<"summary" | "payment" | "otp">(
    "summary",
  );
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "online" | null>(
    null,
  );
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  // Generate booking reference data
  const bookingRef = useMemo(() => {
    const id = `BK${Date.now().toString(36).toUpperCase().slice(-6)}${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    const txnId = `TXN${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const invoiceNo = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    return { id, txnId, invoiceNo };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingSuccess]);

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
      if (paymentMethod === "online") {
        // Mock Online Payment
        handleRazorpayPayment();
        // setBookingSuccess(true);
      } else if (paymentMethod === "cash") {
        setBookingStep("otp");
      }
    } else if (bookingStep === "otp") {
      setBookingSuccess(true);
    }
  };

  const handleRazorpayPayment = async () => {
    try {
      const isLoaded = await loadRazorpay();

      if (!isLoaded) {
        alert("Razorpay failed to load");
        return;
      }

      // CLOSE YOUR DIALOG FIRST
      setIsBookingOpen(false);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

        amount: financials.netPayable * 100,

        currency: "INR",

        name: "CineArtery",

        description: "Studio Booking Payment",

        image: "/logo.png",

        handler: function (response: any) {
          console.log("Payment Success:", response);

          setBookingSuccess(true);

          setBookingStep("summary");

          setPaymentMethod(null);

          // reopen success modal
          setIsBookingOpen(true);
        },

        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9999999999",
        },

        notes: {
          bookingId: bookingRef.id,
        },

        theme: {
          color: "#4880FF",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (error) {
      console.error("Razorpay Error:", error);
    }
  };

  return (
    <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
      <DialogContent className="!max-w-6xl p-0 overflow-hidden bg-zinc-50 h-[80vh] flex flex-col">
        <DialogTitle className="sr-only">Booking Confirmation</DialogTitle>
        <DialogDescription className="sr-only">
          Review your session details and confirm booking.
        </DialogDescription>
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
            onClose={() => {
              setIsBookingOpen(false);
              setBookingSuccess(false);
              setBookingStep("summary");
              setPaymentMethod(null);
              setOtp(["", "", "", "", "", ""]);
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

              {(isHourlyBilling || isDailyBilling) && dateRange?.from ? (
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
                      disabled={[
                        {
                          from: addDays(new Date(), 5),
                          to: addDays(new Date(), 7),
                        },
                        {
                          from: addDays(new Date(), 20),
                          to: addDays(new Date(), 22),
                        },
                      ]}
                      className="bg-transparent pointer-events-auto"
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
                        cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-orange-100 [&:has([aria-selected].day-range-start)]:rounded-l-full [&:has([aria-selected].day-range-end)]:rounded-r-full first:[&:has([aria-selected])]:rounded-l-full last:[&:has([aria-selected])]:rounded-r-full focus-within:relative focus-within:z-20",
                        day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-zinc-100 rounded-full transition-colors",
                        day_selected:
                          "bg-orange-500 text-white hover:bg-orange-600 focus:bg-orange-500 rounded-full font-semibold",
                        day_today:
                          "bg-zinc-100 text-zinc-900 font-bold ring-1 ring-inset ring-zinc-300 rounded-full",
                        day_outside:
                          "text-zinc-300 opacity-40 aria-selected:bg-orange-50 aria-selected:text-zinc-300",
                        day_disabled:
                          "text-zinc-300 line-through decoration-red-400 decoration-2 cursor-not-allowed opacity-60",
                        day_range_start: "day-range-start rounded-full",
                        day_range_end: "day-range-end rounded-full",
                        day_range_middle:
                          "aria-selected:bg-orange-100 aria-selected:text-zinc-800 rounded-none",
                        day_hidden: "invisible",
                      }}
                    />
                  </div>

                  {/* Legend - Compact */}
                  <div className="flex items-center justify-center gap-6 mt-auto border-t border-zinc-100 pt-6">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-white border-2 border-zinc-200"></div>
                      <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide">
                        Available
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-zinc-900 shadow-sm"></div>
                      <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                        Selected
                      </span>
                    </div>
                    <div className="flex items-center gap-2 opacity-50">
                      <div className="h-2 w-2 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center">
                        <div className="w-[0.5px] h-full bg-zinc-300 rotate-45"></div>
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
                        Booked
                      </span>
                    </div>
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

                  {/* Call Sheet Section */}
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                        CALL SHEET
                      </p>
                      <p className="text-[15px] font-bold text-zinc-900 leading-tight">
                        Regular
                      </p>
                    </div>
                    <div className="bg-[#FEFCE8] text-[#A16207] px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#FEF08A]/50">
                      <Sun className="h-3 w-3" />
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        07AM – 06PM
                      </span>
                    </div>
                  </div>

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
                        GST ({financials.gstPercent ?? 18}%)
                      </span>
                      <span className="text-[14px] font-bold text-zinc-900">
                        ₹{financials.gst.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-zinc-200" />

                  {/* Total & Advance */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-zinc-500 text-sm font-medium pb-0.5">
                        Total Payable
                      </span>
                      <span className="text-[26px] font-black text-zinc-900 tracking-tight leading-none">
                        ₹{financials.netPayable.toLocaleString()}
                      </span>
                    </div>

                    <div className="bg-[#FEF9C3] rounded-2xl p-3.5 flex justify-between items-center border border-[#FEF08A] shadow-sm">
                      <span className="text-[13px] font-bold text-zinc-900">
                        Advance (30%)
                      </span>
                      <span className="text-[17px] font-bold text-zinc-900">
                        ₹{financials.advanceAmount.toLocaleString()}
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

              <div className="mt-auto pt-6 grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (bookingStep === "summary") setIsBookingOpen(false);
                    else if (bookingStep === "payment")
                      setBookingStep("summary");
                    else if (bookingStep === "otp") setBookingStep("payment");
                  }}
                  className="h-12 rounded-xl border-zinc-200 font-semibold hover:bg-zinc-100 text-zinc-700"
                >
                  {bookingStep === "summary" ? "Cancel" : "Back"}
                </Button>
                <Button
                  onClick={handleBookingConfirm}
                  disabled={
                    (bookingStep === "payment" && !paymentMethod) ||
                    (bookingStep === "otp" && otp.join("").length < 6)
                  }
                  className="h-12 rounded-xl bg-[#4880FF] hover:bg-[#4880FF]/90 text-white font-semibold shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all"
                >
                  {bookingStep === "summary" && "Confirm"}
                  {bookingStep === "payment" &&
                    (paymentMethod === "online" ? "Pay Now" : "Generate OTP")}
                  {bookingStep === "otp" && "Verify & Book"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
