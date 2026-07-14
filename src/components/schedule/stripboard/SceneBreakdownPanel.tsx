"use client";

import { CircleCheck, GripVertical, Maximize2, Minimize2 } from "lucide-react";
import type { BreakdownScene } from "@/store/useStripBoardStore";
import {
  COMBO_TAG_COLORS,
  DocumentIcon,
  TAB_FILTERS,
  TabFilter,
  getComboTag,
} from "./stripboard.utils";

interface SceneBreakdownPanelProps {
  scenes: BreakdownScene[];
  allScenesCount: number;
  loading: boolean;
  tab: TabFilter;
  onTabChange: (tab: TabFilter) => void;
  filter: string;
  onFilterChange: (v: string) => void;
  expanded: boolean;
  previewExpanded: boolean;
  onExpandedChange: (v: boolean) => void;
  onDragStart: (scene: BreakdownScene) => void;
}

export function SceneBreakdownPanel({
  scenes,
  allScenesCount,
  loading,
  tab,
  onTabChange,
  filter,
  onFilterChange,
  expanded,
  previewExpanded,
  onExpandedChange,
  onDragStart,
}: SceneBreakdownPanelProps) {
  return (
    <div
      className={`min-w-0 bg-white flex flex-col z-10 shadow-lg shadow-black/5 transition-[flex-basis,width] duration-300 ease-in-out border-r border-gray-200 rounded-l-2xl overflow-hidden ${
        expanded ? "basis-[70%]" : "basis-[300px]"
      }`}
    >
      {/* Header */}
      <div className="border-b border-gray-200 bg-gray-50 flex flex-col gap-2 p-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DocumentIcon className="text-gray-500" />
            <span className="text-[11px] font-bold text-gray-600 uppercase tracking-widest">
              Script Breakdown
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold text-gray-400 bg-gray-200 px-1.5 rounded mr-2">
              {allScenesCount}
            </span>
            {expanded ? (
              <button
                onClick={() => onExpandedChange(false)}
                className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer text-indigo-600 bg-white shadow-sm"
                title="Restore View"
                type="button"
              >
                <Minimize2 className="w-[14px] h-[14px]" />
              </button>
            ) : (
              <button
                onClick={() => onExpandedChange(true)}
                className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer"
                title="Maximize Breakdown"
                type="button"
              >
                <Maximize2 className="w-[14px] h-[14px]" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-200 rounded-lg p-0.5">
          {TAB_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wide rounded-md transition cursor-pointer ${
                tab === t
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 border border-gray-200 bg-white rounded-lg px-2.5 py-1.5">
          <svg
            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Search scenes..."
            className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
          />
        </div>

        {/* Column headers */}
        {previewExpanded ? (
          <div className="flex items-center px-3 py-2 bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase grid grid-cols-[60px_2fr_1fr_1fr_140px] gap-4">
            <span className="text-center">Scene #</span>
            <span>Scene Name</span>
            <span className="text-center">Setting</span>
            <span>Location</span>
            <div className="flex items-center justify-end gap-1.5">
              <span>Cast ID</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center px-1 pt-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider w-8 flex-shrink-0">
              #
            </span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex-1">
              Slugline
            </span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => onExpandedChange(true)}
                className="p-0.5 rounded hover:bg-white text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer"
                title="Expand Preview"
                type="button"
              >
                <Maximize2 className="w-[10px] h-[10px]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scene list */}
      <div className="flex-1 overflow-y-auto bg-white" style={{ scrollbarWidth: "thin" }}>
        {loading && (
          <div className="flex items-center justify-center h-16 text-xs text-gray-400">
            Loading scenes...
          </div>
        )}
        {!loading &&
          scenes.map((scene) => {
            const comboTag = getComboTag(scene.scene_label);
            const comboColor = comboTag
              ? COMBO_TAG_COLORS[comboTag] ?? "bg-gray-100 text-gray-500"
              : "";
            const displaySetting = scene.setting ?? "-";
            const displayLocation = scene.location ?? "-";
            const displayDescription = scene.description || "";

            return previewExpanded ? (
              <div
                key={scene.id}
                draggable={!scene.is_present}
                onDragStart={() => onDragStart(scene)}
                className={`grid grid-cols-[60px_2fr_1fr_1fr_140px] gap-4 items-center p-3 border-b border-gray-100 cursor-pointer group transition-colors ${
                  scene.is_present
                    ? "hover:bg-gray-50 bg-gray-50 opacity-60"
                    : "hover:bg-gray-50 bg-white"
                }`}
              >
                <div className="font-mono font-black text-xl text-gray-900 text-center border-r border-gray-200">
                  {scene.scene_number}
                </div>
                <div className="flex flex-col justify-center h-full min-w-0 pr-2">
                  <div className="font-medium text-sm text-gray-800 line-clamp-1 truncate">
                    {displayDescription || scene.scene_label}
                  </div>
                  {scene.is_present && (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 uppercase bg-emerald-100 px-1.5 py-0.5 rounded-full border border-emerald-200 shrink-0 w-fit mt-1">
                      <CircleCheck className="w-2 h-2" />
                      Scheduled
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold uppercase text-gray-500 text-center">
                  <span
                    className={`px-2 py-1 rounded border ${
                      comboTag ? comboColor : "bg-white border-gray-300 text-gray-600"
                    }`}
                  >
                    {displaySetting}
                  </span>
                </div>
                <div className="font-bold text-sm text-gray-700 truncate">{displayLocation}</div>
                <div className="text-right pr-3">
                  {(scene.characters ?? []).length === 0 ? (
                    <span className="font-semibold text-[12px] text-gray-500">—</span>
                  ) : (
                    Array.from(
                      { length: Math.ceil((scene.characters ?? []).length / 4) },
                      (_, i) => (scene.characters ?? []).slice(i * 4, i * 4 + 4)
                    ).map((row, i) => (
                      <div key={i} className="font-semibold text-[12px] text-gray-500 whitespace-nowrap">
                        {row.join(", ")}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div
                key={scene.id}
                draggable={!scene.is_present}
                onDragStart={() => onDragStart(scene)}
                className={`flex items-center gap-3 p-2.5 border-b border-gray-100 cursor-pointer group transition-all duration-200 relative select-none ${
                  scene.is_present
                    ? "bg-gray-100 hover:bg-gray-100"
                    : "bg-white hover:bg-blue-50 hover:pl-3 shadow-sm z-10 hover:shadow-md cursor-grab active:cursor-grabbing"
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 transition-all ${
                    scene.is_present
                      ? "bg-emerald-500/30"
                      : "bg-transparent group-hover:bg-indigo-500"
                  }`}
                />
                {!scene.is_present && (
                  <div className="absolute left-1.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="w-3 h-3" />
                  </div>
                )}
                <span
                  className={`font-bold w-10 shrink-0 text-right pr-3 border-r border-gray-200 text-lg transition-colors ${
                    scene.is_present ? "text-gray-400" : "text-gray-900"
                  }`}
                >
                  {scene.scene_number}
                </span>
                <div className="flex-1 min-w-0 pl-1">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate font-bold text-sm leading-none ${
                          scene.is_present ? "text-gray-500" : "text-gray-800"
                        }`}
                      >
                        {displayDescription || scene.scene_label}
                      </span>
                      {scene.is_present && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 uppercase bg-emerald-100 px-1.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                          <CircleCheck className="w-2 h-2" />
                          Scheduled
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-medium truncate leading-tight ${
                        scene.is_present ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      {displayLocation}
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <div className="flex items-center gap-2">
                        {comboTag && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm border shrink-0 transition-colors ${
                              scene.is_present
                                ? "bg-gray-200 border-gray-300 text-gray-500"
                                : comboColor
                            }`}
                          >
                            {comboTag}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        {!loading && scenes.length === 0 && (
          <div className="flex items-center justify-center min-h-[280px] w-full text-xs text-gray-400 text-center px-4">
            {allScenesCount === 0
              ? "No scenes loaded. Select a screenplay to import scenes."
              : "No scenes found"}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-gray-100 bg-gray-50 text-center">
        <span className="text-[11px] text-gray-400">{allScenesCount} total scenes</span>
      </div>
    </div>
  );
}
