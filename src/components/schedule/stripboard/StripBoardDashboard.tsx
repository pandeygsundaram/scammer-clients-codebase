"use client";

import { useState, useRef, useEffect } from "react";
import { format, addDays, parseISO } from "date-fns";
import {
  RefreshCw,
  Plus,
  ChevronDown,
  Check,
  GripVertical,
  X,
  Clock,
  Calendar,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import type {
  BreakdownScene,
  StripboardDay,
  StripboardMaster,
} from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import CallTimePopup from "./CallTimePopup";
import SyncScriptDialog from "./SyncScriptDialog";
import CallSheetOverlay from "./CallSheetOverlay";
import ImportBreakdownDialog from "./ImportBreakdownDialog";

/* ── Exact combo badge colors from reference ── */
const COMBO_TAG_COLORS: Record<string, string> = {
  "EXT / DAY": "bg-[#FEF3C7] text-[#92400E]",
  "INT / DAY": "bg-[#F3F4F6] text-[#4B5563]",
  "EXT / NIGHT": "bg-[#DBEAFE] text-[#1E40AF]",
  "INT / NIGHT": "bg-[#D1FAE5] text-[#065F46]",
};
const COMBO_ACCENT_COLORS: Record<string, string> = {
  "EXT / DAY": "#EAB308",
  "INT / DAY": "#9CA3AF",
  "EXT / NIGHT": "#3B82F6",
  "INT / NIGHT": "#10B981",
};

function getComboTag(label: string): string | null {
  const isInt = /\bINT\b/i.test(label);
  const isExt = /\bEXT\b/i.test(label);
  const isNight = /\bNIGHT\b/i.test(label);
  const isDay = /\bDAY\b/i.test(label);
  const loc = isInt ? "INT" : isExt ? "EXT" : null;
  const time = isNight ? "NIGHT" : isDay ? "DAY" : null;
  if (loc && time) return `${loc} / ${time}`;
  return null;
}

const TAB_FILTERS = ["ALL", "PENDING", "SHOT"] as const;
type TabFilter = (typeof TAB_FILTERS)[number];

/* ── Film Strip Icon (image 7) ── */
function FilmStripIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="2"
        y="3"
        width="20"
        height="18"
        rx="3"
        fill="#6366F1"
        stroke="#6366F1"
        strokeWidth="1.5"
      />
      {/* Vertical dividers */}
      <path
        d="M8 3v18M16 3v18"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Sprocket holes left */}
      <circle cx="5" cy="7" r="1.2" fill="white" />
      <circle cx="5" cy="12" r="1.2" fill="white" />
      <circle cx="5" cy="17" r="1.2" fill="white" />
      {/* Sprocket holes right */}
      <circle cx="19" cy="7" r="1.2" fill="white" />
      <circle cx="19" cy="12" r="1.2" fill="white" />
      <circle cx="19" cy="17" r="1.2" fill="white" />
    </svg>
  );
}

/* ── Document / Page Icon for Script Breakdown header (image 8) ── */
function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

/* ── Expand / Diagonal Arrows Icon (image 8) ── */
function ExpandIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </svg>
  );
}

function SquareOutlineTagIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="18"
      viewBox="0 0 16 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="11" height="13" stroke="#EAB308" strokeWidth="3" />
    </svg>
  );
}

