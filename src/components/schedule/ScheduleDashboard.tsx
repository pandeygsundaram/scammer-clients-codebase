"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  addDays, differenceInDays, format, parseISO, startOfDay, isToday,
} from "date-fns";
import {
  ChevronDown, ChevronRight, Plus, Search, ChevronLeft, LayoutGrid, Check, MoreHorizontal, Pencil, Trash2,
} from "lucide-react";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import {
  PHASES, ROW_HEIGHT, HEADER_HEIGHT, VIEW_DAY_WIDTH, VIEW_TOTAL_DAYS,
} from "./scheduleConstants";
import type { PhaseKey, ScheduleEvent, ViewMode } from "./scheduleTypes";

import CreateEventDialog from "./CreateEventDialog";
import EventDetailDialog from "./EventDetailDialog";
import NewTimelineDialog from "./NewTimelineDialog";

const PHASE_PALETTE = [
  { color: "#6366F1", bg: "#EEF2FF" },
  { color: "#60A5FA", bg: "#EFF6FF" },
  { color: "#10b981", bg: "#f0fdf4" },
  { color: "#f59e0b", bg: "#fffbeb" },
  { color: "#8b5cf6", bg: "#f5f3ff" },
  { color: "#ef4444", bg: "#fef2f2" },
  { color: "#ec4899", bg: "#fdf4ff" },
  { color: "#f97316", bg: "#fff7ed" },
];

// Phase-specific weekend colors: { phaseNameOrKey: { saturday, sunday } }
const PHASE_WEEKEND_COLORS: Record<string, { saturday: string; sunday: string }> = {
  "Development": { saturday: "#F0F2F7", sunday: "#EBEDF2" },
  "Pre-Production": { saturday: "#eff4f9", sunday: "#eaf0f7" },
  "Production": { saturday: "#f0f8f5", sunday: "#ecf6f2" },
  "Post-Production": { saturday: "#f6f3fa", sunday: "#f2eef8" },
  "Censor & Upload": { saturday: "#f8f4f1", sunday: "#f5f0ec" },
  "Marketing": { saturday: "#f8f5f5", sunday: "#f5f1f1" },
  "Release": { saturday: "#f8f4f6", sunday: "#f5f0f4" },
};

function normalizePhaseKey(name: string): PhaseKey {
  const found = PHASES.find((p) => p.toLowerCase() === (name ?? "").toLowerCase());
  return (found ?? "Development") as PhaseKey;
}

const LEFT_COL_WIDTH = 280;

function ganttStartDefault() {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() - 14);
  return d;
}

// Helper to get weekend colors for a phase
function getPhaseWeekendColors(phaseName: string): { saturday: string; sunday: string } {
  return PHASE_WEEKEND_COLORS[phaseName] || PHASE_WEEKEND_COLORS["Development"];
}

// Component to render weekend backgrounds for a single row
function WeekendBackgrounds({ dayWidth, totalDays, days }: { dayWidth: number; totalDays: number; days: Date[] }) {
  return (
    <>
      {days.map((d, i) => {
        const weekend = d.getDay() === 0 || d.getDay() === 6;
        if (!weekend) return null;
        return null; // Weekends will be rendered per-phase below
      })}
    </>
  );
}

