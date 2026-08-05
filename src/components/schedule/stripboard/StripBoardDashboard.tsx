"use client";

import { useState, useRef } from "react";
import { format, addDays, parseISO } from "date-fns";
import {
  RefreshCw,
  Plus,
  Calendar,
  FileText,
  PanelLeftOpen,
  Pencil,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE, DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useScheduleStore } from "@/store/useScheduleStore";
import type { BreakdownScene, StripboardDay } from "@/store/useStripBoardStore";
import type { PhaseKey, ScheduleEvent } from "../scheduleTypes";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useEffect } from "react";
import CallTimePopup from "./CallTimePopup";
import SyncScriptDialog from "./SyncScriptDialog";
import CallSheetOverlay from "./CallSheetOverlay";
import { ShootingDayColumn } from "./ShootingDayColumn";
import { SceneBreakdownPanel } from "./SceneBreakdownPanel";
import CreateEventDialog from "../CreateEventDialog";
import {
  FilmStripIcon,
  LocationTagIcon,
  TAB_FILTERS,
  TabFilter,
} from "./stripboard.utils";

type PendingSceneDrop = {
  scene: BreakdownScene;
  targetDayId: string;
  sourceDayId?: string;
  sourcePlacementId?: string;
};

export default function StripBoardDashboard() {
  const { selectedMovie } = useAuditionStore();
  const movieId = useSelectedMovieId();
  const projectName =
    (selectedMovie as any)?.movie?.title ||
    (selectedMovie as any)?.title ||
    "Untitled Project";

  const {
    timelines,
    activeTimelineId,
    fetchTimelines,
    createStripboardEvent,
  } = useScheduleStore();

  const activeTimeline = timelines.find(
    (timeline) => timeline.id === activeTimelineId,
  );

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
    createStripboard,
    publishStripboard,
    fetchStripboardDetail,
    deleteStripboard,
    deleteDay,
    resetMasterBreakdowns,
  } = useStripBoardStore();

  const activeBoard = stripboardMasters.find(
    (m) => m.id === activeStripboardId,
  );
  const activeEventDetails = activeBoard?.event_details ?? null;
  const activeEventId = activeEventDetails?.id ?? activeBoard?.event ?? "";

  const shootingDays: StripboardDay[] = [
    ...(activeBoard?.stripboard ?? []),
  ].sort((a, b) => a.day - b.day);
  // Backend's total_days is the movie's real total shoot day count (as of that
  // day), not this board's own day array length — prefer it when present.
  const totalShootDays = Math.max(
    shootingDays.length,
    ...shootingDays.map((d) => d.total_days ?? 0),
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
  const [breakdownPreviewExpanded, setBreakdownPreviewExpanded] =
    useState(false);
  const [leftFilter, setLeftFilter] = useState("");
  const [showSync, setShowSync] = useState(false);
  const [addingDay, setAddingDay] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refreshingBoard, setRefreshingBoard] = useState(false);
  const [callTimeForDay, setCallTimeForDay] = useState<string | null>(null);
  const [callTimeAnchor, setCallTimeAnchor] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [callSheetDayIdx, setCallSheetDayIdx] = useState<number | null>(null);
  const [callSheetMode, setCallSheetMode] = useState<"publish" | "preview">(
    "preview",
  );
  const [pendingSceneDrop, setPendingSceneDrop] =
    useState<PendingSceneDrop | null>(null);
  const [showDropEventDialog, setShowDropEventDialog] = useState(false);
  const [editingEventName, setEditingEventName] = useState(false);
  const [eventNameDraft, setEventNameDraft] = useState("");
  const [savingEventName, setSavingEventName] = useState(false);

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
    fetchTimelines(movieId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  useEffect(() => {
    if (!editingEventName) {
      setEventNameDraft(activeEventDetails?.name ?? "");
    }
  }, [activeEventDetails?.id, activeEventDetails?.name, editingEventName]);

  const activeScreenplayId = screenplays[0]?.id;

  async function refreshSceneData(boardId: string) {
    await fetchStripboardDetail(boardId);

    if (activeScreenplayId) {
      await fetchBreakdownScenes(
        activeScreenplayId,
        boardId,
      );
    }
  }

  useEffect(() => {
    if (!activeScreenplayId) return;
    fetchBreakdownScenes(activeScreenplayId, activeBoard?.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBoard?.id, activeScreenplayId]);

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
 // console.log(breakdownScenes);
  function handleDragStart(
    scene: BreakdownScene,
    sourceDayId?: string,
    sourcePlacementId?: string,
  ) {
    draggingScene.current = { scene, sourceDayId, sourcePlacementId };
  }

async function handleDrop(dayId: string) {
  if (!draggingScene.current) return;

  const {
    scene,
    sourceDayId,
    sourcePlacementId,
  } = draggingScene.current;

  draggingScene.current = null;
  setDraggingOverDay(null);

  const targetDay =
    dayId === "placeholder-day-1"
      ? null
      : shootingDays.find(
          (day) => day.id === dayId
        );

  if (
    targetDay?.scenes.some(
      (placement) =>
        placement.breakdown?.id === scene.id
    )
  ) {
    toast.error(
      "Scene already scheduled in this day."
    );
    return;
  }

  const pendingDrop: PendingSceneDrop = {
    scene,
    targetDayId: dayId,
    sourceDayId,
    sourcePlacementId,
  };

  const eventDate =
    targetDay?.date ||
    format(new Date(), "yyyy-MM-dd");

  // --------------------------------------------------
  // CASE 1:
  // Current Stripboard already tells us its event.
  // --------------------------------------------------

  if (activeEventId) {
    try {
      await completePendingSceneDrop(
        pendingDrop,
        activeEventId,
        eventDate
      );

      toast.success("Scene scheduled");
    } catch (error: any) {
      console.error(
        "Failed to schedule scene:",
        error?.response?.data ??
          error?.message ??
          error
      );

      toast.error(
        error?.message ??
          "Scene could not be scheduled."
      );
    }

    return;
  }

  if (!activeTimelineId) {
    toast.error("No active timeline found.");
    return;
  }

  // --------------------------------------------------
  // CASE 2:
  // No event came from Stripboard list.
  //
  // BEFORE asking user to create another event,
  // check whether Schedule already has an unpublished
  // event for this timeline.
  // --------------------------------------------------

  let existingUnpublishedEventId = "";

  try {
    const response: any =
      await apiClient.get(
        DJANGO_SCHEDULE.unpublishedEvents(
          activeTimelineId
        )
      );

    const data =
      response?.data?.data ??
      response?.data ??
      response;

    if (data?.id) {
      existingUnpublishedEventId =
        String(data.id);
    }
  } catch (error) {
    console.error(
      "Failed to verify unpublished event:",
      error
    );

    // IMPORTANT:
    // Do not open Create Event when verification fails.
    // Otherwise we could accidentally create a duplicate.
    toast.error(
      "Could not verify existing event. Please try again."
    );

    return;
  }

  // --------------------------------------------------
  // Existing Schedule event found.
  //
  // Reuse it.
  // If no Stripboard exists yet,
  // completePendingSceneDrop() will create it.
  // --------------------------------------------------

  if (existingUnpublishedEventId) {
    try {
      await completePendingSceneDrop(
        pendingDrop,
        existingUnpublishedEventId,
        eventDate
      );

      // Now refetch so event_details/name from
      // Stripboard API becomes the dashboard truth.
      if (movieId) {
        await fetchStripboards(
          movieId,
          true
        );
      }

      toast.success("Scene scheduled");
    } catch (error: any) {
      console.error(
        "Failed to schedule scene:",
        error?.response?.data ??
          error?.message ??
          error
      );

      toast.error(
        error?.message ??
          "Scene could not be scheduled."
      );
    }

    return;
  }

  // --------------------------------------------------
  // CASE 3:
  // No Stripboard event AND unpublished API returned
  // empty.
  //
  // Only NOW should we ask the user to create one.
  // --------------------------------------------------

  const stripboardPhase =
    activeTimeline?.phases?.find(
      (phase) =>
        phase.has_stripboard === true
    );

  if (!stripboardPhase) {
    toast.error(
      "No stripboard-enabled production phase found."
    );
    return;
  }

  setPendingSceneDrop(pendingDrop);
  setShowDropEventDialog(true);
}

  async function completePendingSceneDrop(
    pendingDrop: PendingSceneDrop,
    createdEventId: string,
    eventDate: string,
  ) {
    const {
      scene,
      targetDayId,
      sourceDayId,
      sourcePlacementId,
    } = pendingDrop;

    let boardId =
      useStripBoardStore.getState().activeStripboardId ??
      activeBoard?.id ??
      activeStripboardId;

    let resolvedTargetDayId = targetDayId;

    if (targetDayId === "placeholder-day-1") {
      const defaultCallSheet = callSheets[0]?.id;

      const firstDayPayload = {
        day: 1,
        date: eventDate || format(new Date(), "yyyy-MM-dd"),
        call_sheets: defaultCallSheet
          ? [{ call_sheet: defaultCallSheet }]
          : [],
      };

      if (!boardId) {
        const createdBoardId = await createStripboard(
          createdEventId,
          [firstDayPayload],
          projectName,
        );

        if (!createdBoardId) {
          throw new Error("Stripboard could not be created.");
        }

        boardId = createdBoardId;

        // Ensure the store contains the backend-created shooting-day ID.
        await fetchStripboardDetail(boardId);
      } else {
        const currentBoard = useStripBoardStore
          .getState()
          .stripboardMasters.find((board) => board.id === boardId);

        const hasFirstDay = currentBoard?.stripboard?.some(
          (day) => day.day === 1,
        );

        if (!hasFirstDay) {
          await addDay(boardId, [firstDayPayload]);
        }
      }

      const latestBoard = useStripBoardStore
        .getState()
        .stripboardMasters.find((board) => board.id === boardId);

      const createdDay = latestBoard?.stripboard?.find(
        (day) => day.day === 1,
      );

      if (!createdDay) {
        throw new Error("Shooting day could not be created.");
      }

      resolvedTargetDayId = createdDay.id;
    }

    if (!boardId) {
      throw new Error("No active stripboard found.");
    }

    const latestBoard = useStripBoardStore
      .getState()
      .stripboardMasters.find((board) => board.id === boardId);

    const latestDays = latestBoard?.stripboard ?? [];

    const targetDay = latestDays.find(
      (day) => day.id === resolvedTargetDayId,
    );

    if (!targetDay) {
      throw new Error("Target shooting day was not found.");
    }

    const sourceDay = sourceDayId
      ? latestDays.find((day) => day.id === sourceDayId)
      : latestDays.find((day) =>
          day.scenes.some(
            (placement) => placement.breakdown?.id === scene.id,
          ),
        );

    if (sourceDay?.id === resolvedTargetDayId) {
      return;
    }

    const dragSucceeded = await dragScene(
      scene.id,
      resolvedTargetDayId,
      targetDay.scenes.length + 1,
      scene,
    );

    if (!dragSucceeded) {
      throw new Error("Scene could not be added to the target shooting day.");
    }

    // The drag API may either:
    // 1. move the existing placement to the target day, or
    // 2. create a new placement while leaving the source placement in place.
    //
    // Refetch before deleting anything so we can distinguish those cases.
    await fetchStripboardDetail(boardId);

    const boardAfterDrop = useStripBoardStore
      .getState()
      .stripboardMasters.find((board) => board.id === boardId);

    const daysAfterDrop = boardAfterDrop?.stripboard ?? [];

    const targetDayAfterDrop = daysAfterDrop.find(
      (day) => day.id === resolvedTargetDayId,
    );

    const targetPlacementAfterDrop = targetDayAfterDrop?.scenes.find(
      (placement) => placement.breakdown?.id === scene.id,
    );

    if (!targetPlacementAfterDrop) {
      throw new Error("Scene was not found in the target shooting day.");
    }

    const sourceDayAfterDrop = sourceDayId
      ? daysAfterDrop.find((day) => day.id === sourceDayId)
      : daysAfterDrop.find(
          (day) =>
            day.id !== resolvedTargetDayId &&
            day.scenes.some(
              (placement) => placement.breakdown?.id === scene.id,
            ),
        );

    if (
      sourceDayAfterDrop &&
      sourceDayAfterDrop.id !== resolvedTargetDayId
    ) {
      const sourcePlacementAfterDrop =
        sourcePlacementId
          ? sourceDayAfterDrop.scenes.find(
              (placement) => placement.id === sourcePlacementId,
            )
          : sourceDayAfterDrop.scenes.find(
              (placement) => placement.breakdown?.id === scene.id,
            );

      // Delete only when the backend created a second, distinct placement.
      // When both IDs are the same, the backend already moved the placement.
      if (
        sourcePlacementAfterDrop &&
        sourcePlacementAfterDrop.id !== targetPlacementAfterDrop.id
      ) {
        await removeScene(
          sourcePlacementAfterDrop.id,
          scene.id,
          sourceDayAfterDrop.id,
        );
      }
    }

    await refreshSceneData(boardId);
  }

  async function handleCreateDropEvent(
    event: Omit<ScheduleEvent, "id">,
    _files?: File[],
  ) {
    if (!pendingSceneDrop) {
      throw new Error("Pending scene drop is missing.");
    }

    try {
      // Stripboard uses the dedicated event endpoint. It must succeed before
      // we create the stripboard/day or call the scene drag API.
      const createdEventId = await createStripboardEvent(event);

      await completePendingSceneDrop(
        pendingSceneDrop,
        createdEventId,
        event.startDate,
      );

      if (movieId) {
        await fetchStripboards(movieId, true);
      }

      toast.success("Event created and scene scheduled");
      setShowDropEventDialog(false);
      setPendingSceneDrop(null);
    } catch (error: any) {
      console.error(
        "Failed to complete scene drop:",
        error?.response?.data ?? error?.message ?? error,
      );

      toast.error(
        error?.message ??
          "Event creation failed. The scene was not scheduled.",
      );

      // Keep CreateEventDialog open. Its handleSave only closes after onSave
      // resolves successfully.
      throw error;
    }
  }

  async function handleRemoveSceneFromDay(
    placementId: string,
    sceneId: string,
    dayId: string,
  ) {
    if (dayId === "placeholder-day-1") return;

    await removeScene(
      placementId,
      sceneId,
      dayId,
    );

    const boardId =
      useStripBoardStore.getState().activeStripboardId ??
      activeStripboardId ??
      activeBoard?.id;

    if (boardId) {
      await refreshSceneData(boardId);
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
    const lastByDayNum = activeBoard.stripboard.reduce<
      (typeof activeBoard.stripboard)[0] | undefined
    >((best, d) => (!best || d.day > best.day ? d : best), undefined);
    const baseDate = lastByDayNum?.date
      ? parseISO(lastByDayNum.date)
      : new Date();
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
    if (!ok) toast.error("Failed to update shooting day date.");
  }

  async function handleEventNameSave() {
    const currentEvent = activeEventDetails;
    const nextName = eventNameDraft.trim();

    setEditingEventName(false);

    if (!currentEvent?.id) return;

    if (!nextName) {
      setEventNameDraft(currentEvent.name);
      return;
    }

    if (nextName === currentEvent.name) return;

    setSavingEventName(true);
    try {
      await apiClient.patch(DJANGO_SCHEDULE.event(currentEvent.id), {
        name: nextName,
      });
      toast.success("Event name updated");

      if (movieId) {
        await fetchStripboards(movieId, true);
      }
    } catch (error: any) {
      console.error(
        "Failed to update event name:",
        error?.response?.data ?? error?.message ?? error,
      );
      setEventNameDraft(currentEvent.name);
      toast.error("Failed to update event name");
    } finally {
      setSavingEventName(false);
    }
  }

  async function handleRefreshBoard() {
    if (refreshingBoard) return;

    if (!activeStripboardId) {
      toast.error("No active stripboard found.");
      return;
    }

    if (!activeScreenplayId) {
      toast.error("No screenplay found for this stripboard.");
      return;
    }

    setRefreshingBoard(true);

    setCallTimeForDay(null);
    setCallTimeAnchor(null);
    setCallSheetDayIdx(null);

    try {
      const ok = await resetMasterBreakdowns(
        activeStripboardId,
        activeScreenplayId,
      );

      if (!ok) {
        toast.error("Failed to refresh stripboard.");
        return;
      }

      toast.success("Stripboard refreshed successfully.");
    } finally {
      setRefreshingBoard(false);
    }
  }

  const shootingPhase =
    activeTimeline?.phases?.find((phase) => phase.has_stripboard === true) ??
    activeTimeline?.phases?.find((phase) => {
      const normalizedName = phase.name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "");

      return (
        normalizedName === "production/shooting" ||
        normalizedName === "production-shooting" ||
        (normalizedName.includes("production") &&
          normalizedName.includes("shooting"))
      );
    }) ??
    activeTimeline?.phases?.find((phase) =>
      phase.name.toLowerCase().includes("production"),
    );

  const shootingCategory =
    shootingPhase?.categories.find((category) =>
      category.name.toLowerCase().includes("shoot"),
    ) ?? shootingPhase?.categories[0];

  const callSheetDayObj =
    callSheetDayIdx !== null ? shootingDays[callSheetDayIdx] : null;
  const previewPanelOpen = Boolean(
    callSheetDayObj && callSheetMode === "preview",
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
            Setting up your stripboard…
          </p>
        </div>
      </div>
    );

  return (
    <div className="flex flex-col bg-[#F3F4F6] h-full relative">
      {/* Top header */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          
          <div className="flex items-center gap-2">
            <FilmStripIcon className="flex-shrink-0" />
            <span className="text-[18px] text-[15px] font-bold text-gray-900 leading-[28px]  uppercase tracking-[-0.89px]">
              PROJECT: {projectName}
            </span>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-[#6A7282] font-[500] leading-[16px] tracking-none">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>
                Shot:{" "}{placedCount}
                
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              <span>
                Scheduled:{" "}
            
                  {shootingDays.reduce((s, d) => s + d.scenes.length, 0)}
                
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>
                Pending:{" "}
               
                  {availableCount}
                
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowSync(true)}
            className="flex items-center gap-1.5 border border-[#C6D2FF] text-[#4F39F6] hover:bg-gray-50 px-4 py-1.5 rounded-[10px] text-[12px] font-bold transition cursor-pointer"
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
            className="flex items-center  bg-[#4880FF] hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-[4px] text-[12px] font-bold uppercase tracking-wide transition cursor-pointer"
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
              onClick={(e) => {
                e.stopPropagation();
                setShowBreakdownPanel(true);
              }}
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
          <div className="h-10 bg-[#F3F4F6] border-b border-gray-300 bg-gray-100 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
            <div className="flex min-w-0 items-center gap-2">
              <Calendar className="w-4 h-4 shrink-0 text-gray-500" />

              {activeEventDetails?.id ? (
                editingEventName ? (
                  <input
                    autoFocus
                    value={eventNameDraft}
                    disabled={savingEventName}
                    onChange={(event) => setEventNameDraft(event.target.value)}
                    onBlur={() => void handleEventNameSave()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.blur();
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        setEventNameDraft(activeEventDetails.name);
                        setEditingEventName(false);
                        event.currentTarget.blur();
                      }
                    }}
                    className="h-7 min-w-[160px] max-w-[280px] rounded-md border border-blue-300 bg-white px-2 text-[12px] font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-100"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEventNameDraft(activeEventDetails.name);
                      setEditingEventName(true);
                    }}
                    className="group/event-name flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left transition hover:bg-white/70"
                    title="Edit event name"
                  >
                    <span className="max-w-[260px] truncate text-[12px] font-bold tracking-[0.2px] text-gray-600">
                      {activeEventDetails.name || "Untitled Event"}
                    </span>
                    <Pencil className="h-3 w-3 shrink-0 text-gray-400 transition group-hover/event-name:text-blue-500" />
                  </button>
                )
              ) : (
                <span className="text-[12px] font-bold text-gray-500 uppercase tracking-[0.6px]">
                  Shooting Schedule
                </span>
              )}
            </div>

            <div className="flex items-center">
              {/* Refresh Board */}
              <button
                type="button"
                onClick={handleRefreshBoard}
                disabled={
                  refreshingBoard || !activeStripboardId || !activeScreenplayId
                }
                className="flex h-8 items-center gap-2.5 rounded-[10px] border border-[#2B7FFF] bg-white px-2 text-[12px] font-bold text-[#4880FF] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3 w-3 ${refreshingBoard ? "animate-spin" : ""}`}
                />

                {refreshingBoard ? "Refreshing..." : "Refresh Board"}
              </button>

              {/* 8px space before and after divider */}
              <div className="mx-2 h-6 w-[2px] bg-[#000000]" />

              {/* Scene type mapping */}
              <div className="flex items-center gap-4">
                {[
                  {
                    label: "INT/DAY",
                    accent: "border-l-gray-400",
                  },
                  {
                    label: "INT/NIGHT",
                    accent: "border-l-emerald-500",
                  },
                  {
                    label: "EXT/DAY",
                    accent: "border-l-amber-400",
                  },
                  {
                    label: "EXT/NIGHT",
                    accent: "border-l-blue-500",
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1">
                    <LocationTagIcon leftAccentClassName={item.accent} />

                    <span className="text-[9px] font-bold uppercase tracking-[0.39px] leading-[13.5px] text-gray-500">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowBreakdownPanel((value) => !value)}
                className="ml-5 rounded bg-white p-1.5 text-indigo-600 shadow-sm transition-all hover:bg-white hover:shadow-sm"
                title={
                  showBreakdownPanel
                    ? "Hide Script Breakdown"
                    : "Show Script Breakdown"
                }
                type="button"
              >
                <PanelLeftOpen className="h-[14px] w-[14px]" />
              </button>
            </div>
          </div>

          {/* Day columns */}
          <div
            className="relative flex-1 overflow-x-auto overflow-y-hidden p-6 font-['Inter']"
            style={{
              backgroundColor: "#9CA3AF",
              // backgroundImage:
              //   "radial-gradient(rgba(15, 23, 42, 0.55) 1px, transparent 1px)",
              // backgroundSize: "20px 20px",
            }}
          >
            {/* <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#cbd5df]/45 via-[#d7dce3]/25 to-transparent" /> */}
            <div
              className="relative z-[1] flex gap-4 h-full min-w-max"
              style={{ minWidth: displayDays.length * 320 + 120 }}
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
                  onRemoveScene={(placementId, sceneId) => {
                    void handleRemoveSceneFromDay(
                      placementId,
                      sceneId,
                      day.id,
                    );
                  }}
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
                  onDeleteDay={() => {
                    if (!activeBoard) return;
                    deleteDay(activeBoard.id, day.id).then((ok) => {
                      if (ok) toast.success(`Day ${day.day} deleted`);
                      else toast.error("Failed to delete day");
                    });
                  }}
                  isPreviewSelected={
                    callSheetMode === "preview" && callSheetDayIdx === idx
                  }
                />
              ))}

              {/* Add Day button */}
              <div className="w-[100px] flex-shrink-0 flex items-center justify-center opacity-100 hover:opacity-100 transition-opacity">
                <button
                  onClick={handleAddDay}
                  disabled={addingDay || loading}
                  className="w-16 h-16 rounded-full border-2 bg-white border-dashed border-gray-400 text-gray-500 hover:border-gray-600 hover:text-gray-700 hover:bg-white/50 transition-all flex items-center justify-center shadow-sm disabled:opacity-50"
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
                  onSelectDate={(dateValue) =>
                    handleDayDateChange(popupDay.id, dateValue)
                  }
                  onAddCustomCallSheet={async (sheet) => {
                    if (!activeStripboardId) {
                      throw new Error("No active stripboard");
                    }

                    await apiClient.patch(
                      DJANGO_STRIPBOARD.board(activeStripboardId),
                      {
                        boards: [
                          {
                            id: popupDay.id,
                            day: popupDay.day,
                            date: popupDay.date,
                            call_sheets: [
                              {
                                name: sheet.name,
                                from_time: sheet.from_time,
                                to_time: sheet.to_time,
                              },
                            ],
                          },
                        ],
                      },
                    );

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
            if (!activeStripboardId) {
              toast.error("No active stripboard found.");
              return;
            }

            const ok = await publishStripboard(activeStripboardId);
            if (!ok) {
              toast.error("Failed to publish shooting call sheet.");
              return;
            }

            toast.success("Shooting call sheet published");
            setCallSheetDayIdx(null);

            if (movieId) {
              await fetchStripboards(movieId, true);
            }
          }}
          onPrev={() => setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))}
          onNext={() =>
            setCallSheetDayIdx((i) =>
              Math.min(shootingDays.length - 1, (i ?? 0) + 1),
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
          onPrev={() => setCallSheetDayIdx((i) => Math.max(0, (i ?? 0) - 1))}
          onNext={() =>
            setCallSheetDayIdx((i) =>
              Math.min(shootingDays.length - 1, (i ?? 0) + 1),
            )
          }
          showSuccessOnPublished={false}
        />
      )}

      {showDropEventDialog && pendingSceneDrop && (
        <CreateEventDialog
          open
          stripboardDropMode
          timelineName={activeTimeline?.name}
          timelineId={activeTimelineId}
          phases={activeTimeline?.phases ?? []}
          onClose={() => {
            setShowDropEventDialog(false);
            setPendingSceneDrop(null);
          }}
          onSave={handleCreateDropEvent}
          initial={{
            id: "",
            name:
              pendingSceneDrop.scene.scene_label ||
              `Shooting Day ${
                shootingDays.find(
                  (day) => day.id === pendingSceneDrop.targetDayId,
                )?.day ?? 1
              }`,
            status: "In Progress",
            phase: (
              shootingPhase?.name ?? "Production/Shooting"
            ) as PhaseKey,
            phaseId: shootingPhase?.id,
            category: shootingCategory?.name ?? "Shooting Days",
            categoryId: shootingCategory?.id,
            startDate:
              shootingDays.find(
                (day) => day.id === pendingSceneDrop.targetDayId,
              )?.date || format(new Date(), "yyyy-MM-dd"),
            endDate:
              shootingDays.find(
                (day) => day.id === pendingSceneDrop.targetDayId,
              )?.date || format(new Date(), "yyyy-MM-dd"),
            tasks: [],
            assignedMembers: [],
            assignedMemberLabels: [],
            notes: "",
            attachments: [],
          }}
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
                <p className="font-bold text-gray-900 text-sm">
                  Delete Stripboard
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              Are you sure you want to delete this stripboard and all its
              shooting days?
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