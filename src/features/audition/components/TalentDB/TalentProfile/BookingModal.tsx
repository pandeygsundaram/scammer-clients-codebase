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
import { cartAPI } from "@/lib/api/cart";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import { useAuditionStore } from "@/store/useAuditionStore";

type Step = "selection" | "payment" | "verify" | "success";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: any;
  bookingType: "daily" | "monthly" | "project";
  rateData: any;
}

const SHIFTS = [
  { id: "regular", label: "Regular", time: "07AM – 06PM", hours: "11 hrs" },
  { id: "afternoon", label: "Afternoon", time: "02PM – 10PM", hours: "8 hrs" },
  { id: "night", label: "Night", time: "07PM – 02AM", hours: "7 hrs" },
  { id: "early_morning", label: "Early Morning", time: "04AM – 10AM", hours: "6 hrs" },
];

const getShiftIcon = (id: string) => {
  switch (id) {
    case "regular": return Sun;
    case "afternoon": return CloudSun;
    case "night": return Moon;
    case "early_morning": return Sunrise;
    default: return Sun;
  }
};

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
  const [selectedShift, setSelectedShift] = useState(SHIFTS[0]);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "studio">("online");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [fetchedEndDate, setFetchedEndDate] = useState<Date | null>(null);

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

        if (res?.data && Array.isArray(res.data)) {
          const newBlocked: string[] = [];
          res.data.forEach((item: any) => {
            if (item?.non_availability) {
              Object.keys(item.non_availability).forEach(date => {
                newBlocked.push(date);
              });
            }
          });
          setBlockedDates(prev => Array.from(new Set([...prev, ...newBlocked])));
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

  const duration = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return 0;
    return differenceInDays(dateRange.to, dateRange.from) + 1;
  }, [dateRange]);

  const pricing = useMemo(() => {
    const rate = rateData?.rate || rateData?.total || 0;
    const baseAmount = bookingType === "daily" ? rate * duration : rate;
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
  }, [rateData, duration, bookingType]);

  const handleConfirmSelection = () => {
    setStep("payment");
  };


  const handleInitiatePayment = async () => {
    setIsLoading(true);
    try {
      let paymentInitRes: any;

      if (paymentMethod === "online") {
        toast.loading("Preparing your booking...");
        // 1. Add to cart first
        const cartRes = await cartAPI.addCastCrew({
          user_account: userData?.user_account_id || userData?.id,
          billing_rate: rateData?.id,
          from_date: format(dateRange?.from || new Date(), "yyyy-MM-dd"),
          to_date: format(dateRange?.to || new Date(), "yyyy-MM-dd")
        });

        if (!cartRes?.cart_item_id) {
          throw new Error("Failed to add to cart for processing");
        }

        // 2. Initiate cart payment
        toast.loading("Initiating payment...", { id: "payment" });
        paymentInitRes = await apiClient.post("/api/ad-order/cart-payment/", {
          purpose: "order_payment",
          cart_item_ids: [cartRes.cart_item_id]
        });
        toast.dismiss("payment");
        toast.dismiss();
      } else {
        // Studio flow (Direct booking payment)
        const payload = {
          purpose: "platform_fee",
          booking_data: {
            movie_id: selectedMovie?.id, // Should be dynamic from project context if available
            payment_method: "studio",
            items: [
              {
                cast_crew_items: [
                  {
                    user_account: userData?.user_account_id || userData?.id,
                    billing_rate: rateData?.id,
                    duration: bookingType === "monthly" ? 1 : duration,
                    ...(bookingType === "daily" && {
                      from_date: format(dateRange?.from || new Date(), "yyyy-MM-dd"),
                      to_date: format(dateRange?.to || new Date(), "yyyy-MM-dd"),
                    }),
                  },
                ],
              },
            ],
          },
        };
        paymentInitRes = await apiClient.post("/api/ad-order/create-payment/", payload);
      }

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

            if (paymentMethod === "online") {
              toast.loading("Confirming booking...");
              const bookingRes: any = await apiClient.post("/api/ad-order/order/", {
                transaction_id: transactionId,
                movie: selectedMovie?.movie?.id || selectedMovie?.id // Matches the payload movie id
              });
              toast.dismiss();

              if (bookingRes?.status || bookingRes?.transaction_id || bookingRes?.id || typeof bookingRes === 'object') {
                toast.success("Booking completed successfully!");
                setStep("success");
              } else {
                throw new Error(bookingRes?.message || "Failed to create booking");
              }
            } else {
              setStep("verify"); // Show OTP screen for studio flow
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
      const bookingRes: any = await apiClient.post("/api/ad-order/order/", {
        transaction_id: transactionId,
        movie: selectedMovie?.movie?.id || selectedMovie?.id
      });
      if (bookingRes?.status || bookingRes?.transaction_id || bookingRes?.id || typeof bookingRes === 'object') {
        toast.success("Booking completed successfully!");
        setStep("success");
      } else {
        throw new Error(bookingRes?.message || "Failed to create booking");
      }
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
                      {userData?.user?.department?.name || userData?.acting_type || "Acting"}
                    </Badge>

                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <MapPin className="w-2.5 h-2.5" />
                    {userData?.city || userData?.location || "Chennai, Tamil Nadu"}
                  </div>
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900">Select Dates</h3>
                    <p className="text-[11px] text-zinc-400 font-medium">Choose your booking window</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsShiftModalOpen(true)}
                      className="flex items-center gap-3 px-3 py-1.5 bg-white  transition-all group"
                    >
                      {(() => {
                        const Icon = getShiftIcon(selectedShift.id);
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
                    <div className="flex items-baseline ml-1">
                      <span className="text-[28px] font-semibold text-zinc-900 leading-none">{duration}</span>
                      <span className="text-[12px] font-semibold text-zinc-400 ml-1 tracking-tight">Days</span>
                    </div>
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
                    disabled={(date) =>
                      isBefore(date, startOfToday()) || date < new Date("1900-01-01") || blockedDates.includes(format(date, "yyyy-MM-dd"))
                    }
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
                    }}
                  />
                </div>

                {/* Legend */}
                <div className="flex items-center gap-8 text-[11px] font-normal text-zinc-700 tracking-wide  justify-center pt-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-200" /> Available
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full bg-orange-500" /> Selected
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-200 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute w-[200%] h-[1.5px] bg-zinc-200 rotate-[45deg]" />
                    </div> Booked
                  </div>
                </div>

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
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsShiftModalOpen(true)}
                      className="h-8 bg-zinc-50 text-zinc-400 text-[10px] font-semibold rounded-full hover:bg-zinc-100 px-4"
                    >
                      <Clock className="w-3.5 h-3.5 mr-1.5" />
                      Select shift
                    </Button>
                  </div>

                  <div className="h-px bg-zinc-100 border-dashed border-t" />

                  {/* Cost Breakdown */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[12px] font-medium text-zinc-400">Rate ({duration} days)</span>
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
                      {userData?.user?.department?.name || userData?.acting_type || "Acting"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <MapPin className="w-2.5 h-2.5" />
                    {userData?.city || userData?.location || "Chennai, Tamil Nadu"}
                  </div>
                </div>
              </div>

              {/* Date Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900">Select Dates</h3>
                    <p className="text-[11px] text-zinc-400 font-medium">Choose your booking window</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsShiftModalOpen(true)}
                      className="flex items-center gap-3 px-3 py-1.5 bg-white transition-all group"
                    >
                      {(() => {
                        const Icon = getShiftIcon(selectedShift.id);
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
                    <div className="flex items-baseline ml-1">
                      <span className="text-[28px] font-semibold text-zinc-900 leading-none">{duration}</span>
                      <span className="text-[12px] font-semibold text-zinc-400 ml-1 tracking-tight">Days</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[28px] p-4 flex justify-center items-center relative overflow-hidden">
                  <Calendar
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    className="p-0"
                    disabled={(date) =>
                      isBefore(date, startOfToday()) || date < new Date("1900-01-01") || blockedDates.includes(format(date, "yyyy-MM-dd"))
                    }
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
                    }}
                  />
                </div>

                {/* Legend */}
                <div className="flex items-center gap-8 text-[11px] font-normal text-zinc-700 tracking-wide justify-center pt-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-200" /> Available
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full bg-orange-500" /> Selected
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-200 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute w-[200%] h-[1.5px] bg-zinc-200 rotate-[45deg]" />
                    </div> Booked
                  </div>
                </div>

                <p className="text-center text-[11px] text-zinc-500 font-light">
                  *Dates are subject to studio confirmation
                </p>
              </div>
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
                            You'll receive a <span className="text-blue-600 font-mdeium">booking OTP</span> immediately after paying the ₹10 fee. Show this OTP at the studio to verify and start your session.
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
                    {userData?.user?.department?.name || userData?.acting_type || "Acting"} • {userData?.city || userData?.location || "Chennai"}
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
                      <div className="text-[14px] font-semibold text-zinc-900">Voice & Dialogue</div>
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
                      <div className="text-[14px] font-semibold text-[#4D80FF]">{duration} Total Days</div>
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
                    Didn't receive the code? <button className="text-blue-600 font-bold hover:underline">Resend OTP</button>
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
                  className="h-10 bg-zinc-900 text-white rounded-full font-semibold px-5 text-xs gap-1.5"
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
                          <span>{userData?.city || userData?.location || "Chennai"}</span>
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
                      <div className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md mb-1.5 tracking-wider">BKVYQRQ9S1K</div>
                      <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 text-[9px] font-semibold px-3 py-1 rounded-full">CONFIRMED</Badge>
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
                        <div className="text-[14px] font-semibold text-zinc-900">{format(dateRange?.from!, "MMM dd, yyyy")}</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">Starts at 10:00</div>
                      </div>
                    </div>

                    <div className="flex gap-4 pl-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        <ArrowRight className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Check-out</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{format(dateRange?.to!, "MMM dd, yyyy")}</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">Ends at 18:00</div>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        <Timer className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Duration</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{duration} Production Days</div>
                        <div className="text-[11px] text-zinc-500 font-medium mt-0.5">1 Billing Cycle</div>
                      </div>
                    </div>

                    <div className="flex gap-4 pl-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center flex-shrink-0">
                        {(() => {
                          const Icon = getShiftIcon(selectedShift.id);
                          return <Icon className="w-4 h-4 text-zinc-400" />;
                        })()}
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Call Sheet</div>
                        <div className="text-[14px] font-semibold text-zinc-900">{selectedShift.label} <span className="text-zinc-500 font-medium text-[11px] ml-1">{selectedShift.time}</span></div>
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
                        <div className="text-[14px] font-semibold text-zinc-900">{paymentMethod === "online" ? "Paid Full Online" : "Pay at Studio (Cash)"}</div>
                        <div className="text-[11px] text-emerald-600 font-semibold uppercase tracking-widest mt-0.5">Advance platform fee paid</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-1">Net Payable</div>
                      <div className="text-[24px] font-semibold text-zinc-900 leading-none mb-1">₹{pricing.total.toLocaleString("en-IN")}</div>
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
                      { label: "Booking Created", sub: "REF #BKQI1UZA", active: true },
                      { label: "Payment Mode", sub: "PAY AT STUDIO", active: true },
                      { label: "Notification Via", sub: "EMAIL, APP, MESSAGE", active: true },
                      { label: "Status", sub: "CONFIRMED", active: true },
                      { label: "Last Activity", sub: "09:43PM", active: true },
                      { label: "Session Time", sub: "APR 09 • 10:00", active: true },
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
            <div className="w-[400px] bg-white rounded-3xl shadow-2xl p-6 transform animate-in fade-in zoom-in duration-300">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-zinc-900">Select Call Sheet</h4>
                  <p className="text-[12px] text-zinc-500 font-medium">Choose your shift timing for the booking</p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {SHIFTS.map((shift) => (
                  <button
                    key={shift.id}
                    onClick={() => setSelectedShift(shift)}
                    className={cn(
                      "w-full p-3 rounded-2xl border-2 flex items-center cursor-pointer border-zinc-200 justify-between transition-all",
                      selectedShift.id === shift.id
                        ? "bg-white border-[#4D80FF] shadow-[0_4px_15px_rgba(77,128,255,0.08)]"
                        : "bg-zinc-50/50 hover:border-zinc-400 "
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-xl transition-colors",
                        selectedShift.id === shift.id ? "bg-blue-50" : "bg-white shadow-sm"
                      )}>
                        {(() => {
                          const Icon = getShiftIcon(shift.id);
                          return (
                            <Icon className={cn(
                              "w-5 h-5",
                              selectedShift.id === shift.id ? "text-blue-600" : "text-zinc-400"
                            )} />
                          );
                        })()}
                      </div>
                      <div className="text-left">
                        <div className="text-[15px] font-semibold text-zinc-900 leading-tight mb-0.5">{shift.label}</div>
                        <div className="text-[12px] font-medium text-zinc-400">{shift.time}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="px-2 py-0.5 bg-white border border-zinc-100 rounded-full text-[9px] font-semibold text-zinc-400 uppercase tracking-widest">{shift.hours}</div>
                      {selectedShift.id === shift.id && (
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center ml-auto mt-1.5 shadow-lg shadow-blue-200">
                          <Check className="w-3 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <Button
                onClick={() => setIsShiftModalOpen(false)}
                className="w-full h-12 rounded-2xl bg-[#4D80FF] hover:bg-[#3D70EF] text-white font-semibold text-[15px] shadow-md"
              >
                Confirm Shift
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

