"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X, Plus, Check } from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  getDay,
  isSameDay,
  isSameMonth,
  addDays,
} from "date-fns";
import type { ApiCallSheet, StripboardDay } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { formatCompactCallTimeRange } from "@/components/schedule/stripboard/callSheetUtils";
import toast from "react-hot-toast";

interface Props {
  day: StripboardDay;
  onSelectDate?: (date: string) => void;
  onAddCustomCallSheet: (sheet: { name: string; from_time: string; to_time: string }) => void;
  onClose: () => void;
}

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function buildCalendarDays(viewMonth: Date) {
  const monthStart = startOfMonth(viewMonth);
  const startDow = getDay(monthStart);
  const gridStart = addDays(monthStart, -startDow);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

function CallSheetOptionButton({
  sheet,
  selected,
  onToggle,
}: {
  sheet: ApiCallSheet;
  selected: boolean;
  onToggle: () => void;
}) {
  const timeLabel = formatCompactCallTimeRange(sheet.from_time, sheet.to_time);

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`box-border flex h-[41px] w-[240px] flex-col items-start rounded-lg px-[10.5px] pt-3 pb-[0.62px] transition cursor-pointer ${
        selected
          ? "border border-[rgba(72,128,255,0.25)] bg-[rgba(72,128,255,0.05)] shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]"
          : "border border-transparent"
      }`}
    >
      <div className="flex h-[17px] w-full items-center justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded ${
              selected
                ? "border border-[#4880FF] bg-[#4880FF]"
                : "border border-[#D1D5DB] bg-white"
            }`}
          >
            {selected && <Check className="h-2 w-2 text-white" strokeWidth={3} />}
          </div>
          <span
            className={`truncate text-xs font-semibold leading-4 ${
              selected ? "text-[#4880FF]" : "text-[#4A5565]"
            }`}
          >
            {sheet.name}
          </span>
        </div>
        {timeLabel && (
          <span
            className={`ml-2 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold leading-[13px] ${
              selected
                ? "bg-[rgba(72,128,255,0.094)] text-[#4880FF]"
                : "bg-[#F3F4F6] text-[#6B7280]"
            }`}
          >
            {timeLabel}
          </span>
        )}
      </div>
    </button>
  );
}

export default function CallTimePopup({ day, onSelectDate, onAddCustomCallSheet, onClose }: Props) {
  const activeDay = useStripBoardStore((s) => {
    const master = s.stripboardMasters.find((m) => m.id === s.activeStripboardId);
    return master?.stripboard.find((d) => d.id === day.id) ?? day;
  });
  const { callSheets, customCallSheetMap, fetchCallSheets, toggleCallSheetOnDay } = useStripBoardStore();

  const initialDate = activeDay.date ? new Date(activeDay.date) : new Date();
  const [viewMonth, setViewMonth] = useState(initialDate);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customFormPosition, setCustomFormPosition] = useState<{ left?: string; right?: string; top: number }>({
    left: "100%",
    top: 8,
  });
  const [customName, setCustomName] = useState("");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const selectedDate = activeDay.date ? new Date(activeDay.date) : initialDate;

  useEffect(() => {
    fetchCallSheets();
  }, [fetchCallSheets]);

  const calendarDays = useMemo(() => buildCalendarDays(viewMonth), [viewMonth]);

  const selectedIds = useMemo(() => {
    const ids = new Set<string>();
    (activeDay.call_sheets ?? []).forEach((sheet) => ids.add(sheet.id));
    return ids;
  }, [activeDay.call_sheets]);

  const enabledCount = (activeDay.call_sheets ?? []).length;

  const customOptions = useMemo(
    () => customCallSheetMap[activeDay.id] ?? [],
    [customCallSheetMap, activeDay.id]
  );

  // Deduplicated list of call sheets actually on the day (by ID)
  const dayAssignedOptions = useMemo(() => {
    const seen = new Set<string>();
    return (activeDay.call_sheets ?? []).filter((cs) => {
      if (seen.has(cs.id)) return false;
      seen.add(cs.id);
      return true;
    });
  }, [activeDay.call_sheets]);

  // Catalog items whose name isn't already on the day — available to add
  const unassignedCatalogOptions = useMemo(() => {
    const dayNames = new Set(dayAssignedOptions.map((cs) => cs.name.toLowerCase()));
    return callSheets.filter((cs) => !dayNames.has(cs.name.toLowerCase()));
  }, [callSheets, dayAssignedOptions]);

  const displayOptions = useMemo(
    () => [...dayAssignedOptions, ...unassignedCatalogOptions, ...customOptions],
    [dayAssignedOptions, unassignedCatalogOptions, customOptions]
  );

  const handleOpenCustomForm = (event: MouseEvent<HTMLButtonElement>) => {
    const panelWidth = 222;
    const panelHeight = 112;
    const gap = 2;
    const overlap = 6;
    const rect = event.currentTarget.getBoundingClientRect();
    const openRight = rect.right - overlap + gap + panelWidth <= window.innerWidth - 8;
    const desiredTop = rect.top - 24;
    const clampedTop = Math.max(8, Math.min(desiredTop, window.innerHeight - panelHeight - 8));

    if (openRight) {
      setCustomFormPosition({ left: `calc(100% - ${overlap - gap}px)`, top: clampedTop - rect.top });
    } else {
      setCustomFormPosition({ right: `calc(100% - ${overlap - gap}px)`, top: clampedTop - rect.top });
    }
    setShowCustomForm(true);
  };

  const handleAddCustomCallSheet = () => {
    const name = customName.trim() || "Custom Call Sheet";
    onAddCustomCallSheet({
      name,
      from_time: customStart,
      to_time: customEnd,
    });
    setCustomName("");
    setCustomStart("");
    setCustomEnd("");
    setShowCustomForm(false);
  };

  async function handleToggleCallSheet(sheet: ApiCallSheet) {
    const alreadySelected = selectedIds.has(sheet.id);
    if (!alreadySelected && enabledCount >= 3) {
      toast.error("You can select up to 3 call sheets per day.");
      return;
    }
    const ok = await toggleCallSheetOnDay(activeDay.id, sheet);
    if (!ok) {
      toast.error("Failed to update call sheets. Please try again.");
    } else if (!alreadySelected) {
      toast.success(`${sheet.name} added to Day ${activeDay.day}`);
    } else {
      toast.success(`${sheet.name} removed from Day ${activeDay.day}`);
    }
  }

  return (
    <div
      className="relative flex overflow-visible rounded-2xl border border-gray-100 bg-white shadow-2xl"
      style={{ width: 505, height: 323, fontFamily: "Inter, sans-serif" }}
    >
      {/* Calendar left */}
      <div
        className="box-border flex shrink-0 flex-col items-start border-r border-[#F3F4F6] pt-3 pl-[12.19px] pr-[12.81px]"
        style={{ width: 249, height: 323 }}
      >
        <div className="w-[224px]" style={{ height: 299 }}>
          <div className="relative mb-4 h-6 w-full">
            <button
              type="button"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              className="absolute left-1 top-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-black/10 opacity-50 transition hover:opacity-80"
              aria-label="Go to previous month"
            >
              <ChevronLeft className="h-4 w-4 text-[#0A0A0A]" strokeWidth={1.33} />
            </button>
            <span className="absolute left-1/2 top-1 -translate-x-1/2 text-sm font-medium leading-5 tracking-[-0.15px] text-[#0A0A0A]">
              {format(viewMonth, "MMMM yyyy")}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="absolute right-1 top-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-black/10 opacity-50 transition hover:opacity-80"
              aria-label="Go to next month"
            >
              <ChevronRight className="h-4 w-4 text-[#0A0A0A]" strokeWidth={1.33} />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7">
            {DAY_LABELS.map((label) => (
              <div
                key={label}
                className="flex h-[19px] w-8 items-center justify-center text-[12.8px] font-normal leading-[19px] tracking-[-0.06px] text-[#717182]"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2">
            {calendarDays.map((d) => {
              const isSelected = isSameDay(d, selectedDate);
              const isCurrentMonth = isSameMonth(d, viewMonth);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => onSelectDate?.(format(d, "yyyy-MM-dd"))}
                  className={`mx-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sm font-normal leading-5 tracking-[-0.15px] transition ${
                    isSelected
                      ? "bg-[#E9EBEF] text-[#030213]"
                      : isCurrentMonth
                        ? "text-[#0A0A0A] hover:bg-[#F3F4F6]"
                        : "text-[#717182] hover:bg-[#F3F4F6]"
                  }`}
                >
                  {format(d, "d")}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Call Sheet Blocks right */}
      <div
        className="relative flex w-[256px] shrink-0 flex-col bg-[rgba(249,250,251,0.5)]"
        style={{ height: 323 }}
      >
        <div className="box-border flex flex-col gap-0.5 border-b border-[#F3F4F6] bg-white px-3 pb-1 pt-3">
          <div className="relative h-4 w-full">
            <svg
              className="absolute left-0 top-0.5 h-3 w-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4F39F6"
              strokeWidth="1"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" strokeLinecap="round" />
            </svg>
            <span className="absolute left-5 top-0 text-xs font-bold leading-4 text-[#101828]">
              Call Sheet Blocks
            </span>
          </div>
          <p className="text-[10px] font-normal leading-[15px] tracking-[0.12px] text-[#99A1AF]">
            Select up to 3 per day · {enabledCount}/3 selected
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-2">
          <div className="flex flex-col items-center gap-1">
            {displayOptions.length === 0 ? (
              <p className="px-1 py-2 text-[10px] text-[#99A1AF]">Loading call sheets…</p>
            ) : (
              displayOptions.map((sheet) => (
                <CallSheetOptionButton
                  key={sheet.id}
                  sheet={sheet}
                  selected={selectedIds.has(sheet.id)}
                  onToggle={() => handleToggleCallSheet(sheet)}
                />
              ))
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCustomForm}
          className="mx-2 mb-2 flex h-[39px] w-[240px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D1D5DC] text-xs font-semibold leading-4 text-[#99A1AF] transition hover:text-[#6B7280]"
        >
          <Plus className="h-[11px] w-[11px]" strokeWidth={1.5} />
          Add Custom Call Sheet
        </button>

        <div className="box-border border-t border-[#F3F4F6] px-2 pb-2 pt-2">
          <p className="text-center text-[9px] font-normal leading-[14px] tracking-[0.17px] text-[#99A1AF]">
            Adjusts Call Sheet times automatically
          </p>
        </div>

        {showCustomForm && (
          <div
            className="absolute z-30 box-border flex flex-col items-start overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-lg"
            style={{
              width: 222,
              height: 112,
              padding: "4px 8px",
              top: customFormPosition.top,
              left: customFormPosition.left,
              right: customFormPosition.right,
            }}
          >
            <p
              className="h-[14px] w-[184px] shrink-0 text-[9px] font-bold uppercase leading-[14px] tracking-[0.45px] text-[#90A1B9]"
              style={{ fontFamily: "Poppins, Inter, sans-serif" }}
            >
              Custom Call Sheet
            </p>

            <div className="flex h-[62px] w-[206px] shrink-0 flex-col items-center self-stretch pt-1">
              <div className="flex h-5 w-[190px] shrink-0 items-center">
                <input
                  placeholder="Name (e.g. Split Shift)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="box-border h-5 w-[190px] rounded border border-[#E2E8F0] bg-white pl-2 text-[10px] font-medium leading-3 text-[#0A0A0A] outline-none placeholder:text-[#90A1B9]"
                />
              </div>

              <div className="flex h-[38px] w-[190px] shrink-0 items-center gap-2">
                <div className="flex h-9 w-[90px] flex-col">
                  <div className="flex h-4 flex-col pb-0.5">
                    <span
                      className="h-[14px] text-[9px] font-medium uppercase leading-[14px] tracking-[0.45px] text-[#6B7280]"
                      style={{ fontFamily: "Poppins, Inter, sans-serif" }}
                    >
                      Start
                    </span>
                  </div>
                  <input
                    type="time"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="box-border h-5 w-[90px] rounded border border-[#E2E8F0] bg-white px-1 text-[9px] text-[#64748B] outline-none"
                  />
                </div>
                <div className="flex h-[38px] w-[92px] flex-col">
                  <div className="flex h-4 flex-col pb-0.5">
                    <span
                      className="h-[14px] text-[9px] font-medium uppercase leading-[14px] tracking-[0.45px] text-[#4A5565]"
                      style={{ fontFamily: "Poppins, Inter, sans-serif" }}
                    >
                      End
                    </span>
                  </div>
                  <input
                    type="time"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="box-border h-[22px] w-[92px] rounded border border-[#E2E8F0] bg-white px-1 text-[9px] text-[#64748B] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex w-[198px] flex-col self-center pt-1">
              <div className="flex h-[21px] items-start gap-3">
                <button
                  type="button"
                  onClick={handleAddCustomCallSheet}
                  disabled={!customName.trim() || !customStart || !customEnd}
                  className="h-[21px] w-[140px] shrink-0 rounded bg-[#155DFC] text-[10px] font-bold leading-[15px] text-white transition enabled:cursor-pointer enabled:opacity-100 disabled:opacity-40"
                  style={{ fontFamily: "Poppins, Inter, sans-serif" }}
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="box-border h-[21px] w-[46px] shrink-0 cursor-pointer rounded border border-[#E2E8F0] bg-white text-[10px] font-medium leading-[15px] text-[#90A1B9]"
                  style={{ fontFamily: "Poppins, Inter, sans-serif" }}
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 cursor-pointer text-gray-400 transition hover:text-gray-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
