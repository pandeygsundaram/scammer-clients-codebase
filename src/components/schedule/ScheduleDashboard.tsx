"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  addDays, differenceInDays, format, parseISO, startOfDay, isToday,
} from "date-fns";
import {
  ChevronDown, ChevronRight, Plus, Search, ChevronLeft, LayoutGrid, Check,
} from "lucide-react";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import {
  PHASES, ROW_HEIGHT, HEADER_HEIGHT, VIEW_DAY_WIDTH, VIEW_TOTAL_DAYS,
} from "./scheduleConstants";
import type { PhaseKey, ScheduleEvent, ViewMode } from "./scheduleTypes";

import CreateEventDialog from "./CreateEventDialog";
import EventDetailDialog from "./EventDetailDialog";
import NewTimelineDialog from "./NewTimelineDialog";

const PHASE_PALETTE = [
  { color: "#4f46e5", bg: "#eef2ff" },
  { color: "#3b82f6", bg: "#eff6ff" },
  { color: "#10b981", bg: "#f0fdf4" },
  { color: "#f59e0b", bg: "#fffbeb" },
  { color: "#8b5cf6", bg: "#f5f3ff" },
  { color: "#ef4444", bg: "#fef2f2" },
  { color: "#ec4899", bg: "#fdf4ff" },
  { color: "#f97316", bg: "#fff7ed" },
];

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

  // drag-resize state
  const resizeRef = useRef<{
    eventId: string;
    side: "left" | "right";
    startX: number;
    originalDate: string;
  } | null>(null);

  // scroll sync refs
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const dateHeaderRef = useRef<HTMLDivElement>(null);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);

  const dayWidth = VIEW_DAY_WIDTH[viewMode];
  const totalDays = VIEW_TOTAL_DAYS[viewMode];
  const days = Array.from({ length: totalDays }, (_, i) => addDays(ganttStart, i));
  const totalWidth = totalDays * dayWidth;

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

  // Week view: group into chunks of 7
  const weekGroups: { label: string; sublabel: string; count: number; hasToday: boolean }[] = [];
  if (viewMode === "Week") {
    for (let i = 0; i < days.length; i += 7) {
      const chunk = days.slice(i, Math.min(i + 7, days.length));
      weekGroups.push({
        label: `Week ${weekGroups.length + 1}`,
        sublabel: format(chunk[0], "MMM d"),
        count: chunk.length,
        hasToday: chunk.some((d) => isToday(d)),
      });
    }
  }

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
      resizeRef.current = null;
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
    const phaseEvents = events.filter((e) => e.phase === phase);
    if (!phaseEvents.length) return null;
    const starts = phaseEvents.map((e) => parseISO(e.startDate).getTime());
    const ends = phaseEvents.map((e) => parseISO(e.endDate).getTime());
    const minStart = new Date(Math.min(...starts));
    const maxEnd = new Date(Math.max(...ends));
    const left = differenceInDays(startOfDay(minStart), startOfDay(ganttStart)) * dayWidth;
    const width = (differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1) * dayWidth;
    const dayCount = differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1;
    return { left, width, dayCount };
  }

  const apiPhases = activeTimeline?.phases ?? [];

  const phasesToRender = [...apiPhases]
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

  const phaseEventCount = (phaseKey: PhaseKey) => events.filter((e) => e.phase === phaseKey).length;
  const catEventCount = (phaseKey: PhaseKey, cat: string) =>
    events.filter((e) => e.phase === phaseKey && e.category === cat).length;

  function handleSaveNewEvent(ev: Omit<ScheduleEvent, "id">) {
    if (activeTimelineId) saveEvent(ev, activeTimelineId);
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
                <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden">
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
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            {(["Day", "Week", "Month", "Year"] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`px-3 py-1.5 text-sm font-medium transition cursor-pointer ${viewMode === v ? "bg-blue-500 text-white" : "text-gray-600 hover:bg-gray-50"}`}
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
                    className="flex items-center gap-2 px-3 cursor-pointer hover:bg-gray-50 border-b border-gray-50 select-none"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => togglePhase(p.key)}
                  >
                    {isCollapsed
                      ? <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      : <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    }
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">{p.name}</span>
                    {count > 0 && (
                      <span className="ml-auto text-xs font-semibold text-gray-400">{count}</span>
                    )}
                  </div>
                  {!isCollapsed && p.categories.map((cat) => {
                    const cnt = catEventCount(p.phaseKey, cat);
                    return (
                      <div
                        key={cat}
                        className="flex items-center gap-2 pl-8 pr-3 border-b border-gray-50 hover:bg-gray-50"
                        style={{ height: ROW_HEIGHT }}
                      >
                        <span className="text-xs text-gray-600 flex-1 truncate">{cat}</span>
                        {cnt > 0 && (
                          <span className="text-[10px] font-semibold text-gray-400">{cnt}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Bottom padding */}
            <div style={{ height: 40 }} />
          </div>
        </div>

        {/* ── Right gantt area ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Date header — scrolls horizontally in sync with gantt rows */}
          <div
            ref={dateHeaderRef}
            className="bg-white border-b border-gray-100 overflow-x-hidden flex-shrink-0"
            style={{ height: HEADER_HEIGHT, scrollbarWidth: "none" }}
          >
            <div style={{ width: totalWidth, minWidth: totalWidth }}>
              {/* Top row */}
              <div className="flex border-b border-gray-100">
                {(viewMode === "Month" || viewMode === "Year"
                  ? yearGroups.map((g) => ({ label: g.label, width: g.count * dayWidth }))
                  : monthGroups.map((g) => ({ label: g.label, width: g.count * dayWidth }))
                ).map((g, i) => (
                  <div key={i} className="border-r border-gray-100 px-3 py-1.5 flex-shrink-0 flex items-center" style={{ width: g.width }}>
                    <span className="text-xs font-semibold text-gray-600 truncate">{g.label}</span>
                  </div>
                ))}
              </div>
              {/* Bottom row */}
              <div className="flex">
                {viewMode === "Day" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div key={i} className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-50 py-1 ${todayDay ? "bg-blue-50" : weekend ? "bg-gray-50/60" : ""}`} style={{ width: dayWidth }}>
                      <span className={`text-[9px] font-medium ${todayDay ? "text-blue-500" : "text-gray-400"}`}>{format(d, "EEE")}</span>
                      <span className={`text-xs font-bold ${todayDay ? "text-blue-600" : weekend ? "text-gray-400" : "text-gray-600"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Week" && weekGroups.map((g, i) => (
                  <div key={i} className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-50 py-1 ${g.hasToday ? "bg-blue-50" : ""}`} style={{ width: g.count * dayWidth }}>
                    <span className={`text-xs font-bold ${g.hasToday ? "text-blue-600" : "text-gray-700"}`}>{g.label}</span>
                    <span className={`text-[9px] font-medium ${g.hasToday ? "text-blue-400" : "text-gray-400"}`}>{g.sublabel}</span>
                  </div>
                ))}
                {(viewMode === "Month" || viewMode === "Year") && monthGroups.map((g, i) => (
                  <div key={i} className="flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-50 py-1" style={{ width: g.count * dayWidth }}>
                    <span className="text-xs font-bold text-gray-700 truncate px-1">
                      {viewMode === "Month" ? g.label.split(" ")[0] : g.label.split(" ")[0].slice(0, 3)}
                    </span>
                  </div>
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
            <div style={{ width: totalWidth, minWidth: totalWidth, position: "relative" }}>
              {/* Weekend column shading */}
              {days.map((d, i) => {
                const weekend = d.getDay() === 0 || d.getDay() === 6;
                if (!weekend) return null;
                return (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 bg-gray-50/70 pointer-events-none"
                    style={{ left: i * dayWidth, width: dayWidth }}
                  />
                );
              })}

              {/* Today vertical line */}
              {todayOffset >= 0 && todayOffset <= totalWidth && (
                <div
                  className="absolute top-0 bottom-0 pointer-events-none z-10"
                  style={{ left: todayOffset + dayWidth / 2, width: 2, background: "#f97316" }}
                />
              )}

              {/* Phase + category rows */}
              {phasesToRender.map((p) => {
                const isCollapsed = collapsedPhases.has(p.key);
                const phaseBar = getPhaseBar(p.phaseKey);

                return (
                  <div key={p.key}>
                    <div
                      className="relative border-b border-gray-100"
                      style={{ height: ROW_HEIGHT, background: p.bg }}
                    >
                      {phaseBar && phaseBar.width > 0 && (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 rounded-lg flex items-center px-3 gap-2 overflow-hidden cursor-pointer hover:opacity-90 transition"
                          style={{ left: Math.max(0, phaseBar.left), width: phaseBar.width, background: p.color, height: 28 }}
                        >
                          <span className="text-white text-xs font-bold uppercase whitespace-nowrap truncate flex-1">{p.name}</span>
                          <span className="text-white/80 text-[10px] font-semibold whitespace-nowrap flex-shrink-0">{phaseBar.dayCount} Days</span>
                        </div>
                      )}
                    </div>
                    {!isCollapsed && p.categories.map((cat) => {
                      const catEvents = events.filter((e) => e.phase === p.phaseKey && e.category === cat);
                      return (
                        <div key={cat} className="relative border-b border-gray-100 bg-white hover:bg-gray-50/50" style={{ height: ROW_HEIGHT }}>
                          {catEvents.map((ev) => {
                            const { left, width } = getEventBar(ev);
                            if (width <= 0) return null;
                            const dayCount = differenceInDays(parseISO(ev.endDate), parseISO(ev.startDate)) + 1;
                            return (
                              <div
                                key={ev.id}
                                className="absolute top-1/2 -translate-y-1/2 rounded-lg flex items-center px-2 gap-1.5 cursor-pointer hover:opacity-90 transition overflow-visible group"
                                style={{ left: Math.max(0, left), width, height: 28, background: `${p.color}22`, border: `1.5px solid ${p.color}55` }}
                                onClick={(e) => { e.stopPropagation(); setSelectedEvent(ev); }}
                              >
                                <div className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize z-10 rounded-l-lg hover:bg-black/10" onMouseDown={(e) => startResize(e, ev, "left")} onClick={(e) => e.stopPropagation()} />
                                <span className="text-xs font-semibold truncate flex-1 select-none" style={{ color: p.color }}>{ev.name}</span>
                                <span className="text-[10px] font-semibold flex-shrink-0 select-none" style={{ color: `${p.color}cc` }}>{dayCount}d</span>
                                <div className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize z-10 rounded-r-lg hover:bg-black/10" onMouseDown={(e) => startResize(e, ev, "right")} onClick={(e) => e.stopPropagation()} />
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Bottom padding */}
              <div style={{ height: 40 }} />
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
    </div>
  );
}
