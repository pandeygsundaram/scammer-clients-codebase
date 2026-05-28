import { AdDay } from "@/types/newspaper";
import { PublicationDeadline } from "../../config/types";
import { useMemo, useState } from "react";
import { formatBookingDate, formatCompactPrice, getCalendarMonthDays, getDeadlineForPublicationDay, getDeadlineStatusForDate, normalizeDayName, parseLocalDate } from "../../config/detailsDrawer.helpers";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/features/cast-crew/components/Settings/settings/profile/DateField";

export function AvailabilityCalendar({
  dailyPricing,
  deadlines,
  getDayPrice,
  selectedBookingDates,
  onToggleBookingDate,
}: {
  dailyPricing: AdDay[];
  deadlines: PublicationDeadline[];
  getDayPrice: (dayName: string) => { price: number; multiplier: number };
  selectedBookingDates: string[];
  onToggleBookingDate: (date: Date) => void;
}) {
  const [open, setOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  const calendarDays = useMemo(
    () => getCalendarMonthDays(calendarMonth),
    [calendarMonth],
  );

  const monthLabel = calendarMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

const selectedAmount = useMemo(() => {
  return selectedBookingDates.reduce((total, dateString) => {
    const date = parseLocalDate(dateString);

    const dayName = date.toLocaleDateString('en-US', {
      weekday: 'long',
    });

    const { price } = getDayPrice(dayName);

    return total + Number(price || 0);
  }, 0);
}, [selectedBookingDates, getDayPrice]);

  const getDayDataByDate = (date: Date) => {
    const dayKey = normalizeDayName(
      date.toLocaleDateString('en-US', { weekday: 'long' }),
    );

    return dailyPricing.find((item) => normalizeDayName(item.day) === dayKey);
  };

  const goToPreviousMonth = () => {
    setCalendarMonth((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() - 1);
      return next;
    });
  };

  const goToNextMonth = () => {
    setCalendarMonth((prev) => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + 1);
      return next;
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-between text-xs h-10 border bg-white border-[#4880FF]/20 text-slate-700 shadow-sm"
        >
          <span className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-[#4880FF]/10 text-[#4880FF]">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <span className="font-medium tracking-wide">
              Book for Another Date
            </span>
          </span>

          <span className="text-[10px] text-[#4880FF] bg-[#4880FF]/10 px-2 py-1 rounded font-semibold">
            View Calendar
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="center"
        side="top"
        className="w-[420px] p-0 rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-[#4880FF]/10 text-[#4880FF] flex items-center justify-center">
              <Calendar className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Advance Booking Calendar
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-slate-400 hover:text-slate-700"
          >
            ×
          </button>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={goToPreviousMonth}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-slate-100 text-slate-600"
            >
              ‹
            </button>

            <p className="text-sm font-bold text-slate-900">{monthLabel}</p>

            <button
              type="button"
              onClick={goToNextMonth}
              className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-slate-100 text-slate-600"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="h-7 flex items-center justify-center text-[11px] font-bold text-slate-600"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
           {calendarDays.map((item) => {
  const actualDayName = item.date.toLocaleDateString('en-US', {
    weekday: 'long',
  });

  const dayData =
    getDayDataByDate(item.date) ?? {
      id: formatBookingDate(item.date),
      day: actualDayName,
      price_multiplier: '1.00',
    };

  const deadline = getDeadlineForPublicationDay(
    deadlines,
    actualDayName,
  );

  const deadlineStatus = getDeadlineStatusForDate(item.date, deadline);

  const price = getDayPrice(dayData.day).price;
  const bookingDate = formatBookingDate(item.date);
  const isSelected = selectedBookingDates.includes(bookingDate);

  return (
    <button
      key={item.key}
      type="button"
      disabled={!item.isCurrentMonth || deadlineStatus.isPassed}
      onClick={() => {
        if (!item.isCurrentMonth || deadlineStatus.isPassed) return;
        onToggleBookingDate(item.date);
      }}
      className={[
        'h-[54px] rounded-lg flex flex-col items-center justify-center transition-all border',
        item.isCurrentMonth
          ? 'bg-slate-50 border-transparent hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5'
          : 'bg-transparent border-transparent opacity-30',
        isSelected
          ? 'bg-[#4880FF] text-white shadow-lg shadow-[#4880FF]/25 hover:bg-[#4880FF]'
          : 'text-slate-700',
        deadlineStatus.isPassed
          ? 'opacity-40 cursor-not-allowed bg-red-50'
          : 'cursor-pointer',
      ].join(' ')}
    >
      <span
        className={[
          'text-[13px] font-semibold leading-none',
          isSelected ? 'text-[#4880FF]' : 'text-slate-700',
        ].join(' ')}
      >
        {item.date.getDate()}
      </span>

      {item.isCurrentMonth && price > 0 && (
        <span
          className={[
            'mt-1 text-[8px] font-bold leading-none',
            isSelected ? 'text-white' : 'text-slate-500',
          ].join(' ')}
        >
          ₹{formatCompactPrice(price)}
        </span>
      )}
    </button>
  );
})}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full border border-[#4880FF]" />
                <span className="text-[10px] font-medium text-slate-500">
                  Today
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#4880FF]" />
                <span className="text-[10px] font-medium text-slate-500">
                  Selected
                </span>
              </div>
            </div>

            <p className="text-xs font-medium text-slate-500">
              Amt:{' '}
              <span className="font-bold text-[#4880FF]">
                ₹{Math.round(selectedAmount).toLocaleString('en-IN')}
              </span>
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}