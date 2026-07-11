"use client";

import { Calendar, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ChevronDown, Clock3 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AddSpecialDay, AdDay, AdPosition } from "@/types/newspaper";

import {
  CUSTOM_SENTINEL,
  CustomDimension,
  EnrichedAdFormat,
  MediaType,
  PriceSummary,
  PublicationDeadline,
} from "../../config/types";
import {
  formatBookingDate,
  formatCompactPrice,
  getCalendarMonthDays,
  getDeadlineForPublicationDay,
  getDeadlineStatusForDate,
  getFormatDisplayName,
  getNextSevenPublicationDays,
  groupPublicationDaysByRollingWeek,
  isSameDate,
  normalizeDayName,
  parseLocalDate,
} from "../../config/detailsDrawer.helpers";
import { LoadingSpinner } from "./LoadingState";
import {
  MagazineIssuesSection,
  MagazinePublicationSection,
} from "./MagazinePublicationSection";
import { MagazineIssuePricing } from "../../useDetailsDrawer";
//import { AvailabilityCalendar } from './AvailabilityCalendar';

type PriceSummaryItem = {
  id: string;
  title: string;
  amount: number;
  badges: string[];
  onRemove: () => void;
};

export function DrawerConfigPanel({
  isLoading,
  isCustomSelected,
  allCustomDimensions,
  selectedCustomDim,
  selectedCustomDimIdx,
  selectedFormatData,
  positions,
  selectedPosition,
  selectedPositionData,
  dailyPricing,
  deadlines,
  gst,
  selectedDays,
  selectedBookingDates,
  specialDays,
  priceSummary,
  isBookDisabled,
  onSelectCustomDim,
  onSelectPosition,
  onToggleBookingDate,
  getDayPrice,
  onAddToCart,
  budgetLists,
  onAddToBudget,
  onRequestQuote,

  mediaType = "newsagency",
  issuePricing,
  selectedIssueIds,
  onToggleIssue,
  getIssuePrice,
}: {
  isLoading: boolean;
  isCustomSelected: boolean;
  allCustomDimensions: CustomDimension[];
  selectedCustomDim: CustomDimension | null;
  selectedCustomDimIdx: number;
  selectedFormatData?: EnrichedAdFormat;
  positions: AdPosition[];
  selectedPosition: string;
  selectedPositionData?: AdPosition;
  gst:string;
  deadlines: PublicationDeadline[];
  dailyPricing: AdDay[];
  selectedDays: string[];
  selectedBookingDates: string[];
  specialDays: AddSpecialDay[];
  priceSummary: PriceSummary;
  isBookDisabled: boolean;
  onSelectCustomDim: (index: number) => void;
  onSelectPosition: (positionId: string) => void;
  onToggleBookingDate: (date: Date) => void;
  getDayPrice: (dayName: string) => { price: number; multiplier: number };
  onAddToCart: () => void;
  budgetLists: { id: string; name: string }[];
  onAddToBudget: (budgetId: string) => void;
  onRequestQuote: () => void;
  mediaType: MediaType;

  issuePricing?: MagazineIssuePricing[];
  selectedIssueIds?: string[];
  onToggleIssue?: (issueId: string) => void;
  getIssuePrice?: (issueId: string) => { price: number; multiplier: number };
}) {
  const formatLabel =
    isCustomSelected && selectedCustomDim
      ? `${parseFloat(String(selectedCustomDim.length)) || 0} × ${
          parseFloat(String(selectedCustomDim.width)) || 0
        } cm`
      : selectedFormatData
        ? getFormatDisplayName(selectedFormatData)
        : "";

  const positionLabel = selectedPositionData?.name || "Main";

  const priceSummaryItems: PriceSummaryItem[] =
    mediaType === "magazine"
      ? ((selectedIssueIds ?? [])
          .map((issueId) => {
            const issue = issuePricing?.find((item) => item.id === issueId);
            if (!issue) return null;

            return {
              id: issue.id,
              title: issue.name,
              amount: getIssuePrice?.(issue.id).price ?? 0,
              badges: [formatLabel, positionLabel],
              onRemove: () => onToggleIssue?.(issue.id),
            };
          })
          .filter(Boolean) as PriceSummaryItem[])
      : selectedBookingDates.map((bookingDate) => {
          const date = parseLocalDate(bookingDate);

          const dayName = date.toLocaleDateString("en-US", {
            weekday: "long",
          });

          const title = date.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          return {
            id: bookingDate,
            title,
            amount: getDayPrice(dayName).price,
            badges: [formatLabel, positionLabel],
            onRemove: () => onToggleBookingDate(date),
          };
        });
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-5 pt-5 space-y-5 bg-slate-50 min-h-full">
        {isLoading ? (
          <LoadingSpinner large />
        ) : (
          <>
            {isCustomSelected && allCustomDimensions.length > 0 && (
              <CustomDimensionsSection
                allCustomDimensions={allCustomDimensions}
                selectedCustomDim={selectedCustomDim}
                selectedCustomDimIdx={selectedCustomDimIdx}
                onSelectCustomDim={onSelectCustomDim}
              />
            )}

            <SpecialDaysNote specialDays={specialDays} />

            <div className="grid grid-cols-2 gap-3 items-start">
              <PositionSection
                positions={positions}
                selectedPosition={selectedPosition}
                selectedFormatData={selectedFormatData}
                selectedCustomDim={selectedCustomDim}
                isCustomSelected={isCustomSelected}
                onSelectPosition={onSelectPosition}
              />

              {mediaType == "magazine" ? (
                <MagazineIssuesSection
                  issues={issuePricing ?? []}
                  selectedIssueIds={selectedIssueIds ?? []}
                  getIssuePrice={getIssuePrice}
                  onToggleIssue={onToggleIssue}
                />
              ) : (
                <DaysSection
                  dailyPricing={dailyPricing}
                  deadlines={deadlines}
                  selectedBookingDates={selectedBookingDates}
                  getDayPrice={getDayPrice}
                  onToggleBookingDate={onToggleBookingDate}
                />
              )}
            </div>

            {mediaType == "newsagency" && (
              <AvailabilityCalendar
                dailyPricing={dailyPricing}
                deadlines={deadlines}
                getDayPrice={getDayPrice}
                selectedBookingDates={selectedBookingDates}
                onToggleBookingDate={onToggleBookingDate}
              />
            )}

            {(mediaType == "magazine"
              ? selectedIssueIds?.length > 0
              : selectedBookingDates.length > 0) &&
              selectedFormatData &&
              (!isCustomSelected || selectedCustomDim) && (
                <PriceSummaryCard
                  items={priceSummaryItems}
                  priceSummary={priceSummary}
                  gst={gst}
                />
              )}

            <ActionBar
              totalWithGst={priceSummary.totalWithGst}
              isBookDisabled={isBookDisabled}
              onAddToCart={onAddToCart}
              budgetLists={budgetLists}
              onAddToBudget={onAddToBudget}
              onRequestQuote={onRequestQuote}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5">
      <div className="w-1 h-3 bg-[#4880FF]" />
      {children}
    </label>
  );
}

function CustomDimensionsSection({
  allCustomDimensions,
  selectedCustomDim,
  selectedCustomDimIdx,
  onSelectCustomDim,
}: {
  allCustomDimensions: CustomDimension[];
  selectedCustomDim: CustomDimension | null;
  selectedCustomDimIdx: number;
  onSelectCustomDim: (index: number) => void;
}) {
  return (
    <div>
      <SectionLabel>Ad Size &amp; Pricing</SectionLabel>

      <div className="grid grid-cols-2 gap-2 mb-2.5">
        {allCustomDimensions.map((dimension, index) => {
          const length = parseFloat(String(dimension.length)) || 0;
          const width = parseFloat(String(dimension.width)) || 0;
          const area = length && width ? length * width : 0;
          const dimensionPrice =
            typeof dimension.price === "string"
              ? parseFloat(dimension.price)
              : dimension.price || 0;
          const isSelected = selectedCustomDimIdx === index;

          return (
            <button
              key={`${length}-${width}-${index}`}
              onClick={() => onSelectCustomDim(isSelected ? -1 : index)}
              className={`px-3 py-2.5 rounded-md text-xs transition-all border flex items-center justify-between shadow-sm ${
                isSelected
                  ? "bg-[#4880FF]/5 border-[#4880FF]/50 ring-1 ring-[#4880FF]/30"
                  : "bg-white border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50"
              }`}
            >
              <div>
       <div
  className={`font-medium text-[12px] leading-tight ${
    isSelected ? "text-[#4880FF]" : "text-slate-800"
  }`}
>
  {length} × {width} cm {area > 0 && `= ${area} cm²`}
</div>
               
              </div>
              <div
                className={`text-[11px] font-semibold ${isSelected ? "text-[#4880FF]" : "text-slate-500"}`}
              >
                {dimensionPrice > 0
                  ? `₹${Math.round(dimensionPrice).toLocaleString("en-IN")}`
                  : "—"}
              </div>
            </button>
          );
        })}
      </div>

      {selectedCustomDim && (
        <SelectedCustomDimension selectedCustomDim={selectedCustomDim} />
      )}
    </div>
  );
}

function SelectedCustomDimension({
  selectedCustomDim,
}: {
  selectedCustomDim: CustomDimension;
}) {
  const length = parseFloat(String(selectedCustomDim.length)) || 0;
  const width = parseFloat(String(selectedCustomDim.width)) || 0;
  const area = length * width;
  const rate = selectedCustomDim._sourcePricePerSqCm || 0;
  const dimensionPrice =
    typeof selectedCustomDim.price === "string"
      ? parseFloat(selectedCustomDim.price) || 0
      : selectedCustomDim.price || 0;

  return (
    <div className="bg-white border border-[#4880FF]/20 rounded-md px-3 py-2 text-[11px] flex items-center justify-between shadow-sm">
      <span className="text-[#4880FF]/70">
        {rate > 0
          ? `Rate: ₹${rate.toLocaleString("en-IN")}/cm² × ${area} cm²`
          : `${length} × ${width} cm = ${area} cm²`}
      </span>
      <span className="font-semibold text-[#4880FF]">
        ₹{Math.round(dimensionPrice).toLocaleString("en-IN")}
      </span>
    </div>
  );
}



function SpecialDaysNote({
  specialDays,
}: {
  specialDays: AddSpecialDay[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  const formatDate = (date?: string | null) => {
    if (!date) return "";

    const [year, month, day] = date.split("-").map(Number);

    if (!year || !month || !day) return "";

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
    }).format(new Date(year, month - 1, day));
  };

  const getDateLabel = (specialDay: AddSpecialDay) => {
    const startDate = formatDate(specialDay.start_date);
    const endDate = formatDate(specialDay.end_date);

    if (startDate && endDate && startDate !== endDate) {
      return `${startDate} – ${endDate}`;
    }

    return startDate || endDate || "N/A";
  };

  const getPercentage = (priceMultiplier: string | number) => {
    const multiplier = Number(priceMultiplier);

    if (Number.isNaN(multiplier)) return 0;

    return Math.round((multiplier - 1) * 100);
  };

  return (
    <div className="w-full bg-[#FFFBEB] border border-[#FEE685] rounded-[10px]  text-xs text-amber-800 shadow-sm">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-1 px-[10px] py-1.5 text-left"
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[8px] bg-[#FEF3C6]">
            <Clock3
              size={18}
              strokeWidth={1.8}
              className="text-[#973C00]"
            />
          </div>

          <p className="text-[11px] leading-5 text-[#973C00] font-medium">
            <span className="font-extrabold">Note:</span>{" "}
            Prices may{" "}
            <span className="font-bold">
              increase during festivals &amp; peak seasons
            </span>{" "}
            (based %), Check the Date
          </p>
        </div>

        <ChevronDown
          size={14}
          strokeWidth={2}
          className={`shrink-0 text-[#FE9A00] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className=" border-t border-[#FFE09A] px-[32px] py-1.5">
          {specialDays.length > 0 ? (
            <div className="space-y-2">
              {specialDays.map((specialDay) => (
                <div
                  key={specialDay.id}
                  className="flex items-center justify-between gap-1.5 "
                >
                  <p className="min-w-0 text-[10px] font-semibold text-[#973C00]">
                    <span>{specialDay.name}</span>{" "}
                    <span className="font-extrabold text-[#009966]">
                      +{getPercentage(specialDay.price_multiplier)}%
                    </span>
                  </p>

                  <span className="shrink-0 rounded-[4px] bg-[#FEF3C6]  text-[9px] px-1 font-semibold leading-4 text-[#BB4D00]">
                    {getDateLabel(specialDay)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4 ">
              <p className="text-[10px] font-medium text-[#973C00]">
                No Date Found
              </p>

              <span className="min-w-[70px] rounded-md bg-[#FEF3C6] px-2.5 py-1 text-center text-[9px] font-semibold leading-4 text-[#973C00]">
                N/A
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PositionSection({
  positions,
  selectedPosition,
  selectedFormatData,
  selectedCustomDim,
  isCustomSelected,
  onSelectPosition,
}: {
  positions: AdPosition[];
  selectedPosition: string;
  selectedFormatData?: EnrichedAdFormat;
  selectedCustomDim: CustomDimension | null;
  isCustomSelected: boolean;
  onSelectPosition: (id: string) => void;
}) {
  const basePrice = isCustomSelected
    ? Number(selectedCustomDim?.price || 0)
    : Number(selectedFormatData?.price || 0);

  return (
    <div>
      <SectionLabel>Position</SectionLabel>

      <div className="space-y-1">
        {positions.map((position) => {
          const isSelected = selectedPosition === position.id;
          const multiplier = Number(position.price_multiplier || 1);
          const multiplierPercent = Math.round((multiplier - 1) * 100);
          const calculatedPrice = Math.round(basePrice * multiplier);

          return (
            <button
              key={position.id}
              onClick={() => onSelectPosition(position.id)}
              className={`w-full text-left px-3 py-2 border flex items-center justify-between gap-2 shadow-sm transition-all ${
                isSelected
                  ? "bg-[#4880FF]/5 border-[#4880FF]/40"
                  : "bg-white border-[#E2E8F0] hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center ${
                    isSelected
                      ? "border-[#4880FF] bg-[#4880FF]"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && (
                    <div className="w-1 h-1 rounded-full bg-white" />
                  )}
                </div>

                <span className="font-[500] text-[12px] text-[#0F172B] truncate">
                  {position.name}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[9px] font-medium text-[#E17100] bg-[#FFFBEB] border border-[#FEF3C6] px-1.5 py-0.5 rounded">
                  {multiplierPercent > 0 ? `+${multiplierPercent}%` : "Std"}
                </span>

                <span className="text-[11px] font-semibold text-[#4880FF]">
                  ₹{calculatedPrice.toLocaleString("en-IN")}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DaysSection({
  dailyPricing,
  deadlines,
  selectedBookingDates,
  getDayPrice,
  onToggleBookingDate,
}: {
  dailyPricing: AdDay[];
  deadlines: PublicationDeadline[];
  selectedBookingDates: string[];
  getDayPrice: (dayName: string) => {
    price: number;
    multiplier: number;
  };
  onToggleBookingDate: (date: Date) => void;
}) {
  const [visibleDeadlineMessage, setVisibleDeadlineMessage] = useState<
    string | null
  >(null);

  const groupedDays = useMemo(() => {
    const nextSevenDays = getNextSevenPublicationDays();
    return groupPublicationDaysByRollingWeek(nextSevenDays);
  }, []);

  const handleDateClick = ({
    date,
    isoDate,
    isDeadlinePassed,
  }: {
    date: Date;
    isoDate: string;
    isDeadlinePassed: boolean;
  }) => {
    if (isDeadlinePassed) {
      setVisibleDeadlineMessage((current) =>
        current === isoDate ? null : isoDate,
      );
      return;
    }

    setVisibleDeadlineMessage(null);
    onToggleBookingDate(date);
  };

  return (
    <div>
      <SectionLabel>
        Publication Days &amp; Date{" "}
        <span className="rounded bg-[#4880FF]/10 px-1.5 py-0 text-[9px] font-bold text-[#4880FF]">
          ({selectedBookingDates.length})
        </span>
      </SectionLabel>

      <div className="space-y-2">
        {groupedDays.map((group) => (
          <div key={group.key}>
            <div className="mb-1.5 flex items-center gap-2">
              <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
                {group.label}
              </p>

              <p className="text-[9px] font-medium text-slate-400">
                {group.rangeLabel}
              </p>
            </div>

            <div className="space-y-1">
              {group.days.map((dateItem) => {
                const dayData = dailyPricing.find(
                  (item) =>
                    normalizeDayName(item.day) === dateItem.dayKey,
                ) ?? {
                  id: dateItem.isoDate,
                  day: dateItem.dayLabel,
                  price_multiplier: "1.00",
                };

                const deadline = getDeadlineForPublicationDay(
                  deadlines,
                  dateItem.dayLabel,
                );

                const deadlineStatus = getDeadlineStatusForDate(
                  dateItem.date,
                  deadline,
                );

                const { price, multiplier } = getDayPrice(dayData.day);
                const bookingDate = formatBookingDate(dateItem.date);

                const isSelected =
                  selectedBookingDates.includes(bookingDate);

                const showDeadlineMessage =
                  deadlineStatus.isPassed &&
                  visibleDeadlineMessage === dateItem.isoDate;

                const multiplierPercent = Math.round(
                  (multiplier - 1) * 100,
                );

                return (
                  <div
                    key={dateItem.isoDate}
                    className={`overflow-hidden border shadow-sm ${
                      isSelected
                        ? "border-[#4880FF]/50 bg-[#F8FAFF]"
                        : deadlineStatus.isPassed
                          ? "border-[#D9E2F1] bg-white"
                          : "border-[#E2E8F0] bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleDateClick({
                          date: dateItem.date,
                          isoDate: dateItem.isoDate,
                          isDeadlinePassed: deadlineStatus.isPassed,
                        })
                      }
                      className={`group flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A] ${
                        deadlineStatus.isPassed
                          ? "cursor-pointer hover:bg-[#F8FAFF]"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-all ${
                            isSelected
                              ? "border-[#4880FF] bg-[#4880FF]"
                              : "border-[#CAD5E2] bg-white group-hover:border-[#4880FF]"
                          }`}
                        >
                          {isSelected && (
                            <svg
                              width="8"
                              height="6"
                              viewBox="0 0 8 6"
                              fill="none"
                            >
                              <path
                                d="M1 3L3 5L7 1"
                                stroke="white"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[12px] font-[500] text-[#0F172B]">
                            {dateItem.dayLabel}
                          </span>

                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-medium ${
                              deadlineStatus.isPassed
                                ? "bg-[#FFF1F2] text-[#FF3B4E]"
                                : "bg-[#F1F5F9] text-[#90A1B9]"
                            }`}
                          >
                            {dateItem.dateLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded border border-[#FEF3C6] bg-[#FFFBEB] px-1.5 py-0.5 text-[9px] font-medium text-[#E17100]">
                          {multiplierPercent > 0
                            ? `+${multiplierPercent}%`
                            : "Std"}
                        </span>

                        <span
                          className={`text-[11px] font-semibold ${
                            isSelected
                              ? "text-[#4880FF]"
                              : "text-[#62748E]"
                          }`}
                        >
                          ₹{Math.round(price).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </button>

                    {showDeadlineMessage && (
                      <div className="flex items-center gap-2 border-t border-[#D9E2F1] px-2 py-1.5 text-[9px]">
                        <span className="shrink-0 font-medium bg-[#FFF1F2] text-[#FF3B4E] px-1">
                          Deadline passed
                        </span>

                        <span className="text-[#90A1B9]">
                          Booking window for {dateItem.dateLabel} has closed
                        </span>
                      </div>
                    )}

                    {isSelected && !deadlineStatus.isPassed && (
                      <div className="mx-3 my-[6px] text-[8px] font-normal not-italic leading-[12px] tracking-[0px] text-[#45556C]">
                        <span>
                          Order by:{" "}
                          <span className="font-bold text-[9px] text-[#009966]">
                            {deadlineStatus.submitByLabel} - {deadlineStatus.cutoffLabel}
                          </span>
                        </span>

                        <span className="mx-1">|</span>

                        <span>Publishes {dateItem.dateLabel}</span>

                        <div className="mt-0.5  text-[7.5px] font-normal italic leading-[11.25px] tracking-[0px]">
                          Booking must be confirmed before{" "} publication date
                          
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AvailabilityCalendar({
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

  const monthLabel = calendarMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const selectedAmount = useMemo(() => {
    return selectedBookingDates.reduce((total, dateString) => {
      const date = parseLocalDate(dateString);

      const dayName = date.toLocaleDateString("en-US", {
        weekday: "long",
      });

      const { price } = getDayPrice(dayName);

      return total + Number(price || 0);
    }, 0);
  }, [selectedBookingDates, getDayPrice]);

  const getDayDataByDate = (date: Date) => {
    const dayKey = normalizeDayName(
      date.toLocaleDateString("en-US", { weekday: "long" }),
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
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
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

      {open && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-10 ">
          <div className="w-full max-w-[520px] h-auto   rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
              <div className="flex items-center gap-1">
                <div className="h-5 w-5 rounded-lg bg-[#4880FF]/10 text-[#4880FF] flex items-center justify-center">
                  <Calendar className="h-4 w-4" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Advance Booking Calendar
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Select one or more booking dates
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-8 w-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="p-2">
              <div className="flex items-center justify-between mb-1">
                <button
                  type="button"
                  onClick={goToPreviousMonth}
                  className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  ‹
                </button>

                <p className="text-sm font-bold text-slate-900">{monthLabel}</p>

                <button
                  type="button"
                  onClick={goToNextMonth}
                  className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  ›
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 mb-1">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="h-7 flex items-center justify-center text-[11px] font-bold text-slate-600"
                    >
                      {day}
                    </div>
                  ),
                )}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((item) => {
                  const actualDayName = item.date.toLocaleDateString("en-US", {
                    weekday: "long",
                  });

                  const dayData = getDayDataByDate(item.date) ?? {
                    id: formatBookingDate(item.date),
                    day: actualDayName,
                    price_multiplier: "1.00",
                  };

                  const deadline = getDeadlineForPublicationDay(
                    deadlines,
                    actualDayName,
                  );

                  const deadlineStatus = getDeadlineStatusForDate(
                    item.date,
                    deadline,
                  );

                  const price = getDayPrice(dayData.day).price;
                  const bookingDate = formatBookingDate(item.date);
                  const isSelected = selectedBookingDates.includes(bookingDate);

                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={!item.isCurrentMonth || deadlineStatus.isPassed}
                      onClick={() => {
                        if (!item.isCurrentMonth || deadlineStatus.isPassed)
                          return;
                        onToggleBookingDate(item.date);
                      }}
                      className={[
                        "h-[40px] rounded-[4px] flex flex-col items-center justify-center transition-all border",
                        item.isCurrentMonth
                          ? "border-transparent hover:border-[#4880FF]/30 "
                          : "bg-transparent border-transparent opacity-30",
                        isSelected
                          ? "bg-[#4880FF] text-white-800 shadow-lg shadow-[#4880FF]/25 "
                          : "text-slate-700",
                        deadlineStatus.isPassed
                          ? "opacity-40 cursor-not-allowed bg-red-50"
                          : "cursor-pointer",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "text-[12px] font-semibold leading-none",
                          isSelected ? "text-white" : "text-slate-700",
                        ].join(" ")}
                      >
                        {item.date.getDate()}
                      </span>

                      {item.isCurrentMonth && price > 0 && (
                        <span
                          className={[
                            "mt-1 text-[8px] font-bold leading-none",
                            isSelected ? "text-white" : "text-slate-500",
                          ].join(" ")}
                        >
                          ₹{formatCompactPrice(price)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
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
<div className="flex items-center gap-5">
                <p className="text-xs font-medium text-slate-500">
                  Amt:{" "}
                  <span className="font-bold text-[#4880FF]">
                    ₹{Math.round(selectedAmount).toLocaleString("en-IN")}
                  </span>
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="h-9 px-5 text-xs bg-[#4880FF] hover:bg-[#3f73e6] text-white"
                >
                  Done
                </Button>
</div>

              </div>

            
                
              
            </div>
          </div>
        </div>
      )}
    </>
  );
}
function PriceSummaryCard({
  items,
  priceSummary,
  gst
}: {
  items: PriceSummaryItem[];
  priceSummary: PriceSummary;
  gst: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-[#4880FF]/20 shadow-sm overflow-hidden relative">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#4880FF] to-[#3870EF]" />

      <div className="p-3 space-y-3">
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#4880FF/10] bg-[#4880FF/30] px-[10px] py-[8px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#1D293D]  font-inter leading-5">
                    {item.title}
                  </p>

                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {item.badges.map((badge, index) => (
                      <span
                        key={`${badge}-${index}`}
                        className={
                          index === 0
                            ? "rounded border border-[#BFD4FF] bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-medium leading-4 text-[#4880FF]"
                            : "rounded border border-[#CBD5E1] bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium leading-4 text-[#64748B]"
                        }
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[14px] font-bold leading-5 text-[#4880FF]">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </p>

                  <button
                    type="button"
                    onClick={item.onRemove}
                    className="mt-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-500 hover:bg-red-100mt-1 rounded border border-[#FFB8B8] bg-[#FFF1F1] px-2 py-0.5 text-[10px] font-medium leading-4 text-[#FF4D4F]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Base Amount</span>
            <span className="font-medium text-slate-700">
              ₹{priceSummary.baseAmount.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            {gst && (
              <span>GST {gst}%</span>
            )}
           {priceSummary.gstAmount > 0 && (
              <span className="font-medium text-slate-700">
                ₹{priceSummary.gstAmount.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        <Separator className="bg-[#4880FF]/10" />

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Total Pay
            </p>
            <p className="text-[10px] text-slate-400">Inc. of all taxes</p>
          </div>

          <div className="text-xl font-bold text-[#4880FF] tracking-tight">
            ₹{priceSummary.totalWithGst.toLocaleString("en-IN")}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionBar({
  totalWithGst,
  isBookDisabled,
  onAddToCart,
  budgetLists,
  onAddToBudget,
  onRequestQuote,
}: {
  totalWithGst: number;
  isBookDisabled: boolean;
  onAddToCart: () => void;
  budgetLists: { id: string; name: string }[];
  onAddToBudget: (budgetId: string) => void;
  onRequestQuote: () => void;
}) {
  return (
    <div className="sticky bottom-0 bg-white pt-3 pb-3 -mx-5 px-5 border-t border-border mt-3 z-10 shadow-[0_-5px_15px_-10px_rgba(0,0,0,0.1)] space-y-3">
      <div className="grid grid-cols-2 gap-2 w-full">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="border-slate-200 text-slate-700 hover:bg-slate-50 bg-white h-9"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              <span className="text-sm font-medium">Add to Budget List</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-64 w-56 overflow-y-auto">
            {budgetLists.length === 0 ? (
              <DropdownMenuItem disabled className="cursor-default">
                No budget lists yet
              </DropdownMenuItem>
            ) : (
              budgetLists.map((list) => (
                <DropdownMenuItem
                  key={list.id}
                  onClick={() => onAddToBudget(list.id)}
                  className="cursor-pointer"
                >
                  {list.name}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          size="sm"
          onClick={onAddToCart}
          disabled={isBookDisabled}
          className="bg-[#4880FF] hover:bg-[#3870EF] text-white h-9"
        >
          <span className="text-sm font-medium">
            Book Now • ₹{totalWithGst.toLocaleString("en-IN")}
          </span>
        </Button>
      </div>

      <div className="text-center">
        <span className="text-xs text-slate-500 mr-1.5">
          Need a custom Ads?
        </span>
        <button
          onClick={onRequestQuote}
          className="text-xs font-semibold text-[#4880FF] hover:underline hover:text-[#3870EF] transition-colors"
        >
          Request Quote
        </button>
      </div>
    </div>
  );
}
