"use client";

import { useState, useRef, useEffect } from "react";
import { format, addDays, parseISO } from "date-fns";
import {
  RefreshCw,
  Plus,
  GripVertical,
  X,
  Clock,
  Calendar,
  FileText,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  CircleCheck,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import type {
  BreakdownScene,
  StripboardDay,
  StripboardMaster,
} from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import CallTimePopup from "./CallTimePopup";
import SyncScriptDialog from "./SyncScriptDialog";
import CallSheetOverlay from "./CallSheetOverlay";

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

// Parses screenplay sluglines like "INT - DESERT HWY - DAY" or "EXT. COFFEE SHOP - NIGHT"
// Returns { locationLine: "DESERT HWY - INT", setting: "INT • DAY" }
function parseSceneLabel(label: string): { locationLine: string; setting: string | null } {
  const match = label.match(
    /^(INT|EXT)[./\s-]+(.+?)(?:\s*[-–]\s*(DAY|NIGHT|DUSK|DAWN|CONTINUOUS|LATER|MORNING|EVENING))?$/i
  );
  if (match) {
    const intExt = match[1].toUpperCase();
    const location = match[2].trim();
    const dayNight = match[3]?.toUpperCase() ?? null;
    return {
      locationLine: `${location} - ${intExt}`,
      setting: dayNight ? `${intExt} • ${dayNight}` : null,
    };
  }
  return { locationLine: label, setting: null };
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


function LocationTagIcon({ className, leftAccentClassName = "border-l-gray-400" }: { className?: string; leftAccentClassName?: string }) {
  return (
    <div className={`w-2.5 h-2.5 bg-white border border-gray-200 border-l-[3px] ${leftAccentClassName} ${className ?? ""}`} aria-hidden="true" />
  );
}

export default function StripBoardDashboard() {
  const { selectedMovie } = useAuditionStore();
  const movieId = useSelectedMovieId();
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
    updateShootingDay,
    addDay,
    publishDay,
    addCustomCallSheetToDay,
    deleteStripboard,
  } = useStripBoardStore();

  const activeBoard: StripboardMaster | undefined = stripboardMasters.find(
    (m) => m.id === activeStripboardId
  );
  const shootingDays: StripboardDay[] = [...(activeBoard?.stripboard ?? [])].sort((a, b) => a.day - b.day);
  const displayDays: StripboardDay[] =
    shootingDays.length > 0
      ? shootingDays
      : [
          {
            id: "placeholder-day-1",
            day: 1,
            day_progress: "",
            date: "",
            status: "pending",
            call_sheets: [],
            scenes: [],
          },
        ];

  const [tab, setTab] = useState<TabFilter>("ALL");
  const [showBreakdownPanel, setShowBreakdownPanel] = useState(true);
  const [breakdownExpanded, setBreakdownExpanded] = useState(false);
  const [breakdownPreviewExpanded, setBreakdownPreviewExpanded] = useState(false);
  const [leftFilter, setLeftFilter] = useState("");
  const [showSync, setShowSync] = useState(false);
  const [addingDay, setAddingDay] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [callTimeForDay, setCallTimeForDay] = useState<string | null>(null);
  const [callTimeAnchor, setCallTimeAnchor] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [callSheetDayIdx, setCallSheetDayIdx] = useState<number | null>(null);
  const [callSheetMode, setCallSheetMode] = useState<"publish" | "preview">("preview");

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

    // First-time placeholder: create Day 1 on drop, then place scene into it.
    if (dayId === "placeholder-day-1") {
      if (!activeBoard || !movieId) return;
      try {
        const defaultCallSheet = callSheets[0]?.id;
        const baseDate = new Date();
        const nextDate = format(baseDate, "yyyy-MM-dd");

        await addDay(activeBoard.id, [
          {
            day: 1,
            date: nextDate,
            call_sheets: defaultCallSheet ? [{ call_sheet: defaultCallSheet }] : [],
          },
        ]);

        // Resolve newly created first day and place scene.
        const latestBoard = useStripBoardStore
          .getState()
          .stripboardMasters.find((m) => m.id === activeBoard.id);
        const createdDay = latestBoard?.stripboard?.[0];
        if (!createdDay) return;

        await dragScene(scene.id, createdDay.id, createdDay.scenes.length + 1, scene);
      } catch (e: any) {
        toast.error(e?.message || "Failed to create first shooting day.");
      }
      return;
    }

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
      // Pass the scene object directly so the optimistic add works even when
      // breakdownScenes isn't populated (cross-day drags don't need the lookup)
      await dragScene(scene.id, dayId, order, scene);
    } catch {
      toast.error("Failed to move scene to this day.");
    }
  }

  async function handleDeleteStripboard() {
    if (!activeStripboardId) return;
    setDeleting(true);
    const ok = await deleteStripboard(activeStripboardId);
    setDeleting(false);
    setShowDeleteConfirm(false);
    if (ok) {
      toast.success("Stripboard deleted");
    } else {
      toast.error("Failed to delete stripboard");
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

  async function handleDayDateChange(dayId: string, dateValue: string) {
    if (!dateValue || dayId === "placeholder-day-1") return;
    const ok = await updateShootingDay(dayId, { shoot_date: dateValue });
    if (!ok) {
      toast.error("Failed to update shooting day date.");
    }
  }

  const callSheetDayObj =
    callSheetDayIdx !== null ? shootingDays[callSheetDayIdx] : null;
  const previewPanelOpen = Boolean(
    callSheetDayObj && callSheetMode === "preview"
  );

  function setScriptBreakdownExpanded(expanded: boolean) {
    setBreakdownExpanded(expanded);
    setBreakdownPreviewExpanded(expanded);
  }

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
    <div className="flex flex-col bg-[#F3F4F6] h-full relative">
      {/* ═══════════════════════════════════════════
          TOP HEADER BAR
         ═══════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between flex-shrink-0">
        {/* Left: Project + Status */}
        <div className="flex items-center gap-5">
          {/* Film strip icon */}
          <FilmStripIcon className="flex-shrink-0" />

          {/* Project title */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              PROJECT: {projectName}
            </span>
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
          {/* <button
            onClick={() => setShowDeleteConfirm(true)}
            disabled={!activeStripboardId}
            className="flex items-center gap-1.5 border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-40 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button> */}
          <button
            onClick={() => {
              if (shootingDays.length === 0) return;
              setCallSheetMode("publish");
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
      <div
        className={`flex flex-1 overflow-hidden divide-x divide-gray-200 h-full rounded-2xl transition-all duration-300 ${
          previewPanelOpen ? "pr-[960px]" : "pr-0"
        }`}
      >
        {/* ── LEFT: Script Breakdown ── */}
        {showBreakdownPanel && (
        <div
          className={`min-w-0 bg-white flex flex-col z-10 shadow-lg shadow-black/5 transition-[flex-basis,width] duration-300 ease-in-out border-r border-gray-200 rounded-l-2xl overflow-hidden ${
            breakdownExpanded ? "basis-[70%]" : "basis-[300px]"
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
                  {breakdownScenes.length}
                </span>
                {breakdownExpanded ? (
                  <button
                    onClick={() => setScriptBreakdownExpanded(false)}
                    className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer text-indigo-600 bg-white shadow-sm"
                    title="Restore View"
                    type="button"
                  >
                    <Minimize2 className="w-[14px] h-[14px]" />
                  </button>
                ) : (
                  <button
                    onClick={() => setScriptBreakdownExpanded(true)}
                    className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer"
                    title="Maximize Breakdown"
                    type="button"
                  >
                    <Maximize2 className="w-[14px] h-[14px]" />
                  </button>
                )}
              </div>
            </div>

            {/* Tabs - segmented control style (image 8) */}
            <div className="flex bg-gray-200 rounded-lg p-0.5">
              {TAB_FILTERS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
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
                value={leftFilter}
                onChange={(e) => setLeftFilter(e.target.value)}
                placeholder="Search scenes..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>

            {/* Column headers: compact and expanded breakdown table */}
            {breakdownPreviewExpanded ? (
              <div className="flex items-center px-3 py-2 bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase grid grid-cols-[60px_2fr_1fr_1fr_96px] gap-4">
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
                    onClick={() => setScriptBreakdownExpanded(true)}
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
          <div
            className="flex-1 overflow-y-auto bg-white"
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
                const setting = [
                  (scene as any).int_ext,
                  (scene as any).day_night,
                ]
                  .filter(Boolean)
                  .join(" - ") || (comboTag ? comboTag.replace(" / ", " - ") : "—");
                const { locationLine: displayLocation } = parseSceneLabel(scene.scene_label);
                const displayDescription = scene.is_present
                  ? `Completed sequence #${scene.scene_number}`
                  : `Action sequence awaiting schedule #${scene.scene_number}`;
                const expandedSetting = setting.replace(" / ", " - ");
                const castIds = (scene.characters ?? [])
                  .map((character, index) => {
                    const match = String(character).match(/\d+/);
                    return match?.[0] ?? String(index + 1);
                  })
                  .join(", ");
                return breakdownPreviewExpanded ? (
                  <div
                    key={scene.id}
                    draggable={!scene.is_present}
                    onDragStart={() => handleDragStart(scene)}
                    className={`grid grid-cols-[60px_2fr_1fr_1fr_96px] gap-4 items-center p-3 border-b border-gray-100 cursor-pointer group transition-colors ${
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
                        {displayDescription}
                      </div>
                      {scene.is_present && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 uppercase bg-emerald-100 px-1.5 py-0.5 rounded-full border border-emerald-200 shrink-0 w-fit mt-1">
                          <CircleCheck className="w-2 h-2" />
                          Shot Day 1/45
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold uppercase text-gray-500 text-center">
                      <span className={`px-2 py-1 rounded border ${comboTag ? comboColor : "bg-white border-gray-300 text-gray-600"}`}>
                        {expandedSetting}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-gray-700 truncate">{displayLocation}</div>
                    <div className="font-mono font-bold text-sm text-gray-500 text-right pr-6">
                      {castIds || "—"}
                    </div>
                  </div>
                ) : (
                  <div
                    key={scene.id}
                    draggable={!scene.is_present}
                    onDragStart={() => handleDragStart(scene)}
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
                            {displayDescription}
                          </span>
                          {scene.is_present && (
                            <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 uppercase bg-emerald-100 px-1.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                              <CircleCheck className="w-2 h-2" />
                              Shot Day 1/45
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
            {!scenesLoading && filteredScenes.length === 0 && (
              <div className="flex items-center justify-center min-h-[280px] w-full text-xs text-gray-400 text-center px-4">
                {breakdownScenes.length === 0
                  ? "No scenes loaded. Select a screenplay to import scenes."
                  : "No scenes found"}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-2 border-t border-gray-100 bg-gray-50 text-center">
            <span className="text-[11px] text-gray-400">
              {breakdownScenes.length} total scenes
            </span>
          </div>
        </div>
        )}

        {/* ── RIGHT: Shooting Schedule ── */}
        <div className="flex-1 min-w-0 flex flex-col bg-[#d1d5db] overflow-hidden relative transition-all duration-300 rounded-r-2xl">
          {/* Right sub-header */}
          <div className="h-10 border-b border-gray-300 bg-gray-100 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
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
                  { label: "INT/DAY", accent: "border-l-gray-400" },
                  { label: "INT/NIGHT", accent: "border-l-emerald-500" },
                  { label: "EXT/DAY", accent: "border-l-amber-400" },
                  { label: "EXT/NIGHT", accent: "border-l-blue-500" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <LocationTagIcon leftAccentClassName={item.accent} />
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setShowBreakdownPanel((v) => !v)}
                className="p-1.5 rounded hover:bg-white hover:shadow-sm text-gray-500 hover:text-indigo-600 transition-all text-indigo-600 bg-white shadow-sm"
                title={showBreakdownPanel ? "Hide Script Breakdown" : "Show Script Breakdown"}
                type="button"
              >
                <PanelLeftOpen className="w-[14px] h-[14px]" />
              </button>
            </div>
          </div>

          {/* Day columns */}
          <div
            className="relative flex-1 overflow-x-auto overflow-y-hidden p-6 font-['Inter']"
            style={{
              backgroundColor: "#d7dce3",
              backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.55) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#cbd5df]/45 via-[#d7dce3]/25 to-transparent" />
            <div
              className="relative z-[1] flex gap-4 h-full pb-4 min-w-max"
              style={{
                minWidth: displayDays.length * 316 + 120,
              }}
            >
              {displayDays.map((day, idx) => (
                <ShootingDayColumn
                  key={day.id}
                  day={day}
                  totalDays={Math.max(1, shootingDays.length)}
                  isDraggingOver={draggingOverDay === day.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingOverDay(day.id);
                  }}
                  onDragLeave={() => setDraggingOverDay(null)}
                  onDrop={() => handleDrop(day.id)}
                  onRemoveScene={(placementId, sceneId) =>
                    day.id === "placeholder-day-1"
                      ? undefined
                      : removeScene(placementId, sceneId, day.id)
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
                  onViewCallSheet={() => {
                    setCallSheetMode("preview");
                    setCallSheetDayIdx(idx);
                  }}
                  isPreviewSelected={
                    callSheetMode === "preview" && callSheetDayIdx === idx
                  }
                />
              ))}

              {/* Add Day button */}
              <div className="w-[100px] flex-shrink-0 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity">
                <button
                  onClick={handleAddDay}
                  disabled={addingDay || loading}
                  className="w-16 h-16 rounded-full border-2 border-dashed border-gray-400 text-gray-500 hover:border-gray-600 hover:text-gray-700 hover:bg-white/50 transition-all flex items-center justify-center shadow-sm disabled:opacity-50"
                >
                  {addingDay ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Plus className="w-6 h-6" />
                  )}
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
                  onSelectDate={(dateValue) => handleDayDateChange(popupDay.id, dateValue)}
                  onAddCustomCallSheet={(sheet) => {
                    addCustomCallSheetToDay(popupDay.id, sheet);
                    toast.success("Custom call sheet added");
                  }}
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

      {callSheetDayObj && callSheetMode === "publish" && (
        <CallSheetOverlay
          day={callSheetDayObj as any}
          dayIndex={callSheetDayIdx! + 1}
          totalDays={shootingDays.length}
          onClose={() => setCallSheetDayIdx(null)}
          onPublish={async () => {
            if (callSheetDayObj) {
              await publishDay(callSheetDayObj.id);
              setCallSheetDayIdx(null);
            }
          }}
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

      {callSheetDayObj && callSheetMode === "preview" && (
        <CallSheetOverlay
          day={callSheetDayObj as any}
          dayIndex={callSheetDayIdx! + 1}
          totalDays={shootingDays.length}
          onClose={() => setCallSheetDayIdx(null)}
          onPublish={() => setCallSheetDayIdx(null)}
          onPrev={() =>
            setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))
          }
          onNext={() =>
            setCallSheetDayIdx((i) =>
              Math.min(shootingDays.length - 1, (i ?? 0) + 1)
            )
          }
          showSuccessOnPublished={false}
        />
      )}

      {/* ── Delete Stripboard Confirmation ── */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowDeleteConfirm(false)}>
          <div
            className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">Delete Stripboard</p>
                <p className="text-xs text-gray-500 mt-0.5">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              Are you sure you want to delete this stripboard and all its shooting days?
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteStripboard}
                disabled={deleting}
                className="px-4 py-2 text-sm font-bold text-white bg-red-500 hover:bg-red-600 disabled:opacity-60 rounded-lg transition cursor-pointer flex items-center gap-1.5"
              >
                {deleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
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
  isPreviewSelected: boolean;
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
  isPreviewSelected,
}: ColProps) {
  const dateLabel = day.date
    ? format(parseISO(day.date), "EEE, MMM d")
    : `Day ${day.day}`;

  return (
    <div
      className={`w-[300px] flex-shrink-0 flex flex-col h-full rounded-lg backdrop-blur-sm border shadow-sm transition ${
        isDraggingOver
          ? "bg-blue-50/80 border-blue-200"
          : "bg-gray-100/50 border-gray-300/50"
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div
        className={`mb-8 border rounded-xl overflow-hidden transition-all flex flex-col h-full bg-white shadow-sm ${
          isPreviewSelected
            ? "ring-2 ring-indigo-500 border-gray-200"
            : "border-gray-200 hover:border-gray-300"
        }`}
      >
      {/* Day header */}
      <div className="bg-white p-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center justify-between">
          {/* Left: Badge + Date */}
          <div className="flex items-center gap-3">
            <div className="relative bg-gray-900 text-white w-10 h-10 rounded-lg flex flex-col items-center justify-center font-bold shadow-sm flex-shrink-0">
              <span className="text-[8px] uppercase font-medium text-gray-400 leading-none mb-0.5">
                Day
              </span>
              <span className="leading-none text-[20px]">{day.day}</span>
            </div>
            <div className="group/date flex flex-col gap-1 cursor-pointer select-none" onClick={onCallTime}>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-gray-900 text-base leading-tight">
                  {dateLabel}
                </span>
                <Calendar className="w-[13px] h-[13px] text-gray-300 group-hover/date:text-indigo-500 transition-colors" />
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-[9px] h-[9px] shrink-0 text-[#4880FF]" />
                <span className="text-[10px] font-semibold uppercase tracking-wide leading-none text-[#4880FF]">Regular</span>
                <span className="text-[9px] font-medium leading-none bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">7am – 6pm</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex flex-col items-end gap-0.5 bg-gray-50 border border-gray-200 rounded-md px-2 py-1">
              <span className="text-[8px] uppercase tracking-wider text-gray-400 font-medium leading-none">Tot. Shoot</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] uppercase tracking-wider text-gray-600 font-semibold leading-none">Days</span>
                <span className="text-[13px] font-bold text-gray-900 leading-none">{totalDays}</span>
              </div>
            </div>
            <button
              onClick={onViewCallSheet}
              className="text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 group/btn cursor-pointer text-[#4880FF] hover:text-[#2f66e8]"
              title="View Call Sheet Details"
              type="button"
            >
              <span>VIEW</span>
              <FileText className="w-3.5 h-3.5 text-[#4880FF] group-hover/btn:text-[#2f66e8]" />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div
        className="flex-1 overflow-y-auto p-3 flex flex-col bg-gray-50/40"
        style={{ scrollbarWidth: "thin" }}
      >
        {day.scenes.length > 0 && (
          <div>
            {day.scenes.map((placement) => {
              const sc = placement.breakdown;
              if (!sc) return null;
              const tags = getComboTag(sc.scene_label);
              const accentColor = tags ? (COMBO_ACCENT_COLORS[tags] ?? "#9CA3AF") : "#9CA3AF";
              const { locationLine, setting } = parseSceneLabel(sc.scene_label);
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
                      <span className="font-bold text-lg leading-none font-mono">
                        {sc.scene_number}
                      </span>
                      <div className="flex flex-col min-w-0 ml-1">
                        <div className="font-bold text-xs uppercase tracking-tight truncate leading-tight">
                          {locationLine}
                        </div>
                        {setting && (
                          <div className="text-[10px] opacity-80 font-medium leading-none mt-0.5">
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
                    {sc.description || `Action sequence awaiting schedule #${sc.scene_number}`}
                  </div>
                  <div className="flex items-center justify-between border-t border-black/10 pt-1.5 mt-auto">
                    <div className="flex -space-x-1.5">
                      {(sc.characters ?? []).slice(0, 4).map((char, i) => (
                        <div
                          key={i}
                          className="w-5 h-5 rounded-full bg-white border border-gray-300 flex items-center justify-center text-[9px] font-bold text-gray-700 shadow-sm z-0 relative"
                          title={String(char)}
                        >
                          {i + 1}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-1" />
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
    </div>
  );
}