export default function StripBoardDashboard() {
  const { selectedMovie } = useAuditionStore();
  const movieId =
    (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";
  const projectName =
    (selectedMovie as any)?.movie?.title ||
    (selectedMovie as any)?.title ||
    "Untitled Project";

  const {
    stripboardMasters,
    activeStripboardId,
    breakdownScenes,
    screenplays,
    callSheets,
    scenesLoading,
    loading,
    fetchStripboards,
    fetchBreakdownScenes,
    fetchCallSheets,
    fetchScreenplays,
    dragScene,
    removeScene,
    addDay,
    setActiveStripboard,
  } = useStripBoardStore();

  const activeBoard: StripboardMaster | undefined = stripboardMasters.find(
    (m) => m.id === activeStripboardId
  );
  const shootingDays: StripboardDay[] = activeBoard?.stripboard ?? [];

  const [tab, setTab] = useState<TabFilter>("ALL");
  const [leftFilter, setLeftFilter] = useState("");
  const [showEventDropdown, setShowEventDropdown] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [showSync, setShowSync] = useState(false);
  const [addingDay, setAddingDay] = useState(false);
  const [callTimeForDay, setCallTimeForDay] = useState<string | null>(null);
  const [callTimeAnchor, setCallTimeAnchor] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [callSheetDayIdx, setCallSheetDayIdx] = useState<number | null>(null);

  const draggingScene = useRef<{
    scene: BreakdownScene;
    sourceDayId?: string;
    sourcePlacementId?: string;
  } | null>(null);
  const [draggingOverDay, setDraggingOverDay] = useState<string | null>(null);

  /* ── Fetch data ── */
  useEffect(() => {
    if (!movieId) return;
    fetchStripboards(movieId).then(() => {
      fetchCallSheets();
      fetchScreenplays(movieId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  useEffect(() => {
    if (!activeBoard) return;
    const screenplay = screenplays[0];
    if (screenplay) {
      fetchBreakdownScenes(screenplay.id, activeBoard.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBoard?.id, screenplays.length]);

  const filteredScenes = breakdownScenes.filter((s) => {
    if (tab === "PENDING" && s.is_present) return false;
    if (tab === "SHOT" && !s.is_present) return false;
    if (
      leftFilter.trim() &&
      !s.scene_label.toLowerCase().includes(leftFilter.toLowerCase())
    )
      return false;
    return true;
  });

  const placedCount = breakdownScenes.filter((s) => s.is_present).length;
  const availableCount = breakdownScenes.filter((s) => !s.is_present).length;

  function handleDragStart(scene: BreakdownScene, sourceDayId?: string, sourcePlacementId?: string) {
    draggingScene.current = { scene, sourceDayId, sourcePlacementId };
  }

  async function handleDrop(dayId: string) {
    if (!draggingScene.current) return;
    const { scene, sourceDayId, sourcePlacementId } = draggingScene.current;
    draggingScene.current = null;
    setDraggingOverDay(null);

    const targetDay = shootingDays.find((d) => d.id === dayId);
    if (!targetDay) return;

    if (targetDay.scenes.some((sc) => sc.breakdown?.id === scene.id)) {
      toast.error("Scene already scheduled in this day.");
      return;
    }

    const sourceDay = sourceDayId
      ? shootingDays.find((d) => d.id === sourceDayId)
      : shootingDays.find((d) => d.scenes.some((sc) => sc.breakdown?.id === scene.id));

    try {
      if (sourceDay && sourceDay.id === dayId) return;

      if (sourceDay && sourceDay.id !== dayId) {
        const sourcePlacementIdResolved =
          sourcePlacementId ??
          sourceDay.scenes.find((sc) => sc.breakdown?.id === scene.id)?.id;

        if (sourcePlacementIdResolved && activeStripboardId) {
          useStripBoardStore.setState((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((d) =>
                      d.id === sourceDay.id
                        ? {
                            ...d,
                            scenes: d.scenes.filter((sc) => sc.id !== sourcePlacementIdResolved),
                          }
                        : d
                    ),
                  }
                : m
            ),
          }));
        }
      }

      const order = targetDay.scenes.length + 1;
      await dragScene(scene.id, dayId, order);
    } catch {
      toast.error("Failed to move scene to this day.");
    }
  }

  async function handleAddDay() {
    if (!activeBoard || addingDay) return;
    const lastDay = shootingDays[shootingDays.length - 1];
    const baseDate = lastDay?.date ? parseISO(lastDay.date) : new Date();
    const nextDate = lastDay?.date
      ? format(addDays(baseDate, 1), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd");
    const newDayNumber = (lastDay?.day ?? 0) + 1;
    const defaultCallSheet = callSheets[0]?.id;

    setAddingDay(true);
    try {
      await addDay(activeBoard.id, [
        {
          day: newDayNumber,
          date: nextDate,
          call_sheets: defaultCallSheet
            ? [{ call_sheet: defaultCallSheet }]
            : [],
        },
      ]);
      toast.success(`Day ${newDayNumber} added`);
    } catch {
      toast.error("Failed to add day. Check console for details.");
    } finally {
      setAddingDay(false);
    }
  }

  const callSheetDayObj =
    callSheetDayIdx !== null ? shootingDays[callSheetDayIdx] : null;

  if (loading)
    return (
      <div className="flex flex-1 items-center justify-center bg-[#F3F4F6] h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">
            Loading stripboard...
          </p>
        </div>
      </div>
    );

  return (
    <div className="flex flex-col bg-[#F3F4F6] h-full">
      {/* ═══════════════════════════════════════════
          TOP HEADER BAR
         ═══════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between flex-shrink-0">
        {/* Left: Project + Status */}
        <div className="flex items-center gap-5">
          {/* Film strip icon */}
          <FilmStripIcon className="flex-shrink-0" />

          {/* Project title */}
          <div className="relative flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              PROJECT: {projectName}
            </span>
            {/* Stripboard switcher (preserved logic) */}
            <button
              onClick={() => setShowEventDropdown((v) => !v)}
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700 transition cursor-pointer"
            >
              <ChevronDown className="w-3 h-3" />
            </button>
            {showEventDropdown && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowEventDropdown(false)}
                />
                <div className="absolute left-0 top-full mt-1 w-52 bg-white border border-gray-100 rounded-xl shadow-lg z-40 py-1 overflow-hidden">
                  {stripboardMasters.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setActiveStripboard(m.id);
                        setShowEventDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-sm text-gray-700 cursor-pointer"
                    >
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="flex-1 text-left">
                        {m.name ?? `Board ${m.id.slice(0, 6)}`}
                      </span>
                      {m.id === activeStripboardId && (
                        <Check className="w-3.5 h-3.5 text-blue-500" />
                      )}
                    </button>
                  ))}
                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setShowEventDropdown(false);
                        setShowCreateBoard(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-indigo-50 text-sm text-indigo-600 font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      New Stripboard
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Status chips */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                Shot:{" "}
                <span className="font-semibold text-gray-800">
                  {placedCount}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              <span>
                Scheduled:{" "}
                <span className="font-semibold text-gray-800">
                  {shootingDays.reduce((s, d) => s + d.scenes.length, 0)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>
                Pending:{" "}
                <span className="font-semibold text-gray-800">
                  {availableCount}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSync(true)}
            className="flex items-center gap-1.5 border border-gray-300 text-gray-600 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Re-Sync Script
          </button>
          <button
            onClick={() => {
              if (shootingDays.length === 0) return;
              setCallSheetDayIdx(0);
            }}
            disabled={shootingDays.length === 0}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-1.5 rounded-lg text-sm font-bold uppercase tracking-wide transition cursor-pointer"
          >
            Publish Shooting Call Sheet
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          MAIN LAYOUT
         ═══════════════════════════════════════════ */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT: Script Breakdown ── */}
        <div className="w-[320px] flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="px-5 pt-4 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <DocumentIcon className="text-gray-500" />
              <span className="text-[11px] font-bold text-gray-600 uppercase tracking-widest">
                Script Breakdown
              </span>
              <span className="text-[10px] font-bold text-gray-500 bg-gray-100 rounded-md px-2 py-0.5">
                {breakdownScenes.length}
              </span>
              <ExpandIcon className="text-gray-400 ml-auto" />
            </div>

            {/* Tabs - segmented control style (image 8) */}
            <div className="flex bg-gray-100 rounded-lg p-1 mb-3">
              {TAB_FILTERS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-1.5 text-[11px] font-bold uppercase tracking-wide rounded-md transition cursor-pointer ${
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
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-2.5 py-1.5 mb-3">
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
                value={leftFilter}
                onChange={(e) => setLeftFilter(e.target.value)}
                placeholder="Search scenes..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>

            {/* Column headers: # / SLUGLINE / PGS (image 8) */}
            <div className="flex items-center px-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider w-8 flex-shrink-0">
                #
              </span>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex-1">
                Slugline
              </span>
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  PGS
                </span>
                <ExpandIcon className="text-gray-400 w-3 h-3" />
              </div>
            </div>
          </div>

          {/* Scene list */}
          <div
            className="flex-1 overflow-y-auto"
            style={{ scrollbarWidth: "thin" }}
          >
            {scenesLoading && (
              <div className="flex items-center justify-center h-16 text-xs text-gray-400">
                Loading scenes...
              </div>
            )}
            {!scenesLoading &&
              filteredScenes.map((scene) => {
                const comboTag = getComboTag(scene.scene_label);
                const comboColor = comboTag
                  ? COMBO_TAG_COLORS[comboTag] ?? "bg-gray-100 text-gray-500"
                  : "";
                return (
                  <div
                    key={scene.id}
                    draggable={!scene.is_present}
                    onDragStart={() => handleDragStart(scene)}
                    className={`border-b border-gray-100 px-5 py-3 group ${
                      scene.is_present
                        ? "opacity-40 cursor-default"
                        : "hover:bg-gray-50 cursor-grab active:cursor-grabbing"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Scene number column - large bold (image 8) */}
                      <span className="text-xl font-bold text-gray-900 w-8 flex-shrink-0 leading-tight pt-0.5">
                        {scene.scene_number}
                      </span>

                      {/* Vertical divider line */}
                      <div className="w-px bg-gray-200 self-stretch my-0.5" />

                      {/* Content column */}
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-bold text-gray-900 leading-snug truncate">
                          {scene.description || "Action sequence awaiting schedt"}
                        </p>
                        <p className="text-[13px] text-gray-500 mt-0.5 truncate">
                          {scene.scene_label}
                        </p>
                        <div className="flex items-center gap-1 mt-1.5">
                          {comboTag && (
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase px-2 py-0.5 rounded-[4px] ${comboColor}`}
                            >
                              <SquareOutlineTagIcon className="h-[18px] w-[16px] min-w-[16px] flex-shrink-0" />
                              {comboTag}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Page count column - right aligned */}
                      <div className="flex-shrink-0 self-center">
                        {scene.pages && (
                          <span className="text-sm text-gray-400 font-medium">
                            {scene.pages}
                          </span>
                        )}
                      </div>

                      {/* Drag handle */}
                      {!scene.is_present && (
                        <GripVertical className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover:opacity-100 transition flex-shrink-0 self-center" />
                      )}
                    </div>
                  </div>
                );
              })}
            {!scenesLoading && filteredScenes.length === 0 && (
              <div className="flex items-center justify-center min-h-[280px] w-full text-xs text-gray-400 text-center px-4">
                {breakdownScenes.length === 0
                  ? "No scenes loaded. Select a screenplay to import scenes."
                  : "No scenes found"}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-2 border-t border-gray-100 text-center">
            <span className="text-[11px] text-gray-400">
              {breakdownScenes.length} total scenes
            </span>
          </div>
        </div>

        {/* ── RIGHT: Shooting Schedule ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Right sub-header */}
          <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                Shooting Schedule
              </span>
            </div>
            <div className="flex items-center gap-5">
              {/* Legend squares with colored borders (image 6) */}
              <div className="flex items-center gap-3">
                {[
                  { label: "INT/DAY", border: "border-gray-400", bg: "bg-white" },
                  { label: "INT/NIGHT", border: "border-emerald-500", bg: "bg-white" },
                  { label: "EXT/DAY", border: "border-amber-400", bg: "bg-white" },
                  { label: "EXT/NIGHT", border: "border-blue-500", bg: "bg-white" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <div
                      className={`w-3.5 h-3.5 rounded-sm border-2 ${item.border} ${item.bg}`}
                    />
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              {/* Grid icon */}
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </div>
          </div>

          {/* Day columns */}
          <div className="flex-1 overflow-x-auto overflow-y-auto">
            <div
              className="flex h-full gap-4 p-4"
              style={{
                minWidth: shootingDays.length * 316 + 120,
              }}
            >
              {shootingDays.map((day, idx) => (
                <ShootingDayColumn
                  key={day.id}
                  day={day}
                  totalDays={shootingDays.length}
                  isDraggingOver={draggingOverDay === day.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingOverDay(day.id);
                  }}
                  onDragLeave={() => setDraggingOverDay(null)}
                  onDrop={() => handleDrop(day.id)}
                  onRemoveScene={(placementId, sceneId) =>
                    removeScene(placementId, sceneId, day.id)
                  }
                  onSceneDragStart={handleDragStart}
                  onCallTime={(e) => {
                    if (callTimeForDay === day.id) {
                      setCallTimeForDay(null);
                      setCallTimeAnchor(null);
                      return;
                    }
                    const rect = (
                      e.currentTarget as HTMLElement
                    ).getBoundingClientRect();
                    setCallTimeAnchor({
                      top: rect.bottom + 6,
                      left: rect.left,
                    });
                    setCallTimeForDay(day.id);
                  }}
                  onViewCallSheet={() => setCallSheetDayIdx(idx)}
                  isPublished={day.status === "completed"}
                />
              ))}

              {/* Add Day button */}
              <div className="w-[120px] flex-shrink-0 flex items-start justify-center pt-3 px-3">
                <button
                  onClick={handleAddDay}
                  disabled={addingDay || loading}
                  className="flex flex-col items-center gap-2 text-gray-400 hover:text-blue-500 transition cursor-pointer group disabled:opacity-50"
                >
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 group-hover:border-blue-400 flex items-center justify-center transition">
                    {addingDay ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs font-medium">
                    {addingDay ? "Adding…" : "Add Day"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Call Time Popup ── */}
      {callTimeForDay &&
        (() => {
          const popupDay = shootingDays.find((d) => d.id === callTimeForDay);
          return popupDay && callTimeAnchor ? (
            <div
              className="fixed inset-0 z-40"
              onClick={() => {
                setCallTimeForDay(null);
                setCallTimeAnchor(null);
              }}
            >
              <div
                className="absolute"
                style={{
                  top: callTimeAnchor.top,
                  left: Math.min(
                    callTimeAnchor.left,
                    window.innerWidth - 528
                  ),
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <CallTimePopup
                  day={popupDay as any}
                  onToggleBlock={() => {}}
                  onClose={() => {
                    setCallTimeForDay(null);
                    setCallTimeAnchor(null);
                  }}
                />
              </div>
            </div>
          ) : null;
        })()}

      {/* ── Dialogs ── */}
      {showSync && (
        <SyncScriptDialog
          open
          onClose={() => setShowSync(false)}
          onSync={() => {}}
        />
      )}

      {callSheetDayObj && (
        <CallSheetOverlay
          day={callSheetDayObj as any}
          dayIndex={callSheetDayIdx! + 1}
          totalDays={shootingDays.length}
          onClose={() => setCallSheetDayIdx(null)}
          onPublish={() => {}}
          onPrev={() =>
            setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))
          }
          onNext={() =>
            setCallSheetDayIdx((i) =>
              Math.min(shootingDays.length - 1, (i ?? 0) + 1)
            )
          }
        />
      )}

      {showCreateBoard && (
        <ImportBreakdownDialog
          open={showCreateBoard}
          mode="blank"
          movieId={movieId}
          onClose={() => setShowCreateBoard(false)}
          onCreated={() => setShowCreateBoard(false)}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SINGLE SHOOTING DAY COLUMN
   ═══════════════════════════════════════════ */
interface ColProps {
  day: StripboardDay;
  totalDays: number;
  isDraggingOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onRemoveScene: (placementId: string, sceneId: string) => void;
  onSceneDragStart: (scene: BreakdownScene, sourceDayId?: string, sourcePlacementId?: string) => void;
  onCallTime: (e: React.MouseEvent) => void;
  onViewCallSheet: () => void;
  isPublished: boolean;
}

function ShootingDayColumn({
  day,
  totalDays,
  isDraggingOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onRemoveScene,
  onSceneDragStart,
  onCallTime,
  onViewCallSheet,
  isPublished,
}: ColProps) {
  const dateLabel = day.date
    ? format(parseISO(day.date), "EEE, MMM d")
    : `Day ${day.day}`;

  return (
    <div
      className={`w-[300px] flex-shrink-0 rounded-xl border flex flex-col transition shadow-sm ${
        isDraggingOver
          ? "bg-blue-50 border-blue-200"
          : "bg-white border-gray-200"
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Day header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-start justify-between">
          {/* Left: Badge + Date */}
          <div className="flex items-start gap-3">
            {/* Stacked DAY badge */}
            <div className="w-10 h-10 rounded-lg bg-gray-900 flex flex-col items-center justify-center text-white leading-none flex-shrink-0">
              <span className="text-[7px] font-bold uppercase tracking-wider">
                Day
              </span>
              <span className="text-sm font-bold -mt-0.5">{day.day}</span>
            </div>
            <div className="pt-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-gray-900">
                  {dateLabel}
                </span>
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
              </div>
              <button
                onClick={onCallTime}
                className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 hover:text-gray-600 uppercase tracking-wide transition cursor-pointer mt-1"
              >
                <Clock className="w-3 h-3" />
                Set Call Time
              </button>
            </div>
          </div>

          {/* Right: Tot. Shoot Days */}
          <div className="text-[10px] text-gray-400 font-medium uppercase text-right leading-tight pt-0.5">
            <div>Tot. Shoot</div>
            <div>Days {totalDays}</div>
          </div>
        </div>

        {/* View link row */}
        <div className="flex items-center justify-end mt-1">
          <button
            onClick={onViewCallSheet}
            className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide transition cursor-pointer ${
              isPublished
                ? "text-green-600"
                : "text-blue-500 hover:text-blue-600"
            }`}
          >
            {isPublished ? "✓ Published" : "View"}
            <FileText className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        className="flex-1 overflow-y-auto p-3 flex flex-col"
        style={{ scrollbarWidth: "thin" }}
      >
        {day.scenes.length > 0 && (
          <div className="space-y-2">
            {day.scenes.map((placement) => {
              const sc = placement.breakdown;
              if (!sc) return null;
              const tags = getComboTag(sc.scene_label);
              return (
                <div
                  key={placement.id}
                  draggable
                  onDragStart={() => onSceneDragStart(sc, day.id, placement.id)}
                  className="relative bg-white border border-[#D1D5DB] rounded-lg p-2.5 group transition hover:border-[#9CA3AF]"
                  style={{
                    boxShadow: "0 1px 1px rgba(15,23,42,0.06)",
                    borderLeftWidth: "4px",
                    borderLeftColor: tags ? (COMBO_ACCENT_COLORS[tags] ?? "#D1D5DB") : "#D1D5DB",
                  }}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <GripVertical className="w-3.5 h-3.5 text-gray-300 transition flex-shrink-0 cursor-grab active:cursor-grabbing" />
                        <span className="text-[11px] font-bold text-[#1F2937]">
                          {sc.scene_number}
                        </span>
                        <span className="text-[12px] font-bold text-[#111827] truncate uppercase">
                          {sc.scene_label}
                        </span>
                        {sc.pages && (
                          <span className="ml-auto text-[10px] font-semibold text-[#374151]">
                            {sc.pages}
                          </span>
                        )}
                      </div>
                      {sc.description && (
                        <p className="text-[11px] text-[#4B5563] truncate">
                          {sc.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        {tags && (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded ${COMBO_TAG_COLORS[tags] ?? "bg-gray-100 text-gray-500"}`}
                          >
                            <SquareOutlineTagIcon className="h-[18px] w-[16px] min-w-[16px] flex-shrink-0" />
                            {tags}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveScene(placement.id, sc.id)}
                      className="opacity-0 group-hover:opacity-100 cursor-pointer text-gray-300 hover:text-red-500 transition flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isDraggingOver && day.scenes.length === 0 && (
          <div className="flex-1 m-2 border-2 border-dashed border-blue-300 rounded-xl flex items-center justify-center min-h-[200px]">
            <span className="text-xs text-blue-400 font-medium">
              Drop scene here
            </span>
          </div>
        )}

        {day.scenes.length === 0 && !isDraggingOver && (
          <div className="flex-1 m-2 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center min-h-[200px]">
            <p className="text-sm font-medium text-gray-400">
              Day {day.day} - Empty
            </p>
            <p className="text-xs text-gray-300 mt-1">
              Drag scenes from Pending
            </p>
          </div>
        )}
      </div>
    </div>
  );
}