"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  addDays, differenceInDays, format, parseISO, startOfDay, isToday,
} from "date-fns";
import {
  ChevronDown, ChevronRight, Plus, Search, ChevronLeft, LayoutGrid, Check,
} from "lucide-react";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import {
  PHASES, PHASE_CATEGORIES, PHASE_COLORS, PHASE_BG,
  ROW_HEIGHT, HEADER_HEIGHT, VIEW_DAY_WIDTH, VIEW_TOTAL_DAYS,
} from "./scheduleConstants";
import type { PhaseKey, ScheduleEvent, ViewMode } from "./scheduleTypes";
import CreateEventDialog from "./CreateEventDialog";
import EventDetailDialog from "./EventDetailDialog";
import NewTimelineDialog from "./NewTimelineDialog";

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
  const { selectedMovie } = useAuditionStore();
  const movieId = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  // On mount: fetch timelines (skips if already loaded for same movie thanks to currentMovieId guard).
  // Then always re-fetch events for the active timeline — events are never persisted.
  useEffect(() => {
    if (!movieId) return;
    fetchTimelines(movieId).then(() => {
      const { activeTimelineId } = useScheduleStore.getState();
      // fetchTimelines loads timeline detail (phases + events) on fresh load.
      // On refresh, the guard skips the API call so we must fetch detail here.
      if (activeTimelineId) fetchTimelineDetail(activeTimelineId);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // view state
  const [viewMode, setViewMode] = useState<ViewMode>("Week");
  const [ganttStart, setGanttStart] = useState<Date>(ganttStartDefault);
  const [collapsedPhases, setCollapsedPhases] = useState<Set<PhaseKey>>(new Set());
  const [filterText, setFilterText] = useState("");

  // dialogs
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showNewTimeline, setShowNewTimeline] = useState(false);
  const [showTimelineDropdown, setShowTimelineDropdown] = useState(false);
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

  function togglePhase(phase: PhaseKey) {
    setCollapsedPhases((s) => {
      const n = new Set(s);
      n.has(phase) ? n.delete(phase) : n.add(phase);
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

  // Use API phases/categories for the active timeline if available,
  // otherwise fall back to hardcoded constants
  const apiPhases = activeTimeline?.phases ?? [];

  const filteredCategories = (phase: PhaseKey): string[] => {
    // Try to find matching phase from API data first
    const apiPhase = apiPhases.find(
      (p) => p.name.toLowerCase() === phase.toLowerCase()
    );
    const cats: string[] = apiPhase
      ? apiPhase.categories.map((c) => c.name)
      : PHASE_CATEGORIES[phase];
    if (!filterText.trim()) return cats;
    return cats.filter((c) => c.toLowerCase().includes(filterText.toLowerCase()));
  };

  const phaseEventCount = (phase: PhaseKey) => events.filter((e) => e.phase === phase).length;
  const catEventCount = (phase: PhaseKey, cat: string) =>
    events.filter((e) => e.phase === phase && e.category === cat).length;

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
            {showTimelineDropdown && timelines.length > 0 && (
              <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-50 py-2 overflow-hidden">
                <p className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Timelines</p>
                {timelines.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTimeline(t.id); setShowTimelineDropdown(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 transition cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
                    <span className="text-sm text-gray-700 flex-1 text-left">{t.name}</span>
                    {t.id === activeTimelineId && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                ))}
              </div>
            )}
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
            {PHASES.map((phase) => {
              const cats = filteredCategories(phase);
              const isCollapsed = collapsedPhases.has(phase);
              const count = phaseEventCount(phase);
              const phaseColor = PHASE_COLORS[phase];

              return (
                <div key={phase}>
                  {/* Phase header row */}
                  <div
                    className="flex items-center gap-2 px-3 cursor-pointer hover:bg-gray-50 border-b border-gray-50 select-none"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => togglePhase(phase)}
                  >
                    {isCollapsed
                      ? <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      : <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    }
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: phaseColor }} />
                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">{phase}</span>
                    {count > 0 && (
                      <span className="ml-auto text-xs font-semibold text-gray-400">{count}</span>
                    )}
                  </div>

                  {/* Category rows */}
                  {!isCollapsed && cats.map((cat) => {
                    const cnt = catEventCount(phase, cat);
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
              {/* Month row */}
              <div className="flex border-b border-gray-100">
                {monthGroups.map((g) => (
                  <div
                    key={g.label + g.start}
                    className="border-r border-gray-100 px-3 py-1.5 flex-shrink-0"
                    style={{ width: g.count * dayWidth }}
                  >
                    <span className="text-xs font-semibold text-gray-600">{g.label}</span>
                  </div>
                ))}
              </div>
              {/* Day row */}
              <div className="flex">
                {days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-50 py-1 ${todayDay ? "bg-blue-50" : weekend ? "bg-gray-50/60" : ""}`}
                      style={{ width: dayWidth }}
                    >
                      <span className={`text-[9px] font-medium ${todayDay ? "text-blue-500" : "text-gray-400"}`}>
                        {format(d, "EEE")}
                      </span>
                      <span className={`text-xs font-bold ${todayDay ? "text-blue-600" : weekend ? "text-gray-400" : "text-gray-600"}`}>
                        {format(d, "d")}
                      </span>
                    </div>
                  );
                })}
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
              {PHASES.map((phase) => {
                const cats = filteredCategories(phase);
                const isCollapsed = collapsedPhases.has(phase);
                const phaseColor = PHASE_COLORS[phase];
                const phaseBg = PHASE_BG[phase];
                const phaseBar = getPhaseBar(phase);

                return (
                  <div key={phase}>
                    {/* Phase header row */}
                    <div
                      className="relative border-b border-gray-100"
                      style={{ height: ROW_HEIGHT, background: phaseBg }}
                    >
                      {phaseBar && phaseBar.width > 0 && (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 rounded-lg flex items-center px-3 gap-2 overflow-hidden cursor-pointer hover:opacity-90 transition"
                          style={{
                            left: Math.max(0, phaseBar.left),
                            width: phaseBar.width,
                            background: phaseColor,
                            height: 28,
                          }}
                        >
                          <span className="text-white text-xs font-bold uppercase whitespace-nowrap truncate flex-1">
                            {phase}
                          </span>
                          <span className="text-white/80 text-[10px] font-semibold whitespace-nowrap flex-shrink-0">
                            {phaseBar.dayCount} Days
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Category rows */}
                    {!isCollapsed && cats.map((cat) => {
                      const catEvents = events.filter((e) => e.phase === phase && e.category === cat);
                      return (
                        <div
                          key={cat}
                          className="relative border-b border-gray-100 bg-white hover:bg-gray-50/50"
                          style={{ height: ROW_HEIGHT }}
                        >
                          {catEvents.map((ev) => {
                            const { left, width } = getEventBar(ev);
                            if (width <= 0) return null;
                            const dayCount = differenceInDays(parseISO(ev.endDate), parseISO(ev.startDate)) + 1;
                            return (
                              <div
                                key={ev.id}
                                className="absolute top-1/2 -translate-y-1/2 rounded-lg flex items-center px-2 gap-1.5 cursor-pointer hover:opacity-90 transition overflow-visible group"
                                style={{
                                  left: Math.max(0, left),
                                  width,
                                  height: 28,
                                  background: `${phaseColor}22`,
                                  border: `1.5px solid ${phaseColor}55`,
                                }}
                                onClick={(e) => { e.stopPropagation(); setSelectedEvent(ev); }}
                              >
                                {/* Left resize handle */}
                                <div
                                  className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize z-10 rounded-l-lg hover:bg-black/10"
                                  onMouseDown={(e) => startResize(e, ev, "left")}
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <span
                                  className="text-xs font-semibold truncate flex-1 select-none"
                                  style={{ color: phaseColor }}
                                >
                                  {ev.name}
                                </span>
                                <span
                                  className="text-[10px] font-semibold flex-shrink-0 select-none"
                                  style={{ color: `${phaseColor}cc` }}
                                >
                                  {dayCount}d
                                </span>
                                {/* Right resize handle */}
                                <div
                                  className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize z-10 rounded-r-lg hover:bg-black/10"
                                  onMouseDown={(e) => startResize(e, ev, "right")}
                                  onClick={(e) => e.stopPropagation()}
                                />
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
