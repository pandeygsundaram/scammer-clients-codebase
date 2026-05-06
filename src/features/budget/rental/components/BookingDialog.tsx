import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Calculator,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  X,
} from "lucide-react";
import { ImageWithFallback } from "./ImageWithFallback";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";
import { differenceInDays, format } from "date-fns";
import { cn } from "@/lib/utils";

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
}: BookingDialogProps) => {
  return (
    <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
      <DialogContent className="w-[90vw] !max-w-6xl p-0 gap-0 overflow-hidden sm:rounded-[32px] border-none shadow-2xl bg-white text-left">
        <DialogTitle className="sr-only">Booking Dialog</DialogTitle>
        <DialogDescription className="sr-only">
          Select dates and review pricing for your studio booking.
        </DialogDescription>
        {bookingSuccess ? (
          <div className="p-12 flex flex-col items-center justify-center text-center max-w-lg mx-auto min-h-[500px]">
            <div className="h-24 w-24 rounded-full bg-green-50 flex items-center justify-center mb-6 animate-in zoom-in duration-300">
              <Check className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-zinc-900 mb-2">
              Booking Request Sent
            </h2>
            <p className="text-zinc-500 mb-8 leading-relaxed max-w-sm mx-auto">
              Your request for <strong>{product.title}</strong> has been
              received. We have sent a confirmation email to{" "}
              <strong>user@example.com</strong> with the payment link.
            </p>
            <Button
              onClick={() => {
                setIsBookingOpen(false);
                setBookingSuccess(false);
              }}
              className="w-full h-12 text-base font-semibold bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all hover:scale-[1.02]"
            >
              Return to Studio
            </Button>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row h-full md:min-h-[600px]">
            {/* Left Column: Calendar & Selection */}
            <div className="flex-1 p-6 bg-white flex flex-col font-sans">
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

              {billingMode === "hourly" && dateRange?.from ? (
                <div className="flex-1 flex flex-col pt-2">
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5 block">
                        Review Schedule
                      </span>
                      <h3 className="text-xl font-bold text-zinc-900 tracking-tight">
                        Session Details
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500">
                          <CalendarDays className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                            Selected Dates
                          </span>
                          <div className="text-sm font-semibold text-zinc-900">
                            {dateRange?.from
                              ? format(dateRange.from, "PPP")
                              : "Select date"}
                            {dateRange?.to &&
                              dateRange.to !== dateRange.from &&
                              ` - ${format(dateRange.to, "PPP")}`}
                          </div>
                        </div>
                      </div>

                      {isMultiDay && (
                        <div className="pl-11">
                          <div className="flex gap-1.5 flex-wrap">
                            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-bold border transition-colors",
                                  selectedDays.includes(i)
                                    ? "bg-zinc-900 text-white border-zinc-900"
                                    : "bg-white text-zinc-300 border-zinc-200",
                                )}
                              >
                                {d}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-zinc-500">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                          Time Slot
                        </span>
                        <div className="text-sm font-semibold text-zinc-900">
                          {timeSlot.start} - {timeSlot.end}{" "}
                          <span className="text-zinc-400 font-normal">
                            ({isMultiDay ? "Daily" : "Single Session"})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-white border border-blue-100 flex items-center justify-center text-blue-600">
                        <Calculator className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                          Total Duration
                        </span>
                        <div className="text-sm font-bold text-blue-900">
                          {quantity} Total Hours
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
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      className="p-0 w-full"
                      classNames={{
                        months:
                          "flex flex-col sm:flex-row space-y-4 sm:space-x-8 sm:space-y-0 justify-center w-full",
                        month: "space-y-4 w-full",
                        caption:
                          "flex justify-start pt-1 relative items-center mb-3 pl-2",
                        caption_label: "text-sm font-bold text-zinc-900",
                        nav: "space-x-1 flex items-center absolute right-0 top-0",
                        nav_button:
                          "h-7 w-7 bg-white border border-zinc-100 text-zinc-500 p-0 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-200 rounded-md flex items-center justify-center transition-all shadow-sm",
                        nav_button_previous: "static mr-1",
                        nav_button_next: "static",
                        table: "w-full border-collapse",
                        head_row: "flex justify-between mb-2",
                        head_cell:
                          "text-zinc-400 rounded-md w-9 font-medium text-[0.65rem] uppercase tracking-wider text-center",
                        row: "flex w-full mt-1 justify-between",
                        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-lg [&:has([aria-selected].day-outside)]:bg-zinc-50 [&:has([aria-selected])]:bg-zinc-50 first:[&:has([aria-selected])]:rounded-l-lg last:[&:has([aria-selected])]:rounded-r-lg focus-within:relative focus-within:z-20",
                        day: "h-9 w-9 p-0 font-medium aria-selected:opacity-100 hover:bg-zinc-100 hover:text-zinc-900 rounded-lg transition-all text-zinc-600 text-xs",
                        day_range_start: "day-range-start",
                        day_range_end: "day-range-end",
                        day_selected:
                          "bg-zinc-900 text-white shadow-md shadow-zinc-200 hover:bg-zinc-800 hover:text-white focus:bg-zinc-900 focus:text-white",
                        day_today: "bg-zinc-50 text-zinc-900 font-bold",
                        day_outside: "text-zinc-300 opacity-30",
                        day_disabled: "text-zinc-300 opacity-30",
                        day_range_middle:
                          "aria-selected:bg-zinc-50 aria-selected:text-zinc-900 rounded-none",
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

            {/* Right Column: Summary */}
            <div className="w-full md:w-[420px] bg-zinc-50/50 border-l border-zinc-100 p-8 flex flex-col relative">
              <button
                onClick={() => setIsBookingOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-white border border-zinc-200 text-zinc-400 hover:text-zinc-900 hover:border-zinc-300 transition-all"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-8 mt-2">
                <h3 className="text-xl font-bold text-zinc-900">
                  Cost Summary
                </h3>
                <p className="text-sm text-zinc-500 font-medium mt-1">
                  Review pricing and details
                </p>
              </div>

              {/* Date & Time Summary */}
              <div className="bg-white rounded-2xl p-4 border border-zinc-100 mb-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                      Start
                    </span>
                    <p className="text-sm font-bold text-zinc-900 mt-1">
                      {dateRange?.from
                        ? format(dateRange.from, "MMM dd, yyyy")
                        : "-"}
                    </p>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-zinc-50 flex items-center justify-center">
                    <ArrowLeft className="h-4 w-4 text-zinc-400 rotate-180" />
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                      End
                    </span>
                    <p className="text-sm font-bold text-zinc-900 mt-1">
                      {dateRange?.to
                        ? format(dateRange.to, "MMM dd, yyyy")
                        : "-"}
                    </p>
                  </div>
                </div>
                {billingMode === "hourly" && (
                  <div className="pt-4 border-t border-zinc-50 flex justify-between items-center">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                      Time Slot
                    </span>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-sm font-bold text-zinc-900">
                        {timeSlot.start} - {timeSlot.end}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Cost Breakdown */}
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500 font-medium">
                    Rate (
                    {dateRange?.from && dateRange?.to
                      ? differenceInDays(dateRange.to, dateRange.from) + 1
                      : 0}{" "}
                    days)
                  </span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.baseCost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500 font-medium">GST (18%)</span>
                  <span className="font-bold text-zinc-900">
                    ₹{financials.gst.toLocaleString()}
                  </span>
                </div>
                {financials.labCost > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-500 font-medium">
                      Lab & Add-ons
                    </span>
                    <span className="font-bold text-zinc-900">
                      ₹{financials.labCost.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="mt-auto space-y-6">
                <div className="flex justify-between items-end border-t border-dashed border-zinc-200 pt-6">
                  <span className="text-base font-medium text-zinc-500 pb-1">
                    Total Payable
                  </span>
                  <span className="text-3xl font-bold text-zinc-900 tracking-tight">
                    ₹{financials.netPayable.toLocaleString()}
                  </span>
                </div>

                <div className="bg-[#FEF9C3] rounded-xl p-4 flex justify-between items-center border border-[#FEF08A]">
                  <span className="text-sm font-bold text-yellow-900">
                    Advance (30%)
                  </span>
                  <span className="text-xl font-bold text-purple-900">
                    ₹{financials.advanceAmount.toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsBookingOpen(false)}
                    className="h-12 rounded-xl border-zinc-200 font-semibold hover:bg-zinc-100 text-zinc-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => setBookingSuccess(true)}
                    className="h-12 rounded-xl bg-[#4880FF] hover:bg-[#4880FF]/90 text-white font-semibold shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all"
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
