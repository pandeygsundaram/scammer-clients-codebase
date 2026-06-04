import { Button } from "@/components/ui/button";
import { Calendar } from "@/features/cast-crew/components/Settings/settings/profile/DateField";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  CalendarIcon,
  CircleCheck,
  Clock,
  FileText,
  UserCog,
} from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import {
  CALL_SHIFTS_NEW_BOOKING,
  engineers,
  projectSuggestions,
  timeSlotsNewBooking,
} from "../../config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { InventoryType } from "../../types";

type Section3Props = {
  isMultiDay: boolean;
  setIsMultiDay: Dispatch<SetStateAction<boolean>>;
  setBookingEndDate: (date: Date | undefined) => void;
  isEquipment: boolean;
  bookingDate: Date | undefined;
  bookingEndDate: Date | undefined;
  setBookingDate: (date: Date | undefined) => void;
  operatorShift: string | null;
  setOperatorShift: Dispatch<React.SetStateAction<string>>;
  setStartTime: (time: string) => void;
  setEndTime: (time: string) => void;
  withOperator: boolean;
  setWithOperator: Dispatch<SetStateAction<boolean>>;
  notes: string;
  setNotes: (notes: string) => void;
  startTime: string;
  endTime: string;
  parseTo24(t: string): number;
  selectedItems: {
    type: InventoryType;
    id: string;
    name: string;
    location: string;
    rate: string;
    rateNum: number;
  }[];
  multiDayCount: number;
  totalRateNum: number;
  durationHours: number;
  duration: string;
  autoAmount: number;
  projectName: string;
  setProjectName: (projectName: string) => void;
  engineer: string;
  setEngineer: (engineer: string) => void;
};

