"use client";

import { format, parseISO } from "date-fns";
import { Clock, Calendar, FileText, GripVertical, X } from "lucide-react";
import type { BreakdownScene, StripboardDay } from "@/store/useStripBoardStore";
import {
  COMBO_ACCENT_COLORS,
  getComboTag,
} from "./stripboard.utils";
import { formatCompactCallTimeRange } from "./callSheetUtils";

const CALL_SHEET_CLOCK_COLORS = {
  regular: "#4880FF",
  afternoon: "#F59E0B",
  night: "#0F172A",
  custom: "#22C55E",
} as const;

function getCallSheetClockColor(name: string): string {
  const normalizedName = name.trim().toLowerCase();

  if (
    normalizedName.includes("regular") ||
    normalizedName.includes("morning")
  ) {
    return CALL_SHEET_CLOCK_COLORS.regular;
  }

  if (normalizedName.includes("afternoon")) {
    return CALL_SHEET_CLOCK_COLORS.afternoon;
  }

  if (normalizedName.includes("night")) {
    return CALL_SHEET_CLOCK_COLORS.night;
  }

  return CALL_SHEET_CLOCK_COLORS.custom;
}

export interface ColProps {
  day: StripboardDay;
  breakdownScenes: BreakdownScene[];
  totalDays: number;
  isDraggingOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onRemoveScene: (placementId: string, sceneId: string) => void;
  onSceneDragStart: (
    scene: BreakdownScene,
    sourceDayId?: string,
    sourcePlacementId?: string
  ) => void;
  onCallTime: (e: React.MouseEvent) => void;
  onViewCallSheet: () => void;
  onDeleteDay: () => void;
  isPreviewSelected: boolean;
}

