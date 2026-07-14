"use client";

import { useState, useRef } from "react";
import { format, addDays, parseISO } from "date-fns";
import {
  RefreshCw,
  Plus,
  Calendar,
  FileText,
  PanelLeftOpen,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import type { BreakdownScene, StripboardDay } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useEffect } from "react";
import CallTimePopup from "./CallTimePopup";
import SyncScriptDialog from "./SyncScriptDialog";
import CallSheetOverlay from "./CallSheetOverlay";
import { ShootingDayColumn } from "./ShootingDayColumn";
import { SceneBreakdownPanel } from "./SceneBreakdownPanel";
import {
  FilmStripIcon,
  LocationTagIcon,
  TAB_FILTERS,
  TabFilter,
} from "./stripboard.utils";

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
    fetchStripboardDetail,
    deleteStripboard,
    deleteDay,
  } = useStripBoardStore();

  const activeBoard = stripboardMasters.find((m) => m.id === activeStripboardId);
  const shootingDays: StripboardDay[] = [...(activeBoard?.stripboard ?? [])].sort(
    (a, b) => a.day - b.day
  );
  // Backend's total_days is the movie's real total shoot day count (as of that
  // day), not this board's own day array length — prefer it when present.
  const totalShootDays = Math.max(
    shootingDays.length,
    ...shootingDays.map((d) => d.total_days ?? 0)
  );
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
  const [callTimeAnchor, setCallTimeAnchor] = useState<{ top: number; left: number } | null>(null);
  const [callSheetDayIdx, setCallSheetDayIdx] = useState<number | null>(null);
  const [callSheetMode, setCallSheetMode] = useState<"publish" | "preview">("preview");

  const draggingScene = useRef<{
    scene: BreakdownScene;
    sourceDayId?: string;
    sourcePlacementId?: string;
  } | null>(null);
  const [draggingOverDay, setDraggingOverDay] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) return;
    fetchStripboards(movieId).then(() => {
      fetchCallSheets();
      fetchScreenplays(movieId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  const activeScreenplayId = screenplays[0]?.id;
  useEffect(() => {
    if (!activeScreenplayId) return;
    fetchBreakdownScenes(activeScreenplayId, activeBoard?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBoard?.id, activeScreenplayId]);

  const filteredScenes = breakdownScenes.filter((s) => {
    if (tab === "PENDING" && s.is_present) return false;
    if (tab === "SHOT" && !s.is_present) return false;
    if (leftFilter.trim() && !s.scene_label.toLowerCase().includes(leftFilter.toLowerCase()))
      return false;
    return true;
  });

  const placedCount = breakdownScenes.filter((s) => s.is_present).length;
  const availableCount = breakdownScenes.filter((s) => !s.is_present).length;

  function handleDragStart(
    scene: BreakdownScene,
    sourceDayId?: string,
    sourcePlacementId?: string
  ) {
    draggingScene.current = { scene, sourceDayId, sourcePlacementId };
  }

  async function handleDrop(dayId: string) {
    if (!draggingScene.current) return;
    const { scene, sourceDayId, sourcePlacementId } = draggingScene.current;
    draggingScene.current = null;
    setDraggingOverDay(null);

    if (dayId === "placeholder-day-1") {
      if (!activeBoard || !movieId) return;
      try {
        const defaultCallSheet = callSheets[0]?.id;
        const nextDate = format(new Date(), "yyyy-MM-dd");
        await addDay(activeBoard.id, [
          {
            day: 1,
            date: nextDate,
            call_sheets: defaultCallSheet ? [{ call_sheet: defaultCallSheet }] : [],
          },
        ]);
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
                            scenes: d.scenes.filter(
                              (sc) => sc.id !== sourcePlacementIdResolved
                            ),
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
    if (ok) toast.success("Stripboard deleted");
    else toast.error("Failed to delete stripboard");
  }

  async function handleAddDay() {
    if (!activeBoard || addingDay) return;
    const newDayNumber =
      activeBoard.stripboard.length > 0
        ? Math.max(...activeBoard.stripboard.map((d) => d.day)) + 1
        : 1;
    const lastByDayNum = activeBoard.stripboard.reduce<typeof activeBoard.stripboard[0] | undefined>(
      (best, d) => (!best || d.day > best.day ? d : best),
      undefined
    );
    const baseDate = lastByDayNum?.date ? parseISO(lastByDayNum.date) : new Date();
    const nextDate = lastByDayNum?.date
      ? format(addDays(baseDate, 1), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd");
    const defaultCallSheet = callSheets[0]?.id;

    setAddingDay(true);
    try {
      await addDay(activeBoard.id, [
        {
          day: newDayNumber,
          date: nextDate,
          call_sheets: defaultCallSheet ? [{ call_sheet: defaultCallSheet }] : [],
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
    if (!ok) toast.error("Failed to update shooting day date.");
  }

  const callSheetDayObj = callSheetDayIdx !== null ? shootingDays[callSheetDayIdx] : null;
  const previewPanelOpen = Boolean(callSheetDayObj && callSheetMode === "preview");

  function setScriptBreakdownExpanded(expanded: boolean) {
    setBreakdownExpanded(expanded);
    setBreakdownPreviewExpanded(expanded);
  }

  if (loading)
    return (
      <div className="flex flex-1 items-center justify-center bg-[#F3F4F6] h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Setting up your stripboard…</p>
        </div>
      </div>
    );

  return (
    <div className="flex flex-col bg-[#F3F4F6] h-full relative">
      {/* Top header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-5">
          <FilmStripIcon className="flex-shrink-0" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              PROJECT: {projectName}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                Shot: <span className="font-semibold text-gray-800">{placedCount}</span>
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
                Pending: <span className="font-semibold text-gray-800">{availableCount}</span>
              </span>
            </div>
          </div>
        </div>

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

      {/* Main layout */}
      <div
        className={`flex flex-1 overflow-hidden divide-x divide-gray-200 h-full rounded-2xl transition-all duration-300 ${
          previewPanelOpen ? "pr-[960px]" : "pr-0"
        }`}
      >
        {/* Left: Script Breakdown */}
        {showBreakdownPanel ? (
          <SceneBreakdownPanel
            scenes={filteredScenes}
            allScenesCount={breakdownScenes.length}
            loading={scenesLoading}
            tab={tab}
            onTabChange={setTab}
            filter={leftFilter}
            onFilterChange={setLeftFilter}
            expanded={breakdownExpanded}
            previewExpanded={breakdownPreviewExpanded}
            onExpandedChange={setScriptBreakdownExpanded}
            onDragStart={(scene) => handleDragStart(scene)}
          />
        ) : (
          <div
            onClick={() => setShowBreakdownPanel(true)}
            className="w-11 shrink-0 flex flex-col items-center py-4 bg-gray-50 gap-4 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200 rounded-l-2xl"
          >
            <button
              onClick={(e) => { e.stopPropagation(); setShowBreakdownPanel(true); }}
              className="p-1.5 rounded-md hover:bg-white hover:shadow-sm text-gray-500 hover:text-indigo-600 transition-all"
              title="Expand Script Breakdown"
              type="button"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Shooting Schedule */}
        <div className="flex-1 min-w-0 flex flex-col bg-[#d1d5db] overflow-hidden relative transition-all duration-300 rounded-r-2xl">
          <div className="h-10 border-b border-gray-300 bg-gray-100 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                Shooting Schedule
              </span>
            </div>
            <div className="flex items-center gap-5">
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
              backgroundImage:
                "radial-gradient(rgba(15, 23, 42, 0.55) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#cbd5df]/45 via-[#d7dce3]/25 to-transparent" />
            <div
              className="relative z-[1] flex gap-4 h-full pb-4 min-w-max"
              style={{ minWidth: displayDays.length * 316 + 120 }}
            >
              {displayDays.map((day, idx) => (
                <ShootingDayColumn
                  key={day.id}
                  day={day}
                  breakdownScenes={breakdownScenes}
                  totalDays={Math.max(1, day.total_days ?? totalShootDays)}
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
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    setCallTimeAnchor({ top: rect.bottom + 6, left: rect.left });
                    setCallTimeForDay(day.id);
                  }}
                  onViewCallSheet={() => {
                    setCallSheetMode("preview");
                    setCallSheetDayIdx(idx);
                  }}
                  onDeleteDay={() => {
                    if (!activeBoard) return;
                    deleteDay(activeBoard.id, day.id).then((ok) => {
                      if (ok) toast.success(`Day ${day.day} deleted`);
                      else toast.error("Failed to delete day");
                    });
                  }}
                  isPreviewSelected={callSheetMode === "preview" && callSheetDayIdx === idx}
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

      {/* Call Time Popup */}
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
                  left: Math.min(callTimeAnchor.left, window.innerWidth - 513),
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <CallTimePopup
                  day={popupDay as any}
                  onSelectDate={(dateValue) => handleDayDateChange(popupDay.id, dateValue)}
                  onAddCustomCallSheet={async (sheet) => {
                    if (!activeStripboardId || !movieId) throw new Error("No active stripboard");
                    await apiClient.patch(DJANGO_STRIPBOARD.board(activeStripboardId), {
                      boards: [{
                        id: popupDay.id,
                        call_sheets: [{ name: sheet.name, from_time: sheet.from_time, to_time: sheet.to_time }],
                      }],
                    });
                    // Refetch so the day's call_sheets carry the real backend-assigned id —
                    // a locally-invented id would never match on a later remove/edit call.
                    await fetchStripboardDetail(activeStripboardId);
                    toast.success(`${sheet.name} added`);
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

      {/* Dialogs */}
      {showSync && (
        <SyncScriptDialog open onClose={() => setShowSync(false)} onSync={() => {}} />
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
          onPrev={() => setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))}
          onNext={() =>
            setCallSheetDayIdx((i) => Math.min(shootingDays.length - 1, (i ?? 0) + 1))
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
          onPrev={() => setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))}
          onNext={() =>
            setCallSheetDayIdx((i) => Math.min(shootingDays.length - 1, (i ?? 0) + 1))
          }
          showSuccessOnPublished={false}
        />
      )}

      {/* Delete Stripboard Confirmation */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setShowDeleteConfirm(false)}
        >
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
                {deleting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
