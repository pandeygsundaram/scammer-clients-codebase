"use client";

import { ArrowRight, ChevronDown, Clock } from "lucide-react";
import type { StripboardDay } from "@/store/useStripBoardStore";
import {
  callSheetAfterButtonsClass,
  formatCompactCallTimeRange,
  interFontStyle,
  parseDayNight,
  parseIntExt,
} from "@/components/schedule/stripboard/callSheetUtils";
import type { CallSheetOption } from "../types";

interface Props {
  placements: StripboardDay["scenes"];
  activeSceneCount: number;
  otherSceneCount: number;
  inactiveCallSheets: CallSheetOption[];
  totalCallSheets: number;
  switchMenuPlacementId: string | null;
  onSwitchClick: (placementId: string) => void;
  onSwitchScene: (placementId: string, callSheetId: string) => void;
}

export default function ShootingScheduleSection({
  placements,
  activeSceneCount,
  otherSceneCount,
  inactiveCallSheets,
  totalCallSheets,
  switchMenuPlacementId,
  onSwitchClick,
  onSwitchScene,
}: Props) {
  return (
    <div className={callSheetAfterButtonsClass}>
      <div className="flex w-full items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <p
            className="text-[0.875rem] font-black uppercase leading-[1.25rem] tracking-[0.0875rem] text-[#101828]"
            style={interFontStyle}
          >
            Shooting Schedule
          </p>
          <span className="text-[10px] font-[900] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
            {activeSceneCount} scene{activeSceneCount !== 1 ? "s" : ""}
          </span>
        </div>

        <span
          className="text-[0.625rem] font-medium italic leading-[0.9375rem] text-[#99A1AF]"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {otherSceneCount} scene{otherSceneCount !== 1 ? "s" : ""} on{" "}
          {inactiveCallSheets.length === 1
            ? inactiveCallSheets[0].name
            : "other call sheets"}
        </span>
      </div>

      <div className="w-full border border-gray-800 rounded-none bg-white shadow-none">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-gray-50">
            <tr>
              {["SCN", "SET / DESCRIPTION", "D/N", "I/E",  ""].map(
                (heading) => (
                  <th
                    key={heading || "action"}
                    className="border-b border-r border-gray-800 px-3 py-2 text-left text-[0.75rem] font-bold uppercase leading-[1.07144rem] tracking-[0.03125rem] text-[#4A5565] last:border-r-0"
                    style={interFontStyle}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>

          <tbody>
            {placements.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-gray-400">
                  No scenes scheduled for this call
                </td>
              </tr>
            ) : (
              placements.map((placement) => {
                const scene = placement.breakdown;
                if (!scene) return null;

                return (
                  <tr key={placement.id} className="hover:bg-gray-50/50 group">
                    <td className="border-b border-r border-gray-800 px-3 py-3 text-center font-[900]">
                      {scene.scene_number}
                    </td>
                    <td className="border-b border-r border-gray-800 px-3 py-3">
                      <div
                        className="uppercase text-[0.875rem] font-bold leading-[1.16669rem] text-[#101828]"
                        style={interFontStyle}
                      >
                        {scene.scene_label}
                      </div>
                    </td>
                    <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-[900] uppercase">
                      {parseDayNight(scene.scene_label)}
                    </td>
                    <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-[900] uppercase">
                      {parseIntExt(scene.scene_label)}
                    </td>
                    
                    <td
                      className="border-b border-[#1E2939] relative"
                      style={{ width: 58.57, height: 49, minWidth: 58.57 }}
                    >
                      <button
                        type="button"
                        title={
                          totalCallSheets <= 2
                            ? `Move to ${inactiveCallSheets[0]?.name ?? "next"} Call`
                            : "Choose call sheet"
                        }
                        onClick={() => onSwitchClick(placement.id)}
                        disabled={inactiveCallSheets.length === 0}
                        className="absolute flex flex-col items-center justify-center hover:bg-gray-100 hover:text-[#4880FF] disabled:opacity-30 transition-colors rounded-[4px]"
                        style={{
                          left: 8.5,
                          top: 8.5,
                          width: 41.57,
                          height: 32,
                          padding: 4,
                          gap: 2,
                        }}
                      >
                        {totalCallSheets <= 2 ? (
                          <ArrowRight style={{ width: 10, height: 10, color: "#99A1AF" }} />
                        ) : (
                          <ChevronDown style={{ width: 10, height: 10, color: "#99A1AF" }} />
                        )}
                        <span
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 900,
                            fontSize: 8,
                            lineHeight: "12px",
                            textAlign: "center",
                            letterSpacing: "0.2px",
                            textTransform: "uppercase",
                            color: "#99A1AF",
                            width: 35,
                          }}
                        >
                          Switch
                        </span>
                      </button>

{switchMenuPlacementId === placement.id && totalCallSheets > 2 && (
  <div className="absolute right-0 top-full z-20 mt-1 min-w-[230px] rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg">
    <div className="flex flex-col gap-2">
      {inactiveCallSheets.map((callSheet) => (
        <button
          key={callSheet.id}
          type="button"
          onClick={() => onSwitchScene(placement.id, callSheet.id)}
          className="group flex w-full cursor-pointer items-center gap-2 text-left"
        >
          <Clock
            className="h-2.5 w-2.5 shrink-0 text-[#4880FF] transition-colors group-hover:text-blue-700"
            strokeWidth={2}
          />

          <span className="min-w-[105px] truncate text-[10px] font-semibold tracking-[0.25px] uppercase leading-none text-[#101828]">
            {callSheet.name}
          </span>

          {callSheet.from_time && callSheet.to_time && (
            <span className="shrink-0 rounded-md bg-[#F3F4F6] px-2 py-1 text-[9px] font-medium leading-none text-[#6A7282]">
              {formatCompactCallTimeRange(
                callSheet.from_time,
                callSheet.to_time,
              )}
            </span>
          )}
        </button>
      ))}
    </div>
  </div>
)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