export function ShootingDayColumn({
  day,
  breakdownScenes,
  totalDays,
  isDraggingOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onRemoveScene,
  onSceneDragStart,
  onCallTime,
  onViewCallSheet,
  onDeleteDay,
  isPreviewSelected,
}: ColProps) {
  const dateLabel = day.date ? format(parseISO(day.date), "EEE, MMM d") : `Day ${day.day}`;

  return (
    <div
      className={`group/col w-[320px] flex-shrink-0 flex flex-col h-full rounded-[10px] backdrop-blur-sm border shadow-sm transition ${
        isDraggingOver ? "bg-blue-50/80 border-blue-200" : "bg-[#F3F4F680] border-[#D1D5DC80]"
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Delete button — outside overflow-hidden card */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDeleteDay();
        }}
        className="absolute -top-2 -right-2 z-10 w-6 h-6 rounded-full bg-red-500 border-2 border-white shadow-md flex items-center justify-center text-white hover:bg-red-600 transition-colors opacity-0 group-hover/col:opacity-100"
        title="Delete this shooting day"
      >
        <X className="w-3.5 h-3.5" strokeWidth={2.5} />
      </button>

      <div
        className={`mb-8 border rounded-[10px] overflow-hidden transition-all flex flex-col h-full bg-white shadow-sm ${
          isPreviewSelected
            ? "ring-2 ring-indigo-500 border-gray-200"
            : "border-gray-200 hover:border-gray-300"
        }`}
      >
        {/* Day header */}
        <div className="bg-white p-3 border-b border-[#F3F4F6] shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative bg-[#101828] text-white w-10 h-10 rounded-[10px] flex flex-col items-center justify-center font-bold shadow-sm flex-shrink-0">
                <span className="text-[8px] uppercase font-medium text-gray-400 leading-none mb-0.5">
                  Day
                </span>
                <span className="leading-none text-[20px]">{day.day}</span>
              </div>
              <div
                className="group/date flex min-w-0 flex-col gap-1 cursor-pointer select-none"
                onClick={onCallTime}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#101828] text-[16px] leading-[20px]">
                    {dateLabel}
                  </span>
                  <Calendar className="w-[13px] h-[13px] text-gray-300 group-hover/date:text-indigo-500 transition-colors" />
                </div>
                {day.call_sheets.length > 0 ? (
                  <div className="flex min-w-0 flex-col gap-0.5">
                    {day.call_sheets.slice(0, 3).map((cs) => (
                      <div key={cs.id} className="flex min-w-0 items-center gap-1.5">
                        <Clock
                          className="w-[9px] h-[9px] shrink-0"
                          style={{
                            color: getCallSheetClockColor(cs.name),
                          }}
                        />
                        <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.25px] leading-none text-[#4880FF]">
                          {cs.name}
                        </span>
                        {cs.from_time && cs.to_time && (
                          <span className="shrink-0 text-[9px] font-medium tracking-[0px] leading-none bg-[#F3F4F6] text-gray-500 px-1.5 py-0.5 rounded">
                            {formatCompactCallTimeRange(cs.from_time, cs.to_time)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-[9px] h-[9px] shrink-0 text-gray-300" />
                    <span className="text-[10px] font-medium leading-none text-gray-400">
                      No call sheet
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex shrink-0 flex-col items-end gap-0.5 whitespace-nowrap bg-[#F9FAFB] border border-[#E5E7EB] rounded-[8px] px-2 py-1">
                <span className="whitespace-nowrap text-[8px] uppercase tracking-[0.4px] text-gray-400 font-medium leading-none">
                  Tot. Shoot
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="whitespace-nowrap text-[9px] uppercase tracking-wider text-gray-600 font-semibold leading-none">
                    Days
                  </span>
                  <span className="text-[13px] font-bold text-[#101828] leading-none">
                    {totalDays}
                  </span>
                </div>
              </div>
              <button
                onClick={onViewCallSheet}
                className="text-[10px] py-1 px-2 font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 group/btn cursor-pointer text-[#4880FF] hover:text-[#2f66e8]"
                title="View Call Sheet Details"
                type="button"
              >
                <span>VIEW</span>
                <FileText className="w-2.5 h-2.5 text-[#4880FF] group-hover/btn:text-[#2f66e8]" />
              </button>
            </div>
          </div>
        </div>

        {/* Body */}
        <div
          className="flex-1 overflow-y-auto p-2 flex flex-col bg-[#F9FAFB80]"
          style={{ scrollbarWidth: "thin" }}
        >
          {day.scenes.length > 0 && (
            <div>
              {day.scenes.map((placement) => {
                const sc = placement.breakdown;
                if (!sc) return null;
                const tags = getComboTag(sc.scene_label);
                const accentColor = tags
                  ? (COMBO_ACCENT_COLORS[tags] ?? "#9CA3AF")
                  : "#9CA3AF";
                const fullScene = breakdownScenes.find((b) => b.id === sc.id);
                const sceneData = fullScene ?? sc;
                const shootLocation =
                  sceneData.shoot_location ?? sc.shoot_location;

                const locationLine = [
                  shootLocation?.name?.trim(),
                  shootLocation?.set_name?.trim(),
                ]
                  .filter(Boolean)
                  .join(" - ");

                const setting =
                  sceneData.scene_label
                    ?.split(/\s*-\s*/, 1)[0]
                    ?.trim() ?? "";

                const castIds =
                  fullScene?.characters ?? sc.characters ?? [];

                const description =
                  sceneData.scene_description ||
                  sceneData.description ||
                  "";
                return (
                  <div
                    key={placement.id}
                    draggable
                    onDragStart={() => onSceneDragStart(sc, day.id, placement.id)}
                    className="relative flex flex-col overflow-hidden p-2 pl-4 mb-2 shadow-sm rounded-lg cursor-grab active:cursor-grabbing select-none transition-transform hover:scale-[1.01] group bg-white text-gray-900 border border-gray-300"
                  >
                    <div
                      className="absolute left-0 top-0 bottom-0 w-3"
                      style={{ backgroundColor: accentColor }}
                      aria-hidden="true"
                    />
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="w-3.5 h-3.5 text-gray-400 -ml-1 flex-shrink-0" />
                        <span className="font-bold text-[18px] leading-none font-mono">
                          {sc.scene_number}
                        </span>
                        <div className="flex gap-1 flex-col min-w-0 ml-1">
                          <div className="font-bold text-[12px] uppercase tracking-[-0.3px] truncate leading-[15px] text-[#101828]">
                            {locationLine || "No location"}
                          </div>
                          {setting && (
                            <div className="text-[10px] text-[#101828] opacity-80 font-medium leading-none mt-0.5">
                              {setting}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0 ml-2 relative">
                        <button
                          onClick={() => onRemoveScene(placement.id, sc.id)}
                          className="absolute -top-1 -right-1 p-1 bg-white/80 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-all z-20 cursor-pointer"
                          title="Remove from schedule"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] leading-tight opacity-90 line-clamp-2 mb-2 font-medium">
                      {description ||
                        `Action sequence awaiting schedule #${sc.scene_number}`}
                    </div>
                    <div className="flex items-center justify-between border-t border-black/10 pt-1.5 mt-auto">
                      <div className="flex items-center" style={{ gap: 4 }}>
  {castIds.slice(0, 6).map((char, i) => (
    <div
      key={i}
      className="box-border flex items-center justify-center shrink-0 rounded-md border border-[#E5E7EB] bg-[#F3F4F6]"
      style={{ height: 16, padding: "3px 6px 4px" }}
      title={String(char)}
    >
      <span
        className="font-bold text-[10px] leading-[15px] text-black"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        {String(char)}
      </span>
    </div>
  ))}

  {castIds.length > 6 && (
    <div
      className="box-border flex items-center justify-center shrink-0 rounded-md border border-[#E5E7EB] bg-[#F3F4F6]"
      style={{ height: 16, padding: "3px 6px 4px" }}
      title={`${castIds.length - 6} more`}
    >
      <span
        className="font-bold text-[10px] leading-[15px] text-black"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        ...
      </span>
    </div>
  )}
</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {isDraggingOver && day.scenes.length === 0 && (
            <div className="flex-1 m-2 border-2 border-dashed border-blue-300 rounded-xl flex items-center justify-center min-h-[200px]">
              <span className="text-xs text-blue-400 font-medium">Drop scene here</span>
            </div>
          )}

          {day.scenes.length === 0 && !isDraggingOver && (
            <div className="flex-1 m-2 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center min-h-[200px]">
              <p className="text-sm font-medium text-gray-400">Day {day.day} - Empty</p>
              <p className="text-xs text-gray-300 mt-1">Drag scenes from Pending</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}