export const Section3 = ({
  isMultiDay,
  setIsMultiDay,
  setBookingEndDate,
  isEquipment,
  bookingDate,
  bookingEndDate,
  setBookingDate,
  operatorShift,
  setOperatorShift,
  setStartTime,
  setEndTime,
  withOperator,
  setWithOperator,
  notes,
  setNotes,
  startTime,
  endTime,
  parseTo24,
  selectedItems,
  multiDayCount,
  totalRateNum,
  autoAmount,
  duration,
  durationHours,
  projectName,
  setProjectName,
  engineer,
  setEngineer,
}: Section3Props) => {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>
          3.
        </div>
        <span
          className="text-[14px] text-zinc-800 uppercase tracking-wider"
          style={{ fontWeight: 600 }}
        >
          Schedule
        </span>
      </div>

      <div className="space-y-2.5">
        {/* Multi-Day Toggle */}
        <button
          type="button"
          onClick={() => {
            if (isMultiDay) {
              setBookingEndDate(undefined);
            }
            setIsMultiDay((prev) => !prev);
          }}
          className={cn(
            "w-full flex items-center justify-between px-3 py-1.5 rounded-xl border transition-all",
            isMultiDay
              ? "border-[#007FFF] bg-blue-50/50"
              : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300",
          )}
        >
          <div className="flex items-center gap-2">
            <CalendarIcon
              className={cn(
                "h-3 w-3",
                isMultiDay ? "text-[#007FFF]" : "text-zinc-400",
              )}
            />
            <span
              className={cn(
                "text-[11px]",
                isMultiDay ? "text-[#007FFF]" : "text-zinc-600",
              )}
              style={{ fontWeight: 500 }}
            >
              {isMultiDay ? "Multi-Day Booking" : "Single-Day Booking"}
            </span>
          </div>
          <div
            className={cn(
              "h-4 w-7 rounded-full transition-colors relative",
              isMultiDay ? "bg-[#007FFF]" : "bg-zinc-300",
            )}
          >
            <div
              className={cn(
                "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform",
                isMultiDay ? "translate-x-3.5" : "translate-x-0.5",
              )}
            />
          </div>
        </button>

        {/* Date + Time row — Equipment uses call-sheet UI; all others use free-form time pickers */}
        {isEquipment ? (
          <div className="space-y-3">
            {/* Date row */}
            <div
              className={cn(
                "grid gap-2.5",
                isMultiDay ? "grid-cols-2" : "grid-cols-1",
              )}
            >
              <div className="space-y-1">
                <Label className="text-[11px] text-zinc-400">
                  {isMultiDay ? "Start Date *" : "Booking Date *"}
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                        !bookingDate && "text-zinc-400",
                      )}
                    >
                      <CalendarIcon className="h-3 w-3" />
                      {bookingDate
                        ? bookingDate.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 z-[300]" align="start">
                    <Calendar
                      mode="single"
                      selected={bookingDate}
                      onSelect={(d) => {
                        setBookingDate(d);
                        if (
                          isMultiDay &&
                          bookingEndDate &&
                          d &&
                          d >= bookingEndDate
                        )
                          setBookingEndDate(undefined);
                      }}
                      disabled={(date) => date < new Date("2026-03-14")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {isMultiDay && (
                <div className="space-y-1">
                  <Label className="text-[11px] text-zinc-400">
                    End Date *
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                          !bookingEndDate && "text-zinc-400",
                        )}
                      >
                        <CalendarIcon className="h-3 w-3" />
                        {bookingEndDate
                          ? bookingEndDate.toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "End date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto p-0 z-[300]"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={bookingEndDate}
                        onSelect={setBookingEndDate}
                        disabled={(date) => !bookingDate || date <= bookingDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
            </div>

            {/* ── Call Sheet — Work Shift (required for Equipment) ── */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  className="text-[11px] text-zinc-700"
                  style={{ fontWeight: 600 }}
                >
                  Call Sheet — Work Shift *
                </Label>
                <span className="text-[10px] text-zinc-400">
                  Film industry standard shooting shifts
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {CALL_SHIFTS_NEW_BOOKING.map((shift) => {
                  const ShiftIcon = shift.icon;
                  const isSel = operatorShift === shift.id;
                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => {
                        setOperatorShift(shift.id);
                        setStartTime(shift.start);
                        setEndTime(shift.end);
                      }}
                      className={cn(
                        "flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all duration-200",
                        isSel
                          ? "border-[#007FFF] bg-blue-50/60 shadow-md shadow-blue-100"
                          : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50",
                      )}
                    >
                      <div
                        className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-all",
                          isSel
                            ? "bg-[#007FFF] text-white"
                            : `${shift.bg} ${shift.color}`,
                        )}
                      >
                        <ShiftIcon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={cn(
                            "text-[13px]",
                            isSel ? "text-[#007FFF]" : "text-zinc-900",
                          )}
                          style={{ fontWeight: 600 }}
                        >
                          {shift.label}
                        </p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          {shift.time}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {shift.hours} hrs
                        </p>
                      </div>
                      {isSel && (
                        <CircleCheck className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── With Operator toggle (optional) ── */}
            <button
              type="button"
              onClick={() => setWithOperator((prev) => !prev)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all",
                withOperator
                  ? "border-sky-300 bg-sky-50/60"
                  : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300",
              )}
            >
              <div className="flex items-center gap-2">
                <UserCog
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    withOperator ? "text-sky-600" : "text-zinc-400",
                  )}
                />
                <div className="text-left">
                  <span
                    className={cn(
                      "text-[11px]",
                      withOperator ? "text-sky-700" : "text-zinc-700",
                    )}
                    style={{ fontWeight: 600 }}
                  >
                    Include Equipment Operator / Film Worker
                  </span>
                  <p
                    className={cn(
                      "text-[10px]",
                      withOperator ? "text-sky-500" : "text-zinc-400",
                    )}
                  >
                    Technician operates the equipment on-site during the shift
                  </p>
                </div>
              </div>
              <div
                className={cn(
                  "h-4 w-7 rounded-full transition-colors relative shrink-0",
                  withOperator ? "bg-sky-500" : "bg-zinc-300",
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform",
                    withOperator ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                />
              </div>
            </button>
          </div>
        ) : (
          /* Non-Equipment: original free-form date + time selects */
          <div
            className={cn(
              "grid gap-2.5",
              isMultiDay ? "grid-cols-4" : "grid-cols-3",
            )}
          >
            <div className="space-y-1">
              <Label className="text-[11px] text-zinc-400">
                {isMultiDay ? "Start Date *" : "Booking Date *"}
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                      !bookingDate && "text-zinc-400",
                    )}
                  >
                    <CalendarIcon className="h-3 w-3" />
                    {bookingDate
                      ? bookingDate.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[300]" align="start">
                  <Calendar
                    mode="single"
                    selected={bookingDate}
                    onSelect={(d) => {
                      setBookingDate(d);
                      if (
                        isMultiDay &&
                        bookingEndDate &&
                        d &&
                        d >= bookingEndDate
                      ) {
                        setBookingEndDate(undefined);
                      }
                    }}
                    disabled={(date) => date < new Date("2026-03-14")}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            {isMultiDay && (
              <div className="space-y-1">
                <Label className="text-[11px] text-zinc-400">End Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                        !bookingEndDate && "text-zinc-400",
                      )}
                    >
                      <CalendarIcon className="h-3 w-3" />
                      {bookingEndDate
                        ? bookingEndDate.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "End date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 z-[300]" align="start">
                    <Calendar
                      mode="single"
                      selected={bookingEndDate}
                      onSelect={setBookingEndDate}
                      disabled={(date) => !bookingDate || date <= bookingDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
            <div className="space-y-1">
              <Label className="text-[11px] text-zinc-400">
                {isMultiDay ? "Daily Start *" : "Start Time *"}
              </Label>
              <Select value={startTime} onValueChange={setStartTime}>
                <SelectTrigger className="h-9 text-[12px] rounded-lg">
                  <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue placeholder="Start" />
                </SelectTrigger>
                <SelectContent className="z-[300]">
                  {timeSlotsNewBooking.map((t) => (
                    <SelectItem key={t} value={t} className="text-[14px]">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] text-zinc-400">
                {isMultiDay ? "Daily End *" : "End Time *"}
              </Label>
              <Select value={endTime} onValueChange={setEndTime}>
                <SelectTrigger className="h-9 text-[12px] rounded-lg">
                  <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue placeholder="End" />
                </SelectTrigger>
                <SelectContent className="z-[300]">
                  {timeSlotsNewBooking
                    .filter(
                      (t) => !startTime || parseTo24(t) > parseTo24(startTime),
                    )
                    .map((t) => (
                      <SelectItem key={t} value={t} className="text-[14px]">
                        {t}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Multi-Day Summary Badge */}
        {isMultiDay && multiDayCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/60 rounded-lg border border-blue-100">
            <CalendarIcon className="h-3 w-3 text-[#007FFF]" />
            <span
              className="text-[11px] text-[#007FFF]"
              style={{ fontWeight: 500 }}
            >
              {multiDayCount} day{multiDayCount > 1 ? "s" : ""}:{" "}
              {bookingDate?.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}{" "}
              –{" "}
              {bookingEndDate?.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            {selectedItems.length > 0 && (
              <>
                <span className="text-[11px] text-blue-300">|</span>
                <span
                  className="text-[11px] text-[#007FFF]"
                  style={{ fontWeight: 500 }}
                >
                  {isEquipment
                    ? `₹${totalRateNum.toLocaleString("en-IN")}/day × ${multiDayCount} = Est. ₹${autoAmount.toLocaleString("en-IN")}`
                    : durationHours > 0
                      ? `${durationHours} hrs/day × ${multiDayCount} days = Est. ₹${autoAmount.toLocaleString("en-IN")}`
                      : ""}
                </span>
              </>
            )}
          </div>
        )}

        {/* Single-Day summary pill */}
        {!isMultiDay &&
          (isEquipment ? !!bookingDate : duration && durationHours > 0) && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/60 rounded-lg border border-blue-100">
              {isEquipment ? (
                <CalendarIcon className="h-3 w-3 text-[#007FFF]" />
              ) : (
                <Clock className="h-3 w-3 text-[#007FFF]" />
              )}
              <span
                className="text-[11px] text-[#007FFF]"
                style={{ fontWeight: 500 }}
              >
                {isEquipment ? "Per-day rental" : `Duration: ${duration}`}
              </span>
              {selectedItems.length > 0 && (
                <>
                  <span className="text-[11px] text-blue-300">|</span>
                  <span
                    className="text-[11px] text-[#007FFF]"
                    style={{ fontWeight: 500 }}
                  >
                    Est. ₹{autoAmount.toLocaleString("en-IN")}
                  </span>
                </>
              )}
            </div>
          )}

        {/* Call sheet confirmation badge (Equipment only) */}
        {isEquipment &&
          operatorShift &&
          (() => {
            const shift = CALL_SHIFTS_NEW_BOOKING.find(
              (s) => s.id === operatorShift,
            );
            if (!shift) return null;
            const ShiftIcon = shift.icon;
            return (
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg border",
                  withOperator
                    ? "bg-sky-50/60 border-sky-200"
                    : "bg-blue-50/60 border-blue-100",
                )}
              >
                <ShiftIcon
                  className={cn(
                    "h-3 w-3 shrink-0",
                    withOperator ? "text-sky-600" : "text-[#007FFF]",
                  )}
                />
                <span
                  className={cn(
                    "text-[11px]",
                    withOperator ? "text-sky-700" : "text-[#007FFF]",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {shift.label} shift
                </span>
                <span
                  className={cn(
                    "text-[10px]",
                    withOperator ? "text-sky-500" : "text-blue-400",
                  )}
                >
                  {shift.time} · {shift.hours} hrs
                </span>
                {withOperator && (
                  <>
                    <span className="text-sky-300">·</span>
                    <UserCog className="h-3 w-3 text-sky-600 shrink-0" />
                    <span
                      className="text-[11px] text-sky-700"
                      style={{ fontWeight: 500 }}
                    >
                      Operator included
                    </span>
                  </>
                )}
              </div>
            );
          })()}

        {/* Project + Engineer + Notes */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Project Name *</Label>
            <div className="relative">
              <FileText className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
              <Input
                placeholder="e.g. Feature Film Post — Dharavi Dreams"
                className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>
            {!projectName && (
              <div className="flex flex-wrap gap-1">
                {projectSuggestions.slice(0, 4).map((p) => (
                  <button
                    key={p}
                    onClick={() => setProjectName(p)}
                    className="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-100 text-zinc-500 hover:bg-zinc-200 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Assign Engineer</Label>
            <Select value={engineer} onValueChange={setEngineer}>
              <SelectTrigger className="h-9 text-[12px] rounded-lg border-zinc-200">
                <SelectValue placeholder="Optional" />
              </SelectTrigger>
              <SelectContent className="z-[300]">
                <SelectItem value="none" className="text-[14px]">
                  None
                </SelectItem>
                {engineers.map((e) => (
                  <SelectItem key={e} value={e} className="text-[14px]">
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-[10px] text-zinc-400">Notes</Label>
          <Input
            placeholder="Any special requirements..."
            className="h-8 text-[12px] rounded-lg border-zinc-200"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>
    </section>
  );
};