export default function ScheduleDashboard() {
  const {
    timelines, events, activeTimelineId, eventsLoading,
    updateEvent, createTimeline, setActiveTimeline, fetchTimelines,
    saveEvent, updateEventApi, deleteEventApi, fetchTimelineDetail,
  } = useScheduleStore();
  const router = useRouter();
  const { selectedMovie } = useAuditionStore();
  const movieId = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  // On mount: fetch timelines (skips if already loaded for same movie thanks to currentMovieId guard).
  // Then always re-fetch events for the active timeline — events are never persisted.
  useEffect(() => {
    if (!movieId) return;
    fetchTimelines(movieId).then(() => {
      const { activeTimelineId } = useScheduleStore.getState();
      if (activeTimelineId) fetchTimelineDetail(activeTimelineId);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Always re-fetch phases for the active timeline when it changes
  useEffect(() => {
    if (activeTimelineId) fetchTimelineDetail(activeTimelineId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTimelineId]);

  // view state
  const [viewMode, setViewMode] = useState<ViewMode>("Week");
  const [ganttStart, setGanttStart] = useState<Date>(ganttStartDefault);
  const [collapsedPhases, setCollapsedPhases] = useState<Set<string>>(new Set());
  const [filterText, setFilterText] = useState("");

  // dialogs
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showNewTimeline, setShowNewTimeline] = useState(false);
  const [showTimelineDropdown, setShowTimelineDropdown] = useState(false);
  const [dropdownPage, setDropdownPage] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [mounted, setMounted] = useState(false);
  const [phaseMenu, setPhaseMenu] = useState<{ key: string; x: number; y: number } | null>(null);
  const [isAddingPhase, setIsAddingPhase] = useState(false);
  const [newPhaseName, setNewPhaseName] = useState("");
  const [localPhases, setLocalPhases] = useState<Array<{ id: string; name: string; categories: string[] }>>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Click-outside to close timeline dropdown
  const timelineDropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showTimelineDropdown) return;
    function handleClickOutside(e: MouseEvent) {
      if (timelineDropdownRef.current && !timelineDropdownRef.current.contains(e.target as Node)) {
        setShowTimelineDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showTimelineDropdown]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!phaseMenu) return;
      const target = e.target as HTMLElement;
      if (!target.closest("[data-phase-menu]") && !target.closest("[data-phase-menu-trigger]")) {
        setPhaseMenu(null);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [phaseMenu]);

  // drag-resize state
  const resizeRef = useRef<{
    eventId: string;
    side: "left" | "right";
    startX: number;
    originalDate: string;
  } | null>(null);
  const dragRef = useRef<{
    eventId: string;
    startX: number;
    originalStartDate: string;
    originalEndDate: string;
    originalPhase: PhaseKey;
    originalCategory: string;
    moved: boolean;
  } | null>(null);

  // scroll sync refs
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const dateHeaderRef = useRef<HTMLDivElement>(null);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);
  const phaseSpanRef = useRef<Record<string, { start: string; end: string }>>({});

  useEffect(() => {
    phaseSpanRef.current = {};
  }, [activeTimelineId]);

  useEffect(() => {
    for (const phase of PHASES) {
      const phaseEvents = events.filter((e) => e.phase === phase);
      if (!phaseEvents.length) continue;
      const starts = phaseEvents.map((e) => e.startDate).sort();
      const ends = phaseEvents.map((e) => e.endDate).sort();
      const currentMinStart = starts[0];
      const currentMaxEnd = ends[ends.length - 1];
      const prev = phaseSpanRef.current[phase];
      if (!prev) {
        phaseSpanRef.current[phase] = { start: currentMinStart, end: currentMaxEnd };
      } else {
        phaseSpanRef.current[phase] = {
          start: prev.start < currentMinStart ? prev.start : currentMinStart,
          end: prev.end > currentMaxEnd ? prev.end : currentMaxEnd,
        };
      }
    }
  }, [events]);

  const dayWidth = viewMode === "Day" ? 70 : VIEW_DAY_WIDTH[viewMode];
  const totalDays = VIEW_TOTAL_DAYS[viewMode];
  const days = Array.from({ length: totalDays }, (_, i) => addDays(ganttStart, i));
  const totalWidth = totalDays * dayWidth;
  const timelineHeaderHeight = (viewMode === "Week" || viewMode === "Month") ? "auto" : HEADER_HEIGHT;

  const activeTimeline = timelines.find((t) => t.id === activeTimelineId);

  // Group days by month for header
  const monthGroups: { label: string; count: number; start: number }[] = [];
  days.forEach((d, i) => {
    const label = format(d, "MMMM yyyy");
    const last = monthGroups[monthGroups.length - 1];
    if (last && last.label === label) {
      last.count++;
    } else {
      monthGroups.push({ label, count: 1, start: i });
    }
  });

  // Group days by year for Month/Year view top row
  const yearGroups: { label: string; count: number }[] = [];
  days.forEach((d) => {
    const label = format(d, "yyyy");
    const last = yearGroups[yearGroups.length - 1];
    if (last && last.label === label) last.count++;
    else yearGroups.push({ label, count: 1 });
  });

  // Today offset
  const todayOffset = differenceInDays(startOfDay(new Date()), ganttStart) * dayWidth;

  // Scroll sync
  const onRightScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncingRight.current) return;
    isSyncingLeft.current = true;
    if (leftRef.current) leftRef.current.scrollTop = e.currentTarget.scrollTop;
    if (dateHeaderRef.current) dateHeaderRef.current.scrollLeft = e.currentTarget.scrollLeft;
    isSyncingLeft.current = false;
  }, []);

  const onLeftScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncingLeft.current) return;
    isSyncingRight.current = true;
    if (rightRef.current) rightRef.current.scrollTop = e.currentTarget.scrollTop;
    isSyncingRight.current = false;
  }, []);

  function togglePhase(key: string) {
    setCollapsedPhases((s) => {
      const n = new Set(s);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });
  }

  function goToPrev() {
    setGanttStart((d) => addDays(d, -Math.round(totalDays / 4)));
  }
  function goToNext() {
    setGanttStart((d) => addDays(d, Math.round(totalDays / 4)));
  }
  function goToToday() {
    setGanttStart(ganttStartDefault);
  }

  function handlePhaseAction(action: "rename" | "addCategory" | "delete", phaseName: string) {
    setPhaseMenu(null);
    // UI hooks only for now; wire to API actions when phase mutation endpoints are available.
    if (action === "rename") window.alert(`Rename Phase: ${phaseName}`);
    if (action === "addCategory") window.alert(`Add Category in: ${phaseName}`);
    if (action === "delete") window.alert(`Delete Phase: ${phaseName}`);
  }

  function handleAddPhase() {
    setIsAddingPhase(true);
    setNewPhaseName("");
  }

  function submitNewPhase() {
    const name = newPhaseName.trim();
    if (!name) {
      setIsAddingPhase(false);
      return;
    }
    const id = `local-phase-${Date.now()}`;
    setLocalPhases((prev) => [...prev, { id, name, categories: [] }]);
    setCollapsedPhases((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setIsAddingPhase(false);
    setNewPhaseName("");
  }

  function handleAddCategory(phaseName: string) {
    window.alert(`Add Category in: ${phaseName}`);
  }

  function startResize(e: React.MouseEvent, ev: ScheduleEvent, side: "left" | "right") {
    e.stopPropagation();
    e.preventDefault();
    resizeRef.current = {
      eventId: ev.id,
      side,
      startX: e.clientX,
      originalDate: side === "left" ? ev.startDate : ev.endDate,
    };

    function onMouseMove(me: MouseEvent) {
      const r = resizeRef.current;
      if (!r) return;
      const deltaDays = Math.round((me.clientX - r.startX) / dayWidth);
      if (deltaDays === 0) return;
      const ev = events.find((e) => e.id === r.eventId);
      if (!ev) return;
      if (r.side === "left") {
        const newStart = format(addDays(parseISO(r.originalDate), deltaDays), "yyyy-MM-dd");
        if (newStart >= ev.endDate) return;
        updateEvent(r.eventId, { startDate: newStart });
      } else {
        const newEnd = format(addDays(parseISO(r.originalDate), deltaDays), "yyyy-MM-dd");
        if (newEnd <= ev.startDate) return;
        updateEvent(r.eventId, { endDate: newEnd });
      }
    }

    function onMouseUp() {
      const r = resizeRef.current;
      if (r) {
        // Persist the resized dates to the API using the final store state
        const { events: latest, updateEventApi: apiUpdate } = useScheduleStore.getState();
        const finalEvent = latest.find((e) => e.id === r.eventId);
        if (finalEvent) {
          const { id, ...rest } = finalEvent;
          apiUpdate(id, rest);
        }
      }
      resizeRef.current = null;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }

  function startDragMove(e: React.MouseEvent, ev: ScheduleEvent) {
    const target = e.target as HTMLElement;
    if (target.closest("[data-resize-handle='true']")) return;
    e.stopPropagation();
    e.preventDefault();

    dragRef.current = {
      eventId: ev.id,
      startX: e.clientX,
      originalStartDate: ev.startDate,
      originalEndDate: ev.endDate,
      originalPhase: ev.phase,
      originalCategory: ev.category,
      moved: false,
    };

    function onMouseMove(me: MouseEvent) {
      const d = dragRef.current;
      if (!d) return;
      const deltaDays = Math.round((me.clientX - d.startX) / dayWidth);
      if (Math.abs(me.clientX - d.startX) > 3) d.moved = true;
      const nextStart = format(addDays(parseISO(d.originalStartDate), deltaDays), "yyyy-MM-dd");
      const nextEnd = format(addDays(parseISO(d.originalEndDate), deltaDays), "yyyy-MM-dd");
      updateEvent(d.eventId, { startDate: nextStart, endDate: nextEnd });
    }

    function onMouseUp(me: MouseEvent) {
      const d = dragRef.current;
      if (d) {
        // Use fresh store state so we get the dates that were updated during drag
        const fresh = useScheduleStore.getState().events.find((evt) => evt.id === d.eventId);
        const rowEl = document.elementFromPoint(me.clientX, me.clientY)?.closest("[data-row-phase][data-row-category]") as HTMLElement | null;
        const rowPhase = rowEl?.dataset.rowPhase as PhaseKey | undefined;
        const rowCategory = rowEl?.dataset.rowCategory;
        if (rowPhase && rowCategory) {
          updateEvent(d.eventId, { phase: rowPhase, category: rowCategory });
          if (fresh) {
            updateEventApi(d.eventId, {
              ...fresh,
              phase: rowPhase,
              category: rowCategory,
            });
          }
        } else {
          updateEvent(d.eventId, { phase: d.originalPhase, category: d.originalCategory });
          if (fresh) {
            updateEventApi(d.eventId, {
              ...fresh,
              phase: d.originalPhase,
              category: d.originalCategory,
            });
          }
        }
      }
      dragRef.current = null;
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }

  function getEventBar(event: ScheduleEvent) {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate);
    const left = differenceInDays(startOfDay(start), startOfDay(ganttStart)) * dayWidth;
    const width = (differenceInDays(startOfDay(end), startOfDay(start)) + 1) * dayWidth;
    return { left, width };
  }

  function getPhaseBar(phase: PhaseKey) {
    const span = phaseSpanRef.current[phase];
    if (!span) return null;
    const minStart = parseISO(span.start);
    const maxEnd = parseISO(span.end);
    const left = differenceInDays(startOfDay(minStart), startOfDay(ganttStart)) * dayWidth;
    const width = (differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1) * dayWidth;
    const dayCount = differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1;
    return { left, width, dayCount };
  }

  const apiPhases = activeTimeline?.phases ?? [];

  const mappedApiPhases = [...apiPhases]
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
    .map((p, i) => ({
      key: p.id,
      name: p.name,
      phaseKey: normalizePhaseKey(p.name),
      color: PHASE_PALETTE[i % PHASE_PALETTE.length].color,
      bg: PHASE_PALETTE[i % PHASE_PALETTE.length].bg,
      categories: [...p.categories]
        .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        .map((c) => c.name)
        .filter((c) => !filterText.trim() || c.toLowerCase().includes(filterText.toLowerCase())),
    }));

  const localPhasesToRender = localPhases
    .filter((p) => !filterText.trim() || p.name.toLowerCase().includes(filterText.toLowerCase()))
    .map((p, i) => ({
      key: p.id,
      name: p.name,
      phaseKey: normalizePhaseKey(p.name),
      color: PHASE_PALETTE[(mappedApiPhases.length + i) % PHASE_PALETTE.length].color,
      bg: PHASE_PALETTE[(mappedApiPhases.length + i) % PHASE_PALETTE.length].bg,
      categories: p.categories,
    }));

  const phasesToRender = [...mappedApiPhases, ...localPhasesToRender];

  const phaseEventCount = (phaseKey: PhaseKey) => events.filter((e) => e.phase === phaseKey).length;
  const catEventCount = (phaseKey: PhaseKey, cat: string) =>
    events.filter((e) => e.phase === phaseKey && e.category === cat).length;
  const getCategoryRowHeight = (phaseKey: PhaseKey, cat: string) => {
    const sortedCatEvents = events
      .filter((e) => e.phase === phaseKey && e.category === cat)
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const laneEndDates: Date[] = [];
    sortedCatEvents.forEach((ev) => {
      const evStart = parseISO(ev.startDate);
      const evEnd = parseISO(ev.endDate);
      const lane = laneEndDates.findIndex((end) => evStart > end);
      if (lane === -1) laneEndDates.push(evEnd);
      else laneEndDates[lane] = evEnd;
    });
    const laneCount = Math.max(1, laneEndDates.length);
    const EVENT_HEIGHT = 20;
    const EVENT_GAP = 4;
    const ROW_VERTICAL_PADDING = 4;
    return Math.max(
      ROW_HEIGHT,
      ROW_VERTICAL_PADDING * 2 + laneCount * EVENT_HEIGHT + (laneCount - 1) * EVENT_GAP
    );
  };

  function handleSaveNewEvent(ev: Omit<ScheduleEvent, "id">) {
    if (activeTimelineId) saveEvent(ev, activeTimelineId);
  }

  async function handleSaveAndOpenStripboard(ev: Omit<ScheduleEvent, "id">) {
    if (!activeTimelineId) return;
    const eventId = await saveEvent(ev, activeTimelineId);
    const { stripboardMasters, createStripboard, fetchStripboards } = useStripBoardStore.getState();
    // Ensure we have up-to-date stripboard list
    if (stripboardMasters.length === 0 && movieId) await fetchStripboards(movieId);
    const boards = useStripBoardStore.getState().stripboardMasters;
    if (boards.length === 0) {
      // No stripboard yet — create one with this event
      await createStripboard(eventId, []);
    }
    router.push("/schedule/strip-board/dashboard");
  }

  function handleSaveEditEvent(ev: Omit<ScheduleEvent, "id">) {
    if (!editingEvent) return;
    updateEventApi(editingEvent.id, ev);
    setEditingEvent(null);
  }

  function handleDeleteEvent() {
    if (!editingEvent) return;
    deleteEventApi(editingEvent.id);
    setEditingEvent(null);
  }

  function handleEditFromDetail() {
    setEditingEvent(selectedEvent);
    setSelectedEvent(null);
  }

  async function handleNewTimeline(name: string, type: "scripted" | "blank") {
    await createTimeline(name, type === "scripted", movieId);
  }

  if (!mounted) {
    return (
      <div className="flex h-full flex-col bg-[#F8FAFC] font-['Inter'] text-[#111827]">
        <div className="flex flex-shrink-0 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 shadow-[0_1px_0_rgba(17,24,39,0.03)]">
          <div className="h-6 w-56 animate-pulse rounded-md bg-[#EEF2FF]" />
          <div className="h-6 w-64 animate-pulse rounded-md bg-[#F3F4F6]" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <div className="w-[280px] border-r border-[#E5E7EB] bg-white" />
          <div className="flex-1 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[#F5F6FA] h-full">
      {/* ── Sub-header toolbar ── */}
      <div className="bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-between gap-4 flex-shrink-0">
        {/* Left: Timeline Manager + action buttons */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500 whitespace-nowrap">Timeline Manager</span>
          <div className="h-4 w-px bg-gray-200" />
          <button
            onClick={() => setShowCreateEvent(true)}
            className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Event
          </button>
          <button
            onClick={() => setShowNewTimeline(true)}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Timeline
          </button>
        </div>

        {/* Right: Timeline selector + view toggle + nav */}
        <div className="flex items-center gap-3">
          {/* Timeline selector */}
          <div className="relative" ref={timelineDropdownRef}>
            <button
              onClick={() => setShowTimelineDropdown((v) => !v)}
              className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: activeTimeline?.color ?? "#6b7280" }}
              />
              {activeTimeline?.name ?? "No Timeline"}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            {showTimelineDropdown && timelines.length > 0 && (() => {
              const PAGE_SIZE = 6;
              const totalPages = Math.ceil(timelines.length / PAGE_SIZE);
              const page = Math.min(dropdownPage, totalPages - 1);
              const pageItems = timelines.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
              return (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden">
                  {/* Header with pagination */}
                  <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                      Timelines
                    </p>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); setDropdownPage((p) => Math.max(0, p - 1)); }}
                          disabled={page === 0}
                          className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer disabled:cursor-default transition"
                        >
                          <ChevronLeft className="w-3.5 h-3.5 text-gray-500" />
                        </button>
                        <span className="text-[10px] text-gray-400 font-medium">{page + 1}/{totalPages}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDropdownPage((p) => Math.min(totalPages - 1, p + 1)); }}
                          disabled={page === totalPages - 1}
                          className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer disabled:cursor-default transition"
                        >
                          <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                        </button>
                      </div>
                    )}
                  </div>
                  {/* Page items */}
                  <div className="py-1">
                    {pageItems.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => { setActiveTimeline(t.id); setShowTimelineDropdown(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 transition cursor-pointer"
                      >
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: t.color }} />
                        <span className="text-sm text-gray-700 flex-1 text-left truncate">{t.name}</span>
                        {t.id === activeTimelineId && <Check className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* View mode */}
          <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-[#F8FAFC] p-1">
            {(["Day", "Week", "Month", "Year"] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition cursor-pointer ${
                  viewMode === v
                    ? "bg-white text-[#1F2937] shadow-[0_1px_2px_rgba(15,23,42,0.14)]"
                    : "text-[#64748B] hover:bg-[#F8FAFC]"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* Prev / Today / Next */}
          <div className="flex items-center gap-1">
            <button onClick={goToPrev} className="p-1.5 hover:bg-gray-100 rounded-lg transition cursor-pointer">
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button onClick={goToToday} className="px-3 py-1 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition cursor-pointer">
              Today
            </button>
            <button onClick={goToNext} className="p-1.5 hover:bg-gray-100 rounded-lg transition cursor-pointer">
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Main two-column layout ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Left sidebar ── */}
        <div
          className="bg-white border-r border-gray-100 flex flex-col flex-shrink-0"
          style={{ width: LEFT_COL_WIDTH }}
        >
          {/* Left header */}
          <div
            className="border-b border-gray-100 flex flex-col justify-center px-4 gap-2 flex-shrink-0"
            style={{ height: HEADER_HEIGHT }}
          >
            <div className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Phase / Category</span>
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-2.5 py-1.5">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
          </div>

          {/* Scrollable phase/category list */}
          <div
            ref={leftRef}
            onScroll={onLeftScroll}
            className="flex-1 overflow-y-auto"
            style={{ scrollbarWidth: "thin" }}
          >
            {phasesToRender.length === 0 && (
              <div className="flex items-center justify-center py-12 text-xs text-gray-400">
                {!activeTimelineId
                  ? "No timeline selected"
                  : activeTimeline?.phases === undefined
                    ? "Loading phases…"
                    : "No phases found"}
              </div>
            )}
            {phasesToRender.map((p) => {
              const isCollapsed = collapsedPhases.has(p.key);
              const count = phaseEventCount(p.phaseKey);

              return (
                <div key={p.key}>
                  <div
                    className="flex items-center gap-2 px-3 cursor-pointer border-b border-gray-50 select-none"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => togglePhase(p.key)}
                  >
                    {isCollapsed
                      ? <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: p.color }} />
                      : <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" style={{ color: p.color }} />
                    }
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="text-xs font-bold uppercase tracking-wide" style={{ color: p.color }}>{p.name}</span>
                    {count > 0 && (
                      <span
                        className="ml-auto px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ color: p.color, background: `${p.color}1F` }}
                      >
                        {count}
                      </span>
                    )}
                    {/* <button
                      data-phase-menu-trigger
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        setPhaseMenu({
                          key: p.key,
                          x: rect.right + 6,
                          y: rect.top + rect.height / 2,
                        });
                      }}
                      className="ml-1 text-[#94A3B8] hover:text-[#64748B] cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button> */}
                  </div>
                  {!isCollapsed && p.categories.map((cat) => {
                    const cnt = catEventCount(p.phaseKey, cat);
                    return (
                      <div
                        key={cat}
                        className="group relative flex items-center gap-2 pl-8 pr-3 border-b border-gray-50 cursor-pointer transition-all duration-200"
                        style={{ height: getCategoryRowHeight(p.phaseKey, cat) }}
                      >
                        <span
                          className="absolute left-0 top-0 h-full w-[2px] transition-all duration-200 group-hover:w-[3px]"
                          style={{ background: `${p.color}55` }}
                        />
                        <span className="text-xs text-[#64748B] flex-1 truncate">{cat}</span>
                        {cnt > 0 && (
                          <span className="text-[10px] font-semibold text-gray-400">{cnt}</span>
                        )}
                      </div>
                    );
                  })}
                  {/* {!isCollapsed && (
                    <div
                      className="group relative flex items-center gap-2 pl-8 pr-3 border-b border-gray-50 cursor-pointer transition-all duration-200 text-[#94A3B8] hover:text-[#64748B]"
                      style={{ height: ROW_HEIGHT }}
                      onClick={() => handleAddCategory(p.name)}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">Add Category</span>
                    </div>
                  )} */}
                </div>
              );
            })}

            {/* <div className="px-3 py-2">
              {isAddingPhase ? (
                <div className="w-full h-9 rounded-xl border border-dashed border-gray-300 flex items-center gap-2 px-3">
                  <Plus className="w-4 h-4 text-[#9CA3AF]" />
                  <input
                    autoFocus
                    type="text"
                    value={newPhaseName}
                    onChange={(e) => setNewPhaseName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitNewPhase();
                      if (e.key === "Escape") {
                        setIsAddingPhase(false);
                        setNewPhaseName("");
                      }
                    }}
                    onBlur={submitNewPhase}
                    placeholder="Add Phase"
                    className="flex-1 text-sm text-[#64748B] placeholder:text-[#9CA3AF] bg-transparent outline-none"
                  />
                </div>
              ) : (
                <button
                  onClick={handleAddPhase}
                  className="w-full h-9 rounded-xl border border-dashed border-gray-200 text-[#9CA3AF] hover:text-[#6B7280] hover:border-gray-300 text-sm font-medium flex items-center gap-2 px-3 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Phase
                </button>
              )}
            </div> */}
          </div>
        </div>

        {/* ── Right gantt area ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Date header — scrolls horizontally in sync with gantt rows */}
          <div
            ref={dateHeaderRef}
            className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] overflow-x-hidden flex-shrink-0"
            style={{ height: timelineHeaderHeight, scrollbarWidth: "none" }}
          >
            <div style={{ width: totalWidth, minWidth: totalWidth }}>
              {/* Top row */}
              <div className={`flex border-b border-[#E5E7EB] ${viewMode === "Year" ? "h-8" : viewMode === "Month" ? "h-8" : "h-10"}`}>
                {(viewMode === "Week" || viewMode === "Month"
                  ? monthGroups.map((g) => ({ label: g.label, width: g.count * dayWidth, start: g.start }))
                  : (viewMode === "Year"
                  ? monthGroups.map((g) => ({ label: g.label, width: g.count * dayWidth, start: g.start }))
                  : monthGroups.map((g) => ({ label: g.label, width: g.count * dayWidth, start: g.start }))
                )).map((g: any, i) => (
                  <div
                    key={i}
                    className={`border-r border-[#E5E7EB] flex-shrink-0 flex items-center bg-[#FFFFFF] ${(viewMode === "Day" || viewMode === "Week" || viewMode === "Month" || viewMode === "Year") ? "justify-start px-2" : "justify-center px-3"}`}
                    style={{ width: g.width }}
                  >
                    <span className={`${viewMode === "Week" ? "text-sm font-medium text-[#64748B]" : viewMode === "Month" ? "text-xs font-medium text-[#64748B]" : viewMode === "Year" ? "text-[11px] font-medium text-[#64748B]" : "text-xs font-medium text-[#64748B]"} truncate`}>
                      {viewMode === "Year" ? format(days[g.start] ?? days[0], "MMM ''yy") : g.label}
                    </span>
                  </div>
                ))}
              </div>
              {/* Bottom row */}
              <div
                className={`flex ${viewMode === "Year" ? "border-b border-[#E5E7EB]" : viewMode === "Month" ? "h-8" : "h-10"}`}
                style={viewMode === "Year" ? { height: HEADER_HEIGHT - 20 } : undefined}
              >
                {viewMode === "Day" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div key={i} className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-[#E5E7EB] ${todayDay ? "bg-blue-50" : weekend ? "bg-[#F8FAFC]" : "bg-[#FFFFFF]"}`} style={{ width: dayWidth }}>
                      <span className={`text-[10px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`mt-0.5 text-[18px] leading-none font-semibold ${todayDay ? "text-[#2563EB]" : weekend ? "text-[#CBD5E1]" : "text-[#334155]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Week" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-[#E5E7EB] ${todayDay ? "bg-[#EEF2FF]" : weekend ? "bg-[#F8FAFC]" : ""}`}
                      style={{ width: dayWidth }}
                    >
                      <span className={`text-[10px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`text-xs font-medium leading-none ${todayDay ? "text-[#2563EB]" : weekend ? "text-[#CBD5E1]" : "text-[#475569]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Month" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-[#E5E7EB] ${todayDay ? "bg-[#EEF2FF]" : weekend ? "bg-[#F8FAFC]" : ""}`}
                      style={{ width: dayWidth }}
                    >
                      <span className={`text-[9px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`text-[11px] leading-none font-medium ${todayDay ? "text-[#2563EB]" : weekend ? "text-[#CBD5E1]" : "text-[#475569]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Year" && days.map((_, i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 border-r border-[#E5E7EB] bg-[#FFFFFF]"
                    style={{ width: dayWidth }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Gantt rows — scrolls both directions */}
          <div
            ref={rightRef}
            onScroll={onRightScroll}
            className="flex-1 overflow-auto relative"
            style={{ scrollbarWidth: "thin" }}
          >
            {/* Events loading overlay */}
            {eventsLoading && (
              <div className="absolute inset-0 bg-white/60 z-20 flex items-center justify-center pointer-events-none">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 shadow-sm">
                  <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-medium text-gray-500">Loading events...</span>
                </div>
              </div>
            )}
            <div style={{ width: totalWidth, minWidth: totalWidth, position: "relative", background: "#FBFBFC" }}>
              {/* Vertical primary separators - ultra-subtle */}
              {days.map((d, i) => (
                <div
                  key={`vline-${i}`}
                  className="absolute top-0 bottom-0 pointer-events-none"
                  style={{
                    left: i * dayWidth,
                    width: "1px",
                    background: "#E5E7EB",
                    zIndex: 2,
                  }}
                />
              ))}
              {/* Today vertical line - subtle accent */}
              {todayOffset >= 0 && todayOffset <= totalWidth && (
                <div
                  className="absolute top-0 bottom-0 pointer-events-none z-10"
                  style={{ left: todayOffset + dayWidth / 2, width: 1.5, background: "#f97316", opacity: 0.5 }}
                />
              )}

              {/* Phase rows with phase-specific weekend backgrounds */}
              {phasesToRender.map((p, phaseIdx) => {
                const isCollapsed = collapsedPhases.has(p.key);
                const phaseBar = getPhaseBar(p.phaseKey);
                const weekendColors = getPhaseWeekendColors(p.name);

                return (
                  <div key={p.key}>
                    {/* Phase header row */}
                    <div
                      className="relative border-b"
                      style={{
                        height: ROW_HEIGHT,
                        background: "transparent",
                        zIndex: 5,
                        borderBottomWidth: "1.5px",
                        borderBottomColor: "#F4F6F8",
                      }}
                    >
                      {/* Weekend backgrounds for phase header */}
                      {days.map((d, i) => {
                        const weekend = d.getDay() === 0 || d.getDay() === 6;
                        const isSunday = d.getDay() === 0;
                        if (!weekend) return null;
                        return (
                          <div
                            key={`weekend-header-${p.key}-${i}`}
                            className="absolute top-0 bottom-0 pointer-events-none"
                            style={{
                              left: i * dayWidth,
                              width: dayWidth,
                              background: isSunday ? weekendColors.sunday : weekendColors.saturday,
                              zIndex: 1,
                            }}
                          />
                        );
                      })}

                      {phaseBar && phaseBar.width > 0 && (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 rounded-[6px] flex items-center px-3 gap-2 overflow-hidden cursor-pointer z-10"
                          style={{ left: Math.max(0, phaseBar.left) + 2, width: Math.max(0, phaseBar.width - 4), background: p.color, height: 26, border: "1px solid rgba(255,255,255,0.22)" }}
                        >
                          <span className="text-white/90 text-xs font-semibold uppercase whitespace-nowrap truncate flex-1">{p.name}</span>
                          <span className="text-white/70 text-[10px] font-medium whitespace-nowrap flex-shrink-0">{phaseBar.dayCount} Days</span>
                        </div>
                      )}
                    </div>

                    {/* Category rows */}
                    {!isCollapsed && p.categories.map((cat, catIdx) => {
                      const catEvents = events.filter((e) => e.phase === p.phaseKey && e.category === cat);
                      const sortedCatEvents = catEvents
                        .slice()
                        .sort((a, b) => a.startDate.localeCompare(b.startDate));
                      const laneEndDates: Date[] = [];
                      const laneByEventId: Record<string, number> = {};
                      sortedCatEvents.forEach((ev) => {
                        const evStart = parseISO(ev.startDate);
                        const evEnd = parseISO(ev.endDate);
                        let lane = laneEndDates.findIndex((end) => evStart > end);
                        if (lane === -1) {
                          lane = laneEndDates.length;
                          laneEndDates.push(evEnd);
                        } else {
                          laneEndDates[lane] = evEnd;
                        }
                        laneByEventId[ev.id] = lane;
                      });
                      const EVENT_HEIGHT = 20;
                      const EVENT_GAP = 4;
                      const ROW_VERTICAL_PADDING = 4;
                      const dynamicRowHeight = getCategoryRowHeight(p.phaseKey, cat);
                      return (
                        <div
                          key={cat}
                          className="relative border-b"
                          style={{
                            height: dynamicRowHeight,
                            background: "transparent",
                            zIndex: 5,
                            borderBottomWidth: "1.5px",
                            borderBottomColor: "#F4F6F8",
                          }}
                          data-row-phase={p.phaseKey}
                          data-row-category={cat}
                        >
                          {/* Weekend backgrounds for category row */}
                          {days.map((d, i) => {
                            const weekend = d.getDay() === 0 || d.getDay() === 6;
                            const isSunday = d.getDay() === 0;
                            if (!weekend) return null;
                            return (
                              <div
                                key={`weekend-cat-${p.key}-${cat}-${i}`}
                                className="absolute top-0 bottom-0 pointer-events-none"
                                style={{
                                  left: i * dayWidth,
                                  width: dayWidth,
                                  background: isSunday ? weekendColors.sunday : weekendColors.saturday,
                                  zIndex: 1,
                                }}
                              />
                            );
                          })}

                          {sortedCatEvents.map((ev) => {
                            const { left, width } = getEventBar(ev);
                            if (width <= 0) return null;
                            const dayCount = differenceInDays(parseISO(ev.endDate), parseISO(ev.startDate)) + 1;
                            const lane = laneByEventId[ev.id] ?? 0;
                            const laneTop = ROW_VERTICAL_PADDING + lane * (EVENT_HEIGHT + EVENT_GAP);
                            return (
                              <div
                                key={ev.id}
                                className="absolute rounded-[4px] flex items-center px-2.5 gap-1.5 cursor-pointer overflow-visible group z-10"
                                style={{ top: laneTop, left: Math.max(0, left) + 2, width: Math.max(0, width - 4), height: EVENT_HEIGHT, background: "#E8EDFF", border: "1px solid #7C8CFF", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.45)" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!dragRef.current?.moved) setSelectedEvent(ev);
                                }}
                                onMouseDown={(e) => startDragMove(e, ev)}
                              >
                                <div data-resize-handle="true" className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize z-10" onMouseDown={(e) => startResize(e, ev, "left")} onClick={(e) => e.stopPropagation()} />
                                <span className="text-xs font-medium truncate flex-1 select-none" style={{ color: "#3730A3" }}>{ev.name}</span>
                                <span className="text-[10px] font-medium flex-shrink-0 select-none text-[#818CF8]">{dayCount}d</span>
                                <div data-resize-handle="true" className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize z-10" onMouseDown={(e) => startResize(e, ev, "right")} onClick={(e) => e.stopPropagation()} />
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Dialogs ── */}
      {showCreateEvent && (
        <CreateEventDialog
          open
          onClose={() => setShowCreateEvent(false)}
          onSave={handleSaveNewEvent}
          timelineName={activeTimeline?.name}
          phases={activeTimeline?.phases ?? []}
          onOpenStripboard={() => router.push("/schedule/strip-board")}
          onSaveAndOpenStripboard={handleSaveAndOpenStripboard}
        />
      )}

      {editingEvent && (
        <CreateEventDialog
          open
          onClose={() => setEditingEvent(null)}
          onSave={handleSaveEditEvent}
          onDelete={handleDeleteEvent}
          initial={editingEvent}
          timelineName={activeTimeline?.name}
          phases={activeTimeline?.phases ?? []}
        />
      )}

      {selectedEvent && !editingEvent && (
        <EventDetailDialog
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={handleEditFromDetail}
        />
      )}

      {showNewTimeline && (
        <NewTimelineDialog
          open
          onClose={() => setShowNewTimeline(false)}
          onCreate={handleNewTimeline}
        />
      )}

      {/* Timeline selector click-outside */}
      {showTimelineDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setShowTimelineDropdown(false)} />
      )}

      {/* {phaseMenu && (
        <div
          data-phase-menu
          className="fixed z-50 w-52 rounded-xl border border-[#E5E7EB] bg-white shadow-[0_10px_25px_rgba(15,23,42,0.16)] py-1"
          style={{ left: phaseMenu.x, top: phaseMenu.y }}
        >
          {(() => {
            const phase = phasesToRender.find((p) => p.key === phaseMenu.key);
            if (!phase) return null;
            return (
              <>
                <button
                  onClick={() => handlePhaseAction("rename", phase.name)}
                  className="w-full px-3 py-2 text-left text-sm text-[#475569] hover:bg-[#F8FAFC] flex items-center gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Rename Phase
                </button>
                <button
                  onClick={() => handlePhaseAction("addCategory", phase.name)}
                  className="w-full px-3 py-2 text-left text-sm text-[#475569] hover:bg-[#F8FAFC] flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Category
                </button>
                <button
                  onClick={() => handlePhaseAction("delete", phase.name)}
                  className="w-full px-3 py-2 text-left text-sm text-[#EF4444] hover:bg-[#FEF2F2] flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Phase
                </button>
              </>
            );
          })()}
        </div>
      )} */}
    </div>
  );
}
