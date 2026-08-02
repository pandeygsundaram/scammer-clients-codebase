"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X, Plus, Check, Pencil } from "lucide-react";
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
  onAddCustomCallSheet: (sheet: { name: string; from_time: string; to_time: string }) => Promise<void>;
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

function CustomCallSheetButton({
  sheet,
  selected,
  onToggle,
  onEdit,
  onRemove,
}: {
  sheet: ApiCallSheet;
  selected: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const timeLabel = formatCompactCallTimeRange(sheet.from_time, sheet.to_time);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`group/cust box-border flex h-[41px] w-[240px] flex-col items-start rounded-lg px-[10.5px] pt-3 pb-[0.62px] text-left transition cursor-pointer ${
        selected
          ? "border border-[rgba(16,185,129,0.25)] bg-[rgba(16,185,129,0.05)] shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]"
          : "border border-transparent"
      }`}
    >
      <div className="flex h-[17px] w-full items-center justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded ${
              selected
                ? "border border-[#10B981] bg-[#10B981]"
                : "border border-[#D1D5DB] bg-white"
            }`}
          >
            {selected && <Check className="h-2 w-2 text-white" strokeWidth={3} />}
          </div>
          <span
            className={`truncate text-xs font-semibold leading-4 ${
              selected ? "text-[#10B981]" : "text-[#4A5565]"
            }`}
          >
            {sheet.name}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {timeLabel && (
            <span
              className={`shrink-0 font-mono text-[10px] ${
                selected ? "text-[rgba(16,185,129,0.5)]" : "text-[#6B7280]"
              }`}
            >
              {timeLabel}
            </span>
          )}
          <div className="ml-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/cust:opacity-100">
            <button
              type="button"
              title="Edit"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="cursor-pointer rounded p-0.5 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
            >
              <Pencil className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              title="Remove"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="cursor-pointer rounded p-0.5 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CallTimePopup({ day, onSelectDate, onAddCustomCallSheet, onClose }: Props) {
  const activeDay = useStripBoardStore((s) => {
    const master = s.stripboardMasters.find((m) => m.id === s.activeStripboardId);
    return master?.stripboard.find((d) => d.id === day.id) ?? day;
  });
  const { callSheets, fetchCallSheets, toggleCallSheetOnDay } = useStripBoardStore();

  const initialDate = activeDay.date ? new Date(activeDay.date) : new Date();
  const [viewMonth, setViewMonth] = useState(initialDate);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [editingCustomSheet, setEditingCustomSheet] = useState<ApiCallSheet | null>(null);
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

  // Call sheets already on this day (deduped)
  const dayAssignedOptions = useMemo(() => {
    const seen = new Set<string>();
    return (activeDay.call_sheets ?? []).filter((cs) => {
      if (seen.has(cs.id)) return false;
      seen.add(cs.id);
      return true;
    });
  }, [activeDay.call_sheets]);

  // The catalog (GET /api/call-sheet/) is the single source of truth for what
  // counts as a "regular" sheet — everything else, matched purely by name, is custom.
  const catalogNamesLower = useMemo(
    () => new Set(callSheets.map((cs) => cs.name.trim().toLowerCase())),
    [callSheets]
  );

  const regularAssignedOptions = useMemo(
    () => dayAssignedOptions.filter((cs) => catalogNamesLower.has(cs.name.trim().toLowerCase())),
    [dayAssignedOptions, catalogNamesLower]
  );
  const customOptions = useMemo(
    () => dayAssignedOptions.filter((cs) => !catalogNamesLower.has(cs.name.trim().toLowerCase())),
    [dayAssignedOptions, catalogNamesLower]
  );

  // Catalog sheets not yet on the day
  const unassignedCatalogOptions = useMemo(() => {
    const dayNames = new Set(dayAssignedOptions.map((cs) => cs.name.trim().toLowerCase()));
    return callSheets.filter((cs) => !dayNames.has(cs.name.trim().toLowerCase()));
  }, [callSheets, dayAssignedOptions]);

  const displayOptions = useMemo(
    () => [...regularAssignedOptions, ...unassignedCatalogOptions],
    [regularAssignedOptions, unassignedCatalogOptions]
  );

  const handleOpenCustomForm = () => {
    if (enabledCount >= 3) {
      toast.error("You can select up to 3 call sheets per day.");
      return;
    }

    setEditingCustomSheet(null);
    setCustomName("");
    setCustomStart("");
    setCustomEnd("");
    setShowCustomForm(true);
  };

  const handleEditCustomCallSheet = (sheet: ApiCallSheet) => {
    setEditingCustomSheet(sheet);
    setCustomName(sheet.name);
    setCustomStart(sheet.from_time);
    setCustomEnd(sheet.to_time);
    setShowCustomForm(true);
  };

  // Custom sheets aren't part of the reusable catalog, so unchecking one removes
  // it from the day outright (via the same real removeCallSheet API call used
  // for regular sheets) instead of leaving a disabled row behind.
  const handleRemoveCustomCallSheet = (sheet: ApiCallSheet) => {
    handleToggleCallSheet(sheet);
  };

  const handleCancelCustomForm = () => {
    setShowCustomForm(false);
    setEditingCustomSheet(null);
    setCustomName("");
    setCustomStart("");
    setCustomEnd("");
  };

  const handleAddCustomCallSheet = async () => {
    const isEditing = Boolean(editingCustomSheet);

    if (!isEditing && enabledCount >= 3) {
      toast.error("You can select up to 3 call sheets per day.");
      return;
    }

    const name = customName.trim() || "Custom Call Sheet";
    if (catalogNamesLower.has(name.toLowerCase())) {
      toast.error(`"${name}" is a reserved call sheet name — pick a different name.`);
      return;
    }
    // No update-by-id endpoint exists for call sheets, so editing removes the
    // old entry (real API call) and creates the new one in its place.
    const oldSheet = editingCustomSheet;
    if (oldSheet) {
      const removeOk = await handleToggleCallSheet(oldSheet);
      if (!removeOk) return; // couldn't remove the old one — leave everything as-is
    }
    try {
      await onAddCustomCallSheet({
        name,
        from_time: customStart,
        to_time: customEnd,
      });
    } catch {
      if (oldSheet) {
        // Create failed after the old sheet was already removed — restore it
        // so the user doesn't lose their custom call sheet entirely.
        await onAddCustomCallSheet({
          name: oldSheet.name,
          from_time: oldSheet.from_time,
          to_time: oldSheet.to_time,
        }).catch(() => {});
        toast.error("Failed to save changes — restored the original call sheet.");
      } else {
        toast.error("Failed to add call sheet.");
      }
      return;
    }
    setCustomName("");
    setCustomStart("");
    setCustomEnd("");
    setEditingCustomSheet(null);
    setShowCustomForm(false);
  };

  async function handleToggleCallSheet(sheet: ApiCallSheet): Promise<boolean> {
    const alreadySelected = selectedIds.has(sheet.id);
    if (!alreadySelected && enabledCount >= 3) {
      toast.error("You can select up to 3 call sheets per day.");
      return false;
    }
    const ok = await toggleCallSheetOnDay(activeDay.id, sheet);
    if (!ok) {
      toast.error("Failed to update call sheets. Please try again.");
    } else if (!alreadySelected) {
      toast.success(`${sheet.name} added to Day ${activeDay.day}`);
    } else {
      toast.success(`${sheet.name} removed from Day ${activeDay.day}`);
    }
    return ok;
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

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-2 pb-2 overflow-x-hidden">
          <div className="flex flex-col gap-1">
            {displayOptions.length === 0 && customOptions.length === 0 ? (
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

            {customOptions.length > 0 && (
              <>
                <div className="flex items-center gap-2 py-1 px-0.5">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-[9px] uppercase tracking-wider text-gray-400">Custom</span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                {customOptions.map((sheet) => (
                  <CustomCallSheetButton
                    key={sheet.id}
                    sheet={sheet}
                    selected
                    onToggle={() => handleRemoveCustomCallSheet(sheet)}
                    onEdit={() => handleEditCustomCallSheet(sheet)}
                    onRemove={() => handleRemoveCustomCallSheet(sheet)}
                  />
                ))}
              </>
            )}

            {showCustomForm ? (
              <div className="mt-1 box-border flex w-full flex-col bg-white px-1 pb-1 pt-0.5">
                <p className="mb-1 text-[9px] font-bold uppercase leading-[13.5px] tracking-[0.45px] text-[#90A1B9]">
                  Custom Call Sheet
                </p>

                <input
                  placeholder="Name (e.g. Split Shift)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="h-[20px] w-full rounded-[4px] border border-[#D9E1EC] bg-white px-2 text-[10px] text-[#475569] outline-none placeholder:text-[#A9B5C6] focus:border-[#8FB0F6]"
                />

                <div className="mt-1.5 grid w-full grid-cols-2 gap-2">
                  <label className="flex min-w-0 flex-col">
                    <span className="mb-1 text-[9px] font-[500] uppercase leading-[13.5px] tracking-[0.45px] text-[#90A1B9]">
                      Start
                    </span>
                    <input
                      type="time"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="h-[20px] min-w-0 rounded-[4px] border border-[#D9E1EC] bg-white px-1.5 text-[10px] text-[#475569] outline-none focus:border-[#8FB0F6]"
                    />
                  </label>

                  <label className="flex min-w-0 flex-col">
                    <span className="mb-1 text-[9px] font-[500] uppercase leading-[13.5px] tracking-[0.45px] text-[#90A1B9]">
                      End
                    </span>
                    <input
                      type="time"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="h-[20px] min-w-0 rounded-[4px] border border-[#D9E1EC] bg-white px-1.5 text-[10px] text-[#475569] outline-none focus:border-[#8FB0F6]"
                    />
                  </label>
                </div>

                <div className="mt-1.5 flex w-full items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddCustomCallSheet}
                    disabled={
                      !customName.trim() ||
                      !customStart ||
                      !customEnd ||
                      (!editingCustomSheet && enabledCount >= 3)
                    }
                    className="h-[21px] flex-1 rounded-[4px] bg-[#4880FF] text-[10px] font-semibold text-white transition-colors hover:bg-[#7399EE] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {editingCustomSheet ? "Save" : "Add"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelCustomForm}
                    className="h-[21px] w-[50px] rounded-[4px] border border-[#D9E1EC] bg-white text-[10px] font-medium text-[#91A0B4] transition-colors hover:bg-[#F8FAFC]"
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenCustomForm}
                disabled={enabledCount >= 3}
                className="mt-0.5 flex w-full cursor-pointer items-center gap-2 rounded-md border border-dashed border-gray-300 px-2.5 py-2 text-left text-xs text-gray-400 transition-all hover:border-indigo-400 hover:bg-indigo-50/40 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:bg-transparent disabled:hover:text-gray-400"
              >
                <Plus className="h-[11px] w-[11px]" strokeWidth={2} />
                {enabledCount >= 3
                  ? "Maximum 3 Call Sheets Selected"
                  : "Add Custom Call Sheet"}
              </button>
            )}
          </div>
        </div>

        <div className="box-border border-t border-[#F3F4F6] px-2 pb-2 pt-2">
          <p className="text-center text-[9px] font-normal leading-[14px] tracking-[0.17px] text-[#99A1AF]">
            Adjusts Call Sheet times automatically
          </p>
        </div>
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