"use client";

import { useMemo, useState } from "react";
import { OrderBooking } from "../types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { bookingStatusConfig, inventoryTypeConfig } from "../config";

export function BookingCalendarView({
  bookings,
  onViewBooking,
}: {
  bookings: OrderBooking[];
  onViewBooking: (id: string) => void;
}) {
  const today = new Date("2026-03-14");
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(
    today.toISOString().split("T")[0],
  );

  const monthName = new Date(calYear, calMonth).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;

  const bookingsByDate = useMemo(() => {
    const map: Record<string, OrderBooking[]> = {};
    for (const b of bookings) {
      if (!map[b.date]) map[b.date] = [];
      map[b.date].push(b);
    }
    return map;
  }, [bookings]);

  const todayStr = today.toISOString().split("T")[0];
  const selectedBookings = selectedDate
    ? bookingsByDate[selectedDate] || []
    : [];

  const goToPrev = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else setCalMonth((m) => m - 1);
  };
  const goToNext = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else setCalMonth((m) => m + 1);
  };
  const goToToday = () => {
    setCalMonth(today.getMonth());
    setCalYear(today.getFullYear());
    setSelectedDate(todayStr);
  };

  const formatSelectedDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4">
      {/* Calendar Grid */}
      <Card className="rounded-xl border-zinc-200/80 overflow-hidden">
        <CardContent className="p-0">
          {/* Month Navigation */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 bg-zinc-50/50">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 rounded-lg"
                onClick={goToPrev}
              >
                <ChevronLeft className="h-4 w-4 text-zinc-500" />
              </Button>
              <p
                className="text-[14px] text-zinc-900 min-w-[160px] text-center"
                style={{ fontWeight: 600 }}
              >
                {monthName}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 rounded-lg"
                onClick={goToNext}
              >
                <ChevronRight className="h-4 w-4 text-zinc-500" />
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[11px] rounded-lg gap-1"
              onClick={goToToday}
            >
              <CalendarCheck className="h-3 w-3" />
              Today
            </Button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b border-zinc-100">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div
                key={day}
                className="text-[10px] text-zinc-400 text-center py-2 uppercase tracking-wider"
                style={{ fontWeight: 500 }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7">
            {Array.from({ length: startOffset }, (_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-square border-b border-r border-zinc-50"
              />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayBookings = bookingsByDate[dateStr] || [];
              const count = dayBookings.length;
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              const hasConfirmed = dayBookings.some(
                (b) => b.status === "Confirmed",
              );
              const hasPending = dayBookings.some(
                (b) => b.status === "Pending",
              );
              const hasInProgress = dayBookings.some(
                (b) => b.status === "In Progress",
              );
              const hasCompleted = dayBookings.some(
                (b) => b.status === "Completed",
              );

              return (
                <Button
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    "aspect-square border-b border-r border-zinc-50 flex flex-col items-center justify-center gap-0.5 transition-all relative cursor-pointer group",
                    isSelected &&
                      "bg-[#007FFF]/8 ring-1 ring-inset ring-[#007FFF]/30",
                    !isSelected && count > 0 && "hover:bg-zinc-50",
                    !isSelected && count === 0 && "hover:bg-zinc-50/50",
                  )}
                >
                  <span
                    className={cn(
                      "text-[12px] h-6 w-6 rounded-full flex items-center justify-center transition-colors",
                      isToday && "bg-[#007FFF] text-white",
                      !isToday && isSelected && "text-[#007FFF]",
                      !isToday &&
                        !isSelected &&
                        "text-zinc-700 group-hover:text-zinc-900",
                    )}
                    style={{
                      fontWeight: isToday || isSelected ? 600 : 400,
                    }}
                  >
                    {day}
                  </span>

                  {count > 0 && (
                    <div className="flex items-center gap-0.5">
                      {hasInProgress && (
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                      )}
                      {hasConfirmed && (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      )}
                      {hasPending && (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      )}
                      {hasCompleted && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                    </div>
                  )}

                  {count >= 3 && (
                    <span
                      className="absolute top-1 right-1 text-[8px] h-3.5 min-w-[14px] px-0.5 rounded-full bg-[#007FFF] text-white flex items-center justify-center"
                      style={{ fontWeight: 600 }}
                    >
                      {count}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 px-4 py-2.5 border-t border-zinc-100 bg-zinc-50/30">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              <span className="text-[10px] text-zinc-500">In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span className="text-[10px] text-zinc-500">Confirmed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-[10px] text-zinc-500">Pending</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] text-zinc-500">Completed</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Detail Panel */}
      <div className="space-y-3">
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p
                  className="text-[13px] text-zinc-900"
                  style={{ fontWeight: 600 }}
                >
                  {selectedDate
                    ? formatSelectedDate(selectedDate)
                    : "Select a date"}
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {selectedBookings.length} booking
                  {selectedBookings.length !== 1 ? "s" : ""}
                </p>
              </div>
              {selectedDate === todayStr && (
                <Badge className="text-[10px] bg-[#007FFF]/10 text-[#007FFF] border-[#007FFF]/20 rounded-lg">
                  Today
                </Badge>
              )}
            </div>

            {selectedBookings.length === 0 ? (
              <div className="py-8 flex flex-col items-center gap-2 text-center">
                <div className="h-10 w-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                  <CalendarDays className="h-5 w-5 text-zinc-300" />
                </div>
                <p className="text-[12px] text-zinc-400">
                  No bookings on this date
                </p>
              </div>
            ) : (
              <ScrollArea className="max-h-[460px]">
                <div className="space-y-2">
                  {selectedBookings.map((b) => {
                    const invConf = inventoryTypeConfig[b.inventoryType];
                    const InvIcon = invConf.icon;
                    const sConf = bookingStatusConfig[b.status];

                    return (
                      <button
                        key={b.id}
                        onClick={() => onViewBooking(b.id)}
                        className="w-full text-left p-3 rounded-xl border border-zinc-200/80 hover:border-[#007FFF]/30 hover:bg-[#007FFF]/[0.02] transition-all group cursor-pointer"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className={cn(
                              "h-1.5 w-1.5 rounded-full shrink-0",
                              sConf.dot,
                            )}
                          />
                          <span
                            className="text-[11px] text-zinc-500"
                            style={{ fontWeight: 500 }}
                          >
                            {b.startTime} – {b.endTime}
                          </span>
                          <span className="text-[10px] text-zinc-300">
                            ({b.duration})
                          </span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[9px] px-1.5 py-0 ml-auto",
                              sConf.className,
                            )}
                          >
                            {b.status}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-2 mb-1.5">
                          <div
                            className={cn(
                              "h-6 w-6 rounded-md flex items-center justify-center shrink-0 border",
                              invConf.bg,
                              invConf.border,
                            )}
                          >
                            <InvIcon className={cn("h-3 w-3", invConf.color)} />
                          </div>
                          <p
                            className="text-[12px] text-zinc-900 truncate"
                            style={{ fontWeight: 500 }}
                          >
                            {b.inventoryName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pl-8">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className="h-4 w-4 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                              <span
                                className="text-[7px] text-zinc-500"
                                style={{ fontWeight: 600 }}
                              >
                                {b.clientName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <span className="text-[10px] text-zinc-500 truncate">
                              {b.clientName}
                            </span>
                          </div>
                          <span
                            className="text-[11px] text-zinc-800 shrink-0"
                            style={{ fontWeight: 600 }}
                          >
                            {b.amount}
                          </span>
                        </div>

                        <div className="mt-2 pt-1.5 border-t border-zinc-100 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Eye className="h-3 w-3 text-[#007FFF]" />
                          <span
                            className="text-[10px] text-[#007FFF]"
                            style={{ fontWeight: 500 }}
                          >
                            View in Table
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {selectedBookings.length > 0 && (
          <Card className="rounded-xl border-zinc-200/80">
            <CardContent className="p-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-zinc-50 rounded-lg text-center">
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wide">
                    Revenue
                  </p>
                  <p
                    className="text-[14px] text-zinc-900 mt-0.5"
                    style={{ fontWeight: 700 }}
                  >
                    ₹
                    {selectedBookings
                      .reduce((s, b) => s + b.amountNum, 0)
                      .toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-2 bg-zinc-50 rounded-lg text-center">
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wide">
                    Bookings
                  </p>
                  <p
                    className="text-[14px] text-zinc-900 mt-0.5"
                    style={{ fontWeight: 700 }}
                  >
                    {selectedBookings.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
