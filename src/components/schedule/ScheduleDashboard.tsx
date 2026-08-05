"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  addDays, differenceInDays, format, parseISO, startOfDay, isToday,
} from "date-fns";
import {
  ChevronDown, ChevronRight, Plus, Search, ChevronLeft, LayoutGrid, Check, MoreHorizontal, Pencil, Trash2,
} from "lucide-react";
import { useScheduleStore } from "@/store/useScheduleStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import {
  PHASES, ROW_HEIGHT, HEADER_HEIGHT, VIEW_DAY_WIDTH, VIEW_TOTAL_DAYS,
} from "./scheduleConstants";
import type { ApiPhase, PhaseKey, ScheduleEvent, ViewMode } from "./scheduleTypes";

import CreateEventDialog from "./CreateEventDialog";
import EventDetailDialog from "./EventDetailDialog";
import NewTimelineDialog from "./NewTimelineDialog";

const PHASE_PALETTE = [
  { color: "#5B5CE6", bg: "#E9ECFF" },
  { color: "#2F7BEA", bg: "#EAF2FF" },
  { color: "#1FAE5B", bg: "#EAF9F0" },
  { color: "#EA7A1B", bg: "#FFF3E8" },
  { color: "#914FE3", bg: "#F4ECFF" },
  { color: "#E04B3F", bg: "#FFEDEC" },
  { color: "#D9489C", bg: "#FDEBFA" },
  { color: "#C45117", bg: "#FFF1E8" },
];

// Phase-specific weekend colors: { phaseNameOrKey: { saturday, sunday } }
const PHASE_WEEKEND_COLORS: Record<string, { saturday: string; sunday: string }> = {
  "Development": { saturday: "#E7ECF9", sunday: "#E1E8F7" },
  "Pre-Production": { saturday: "#E6EEFA", sunday: "#E1EAF8" },
  "Production": { saturday: "#E7F4EC", sunday: "#E1F0E7" },
  "Post-Production": { saturday: "#EFE8F9", sunday: "#EAE2F7" },
  "Censor & Upload": { saturday: "#F8ECE3", sunday: "#F5E7DD" },
  "Marketing": { saturday: "#F8E7F1", sunday: "#F5E2EE" },
  "Release": { saturday: "#F8E6E6", sunday: "#F5E0E0" },
};

function normalizePhaseKey(name: string): PhaseKey {
  const found = PHASES.find((p) => p.toLowerCase() === (name ?? "").toLowerCase());
  return (found ?? name) as PhaseKey;
}

function phaseSortRank(phase: ApiPhase): number {
  return phase.order_index ?? 0;
}

const LEFT_COL_WIDTH = 248;

// Centers "today" at the midpoint of the rendered range (index totalDays/2) so
// it always lands in the middle of the full scrollable width, regardless of
// view mode — Day/Week/Month/Year each render a different totalDays span.
function ganttStartDefault(totalDays: number = VIEW_TOTAL_DAYS.Week) {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() - Math.floor(totalDays / 2));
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
    timelines, events, activeTimelineId,
    updateEvent, createTimeline, setActiveTimeline, fetchTimelines,
    saveEvent, updateEventApi, deleteEventApi, fetchEventDetail, fetchTimelineDetail,
    createPhase, renamePhase, deletePhase,
    createCategory, renameCategory, deleteCategory,
  } = useScheduleStore();
  const router = useRouter();
  const movieId = useSelectedMovieId();

  // On mount: fetch timelines; the store resolves and fetches the active timeline detail.
  useEffect(() => {
    if (!movieId) return;
    fetchTimelines(movieId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // view state
  const [viewMode, setViewMode] = useState<ViewMode>("Week");
  const [ganttStart, setGanttStart] = useState<Date>(() => ganttStartDefault(VIEW_TOTAL_DAYS.Week));
  const [collapsedPhases, setCollapsedPhases] = useState<Set<string>>(new Set());
  const hasSeededCollapsedPhases = useRef(false);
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
  const [categoryMenu, setCategoryMenu] = useState<{ phaseKey: string; category: string; x: number; y: number } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);
  const [isAddingPhase, setIsAddingPhase] = useState(false);
  const [newPhaseName, setNewPhaseName] = useState("");
  const [addingCategoryPhase, setAddingCategoryPhase] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [localPhases, setLocalPhases] = useState<Array<{ id: string; name: string; categories: string[] }>>([]);
  const [localApiCategories, setLocalApiCategories] = useState<Record<string, string[]>>({});
  const [renamingPhaseKey, setRenamingPhaseKey] = useState<string | null>(null);
  const [renamingPhaseValue, setRenamingPhaseValue] = useState("");
  const [renamingCatKey, setRenamingCatKey] = useState<{ phaseKey: string; category: string } | null>(null);
  const [renamingCatValue, setRenamingCatValue] = useState("");
  const [createEventPreset, setCreateEventPreset] = useState<{ phase: PhaseKey; category: string } | null>(null);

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
      const target = e.target as HTMLElement;
      if (phaseMenu && !target.closest("[data-phase-menu]") && !target.closest("[data-phase-menu-trigger]")) {
        setPhaseMenu(null);
      }
      if (categoryMenu && !target.closest("[data-category-menu]") && !target.closest("[data-category-menu-trigger]")) {
        setCategoryMenu(null);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [phaseMenu, categoryMenu]);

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
  const phaseSubmitRef = useRef(false);
  const isSyncingLeft = useRef(false);
  const isSyncingRight = useRef(false);

  const dayWidth = viewMode === "Day" ? 58 : VIEW_DAY_WIDTH[viewMode];
  const totalDays = VIEW_TOTAL_DAYS[viewMode];
  const days = Array.from({ length: totalDays }, (_, i) => addDays(ganttStart, i));
  const totalWidth = totalDays * dayWidth;
  const timelineHeaderHeight = "auto";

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
  const todayLineOffset = todayOffset + dayWidth / 2;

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
  // ganttStartDefault always puts "today" at the midpoint of the rendered
  // range, so centering the scroll containers on the midpoint of the full
  // width brings today into view in the middle of the visible viewport.
  function centerGanttScroll() {
    requestAnimationFrame(() => {
      const center = (el: HTMLDivElement | null) => {
        if (!el) return;
        el.scrollLeft = Math.max(0, (totalWidth - el.clientWidth) / 2);
      };
      center(rightRef.current);
      center(dateHeaderRef.current);
    });
  }

  function goToToday() {
    setGanttStart(ganttStartDefault(totalDays));
    centerGanttScroll();
  }

  // Center on today by default when the schedule first loads, instead of
  // leaving the grid scrolled to its leftmost (default scrollLeft: 0) position.
  useEffect(() => {
    centerGanttScroll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePhaseAction(action: "rename" | "addCategory" | "delete", phaseName: string) {
    setPhaseMenu(null);
    const phase = phasesToRender.find((p) => p.name === phaseName);
    if (!phase) return;

    if (action === "rename") {
      setRenamingPhaseKey(phase.key);
      setRenamingPhaseValue(phase.name);
    }
    if (action === "addCategory") {
      handleAddCategory(phase.key);
    }
    if (action === "delete") {
      setDeleteConfirm({
        title: "Delete Phase",
        message: `Are you sure you want to delete "${phaseName}"? All events in this phase will also be removed.`,
        onConfirm: () => {
          if (activeTimelineId) deletePhase(phase.key, activeTimelineId);
          setDeleteConfirm(null);
        },
      });
    }
  }

  function handleAddPhase() {
    setIsAddingPhase(true);
    setNewPhaseName("");
  }

  async function submitNewPhase() {
    if (phaseSubmitRef.current) return;
    const name = newPhaseName.trim();
    if (!name) {
      setIsAddingPhase(false);
      return;
    }
    phaseSubmitRef.current = true;
    setIsAddingPhase(false);
    setNewPhaseName("");

    try {
      if (activeTimelineId) {
        await createPhase(activeTimelineId, name);
      } else {
        const tempId = `local-phase-${Date.now()}`;
        setLocalPhases((prev) => [...prev, { id: tempId, name, categories: [] }]);
        setCollapsedPhases((prev) => {
          const next = new Set(prev);
          next.delete(tempId);
          return next;
        });
      }
    } finally {
      phaseSubmitRef.current = false;
    }
  }

  function handleAddCategory(phaseKey: string) {
    setAddingCategoryPhase(phaseKey);
    setNewCategoryName("");
    setCollapsedPhases((prev) => {
      const next = new Set(prev);
      next.delete(phaseKey);
      return next;
    });
  }

  async function submitNewCategory(phaseKey: string) {
    const name = newCategoryName.trim();
    if (!name) {
      setAddingCategoryPhase(null);
      return;
    }

    const isLocalPhase = phaseKey.startsWith("local-phase-");

    // For local (unsaved) phases keep it purely local
    if (isLocalPhase) {
      setLocalPhases((prev) =>
        prev.map((phase) =>
          phase.id === phaseKey && !phase.categories.some((cat) => cat.toLowerCase() === name.toLowerCase())
            ? { ...phase, categories: [...phase.categories, name] }
            : phase
        )
      );
      setAddingCategoryPhase(null);
      setNewCategoryName("");
      return;
    }

    // Optimistic: show it immediately under the API phase
    setLocalApiCategories((prev) => {
      const existing = prev[phaseKey] ?? [];
      if (existing.some((cat) => cat.toLowerCase() === name.toLowerCase())) return prev;
      return { ...prev, [phaseKey]: [...existing, name] };
    });
    setAddingCategoryPhase(null);
    setNewCategoryName("");

    // Persist to API — phaseKey IS the real UUID for API phases
    const result = await createCategory(phaseKey, name);
    // On success, remove from localApiCategories — fetchTimelineDetail surfaces the real one
    if (result) {
      setLocalApiCategories((prev) => {
        const updated = (prev[phaseKey] ?? []).filter((c) => c.toLowerCase() !== name.toLowerCase());
        return { ...prev, [phaseKey]: updated };
      });
    }
  }

  function handleCategoryAction(action: "rename" | "addEvent" | "delete", phaseName: string, category: string) {
    setCategoryMenu(null);
    const phase = phasesToRender.find((p) => p.name === phaseName);

    if (action === "rename") {
      if (!phase) return;
      setRenamingCatKey({ phaseKey: phase.key, category });
      setRenamingCatValue(category);
    }
    if (action === "addEvent") {
      const phase = phasesToRender.find((p) => p.name === phaseName);
      setCreateEventPreset(phase ? { phase: phase.phaseKey, category } : null);
      setShowCreateEvent(true);
    }
    if (action === "delete") {
      if (!phase) return;
      const activeTimeline = timelines.find((t) => t.id === activeTimelineId);
      const apiPhase = activeTimeline?.phases?.find((p) => p.id === phase.key);
      const apiCat = apiPhase?.categories.find((c) => c.name.toLowerCase() === category.toLowerCase());
      setDeleteConfirm({
        title: "Delete Category",
        message: `Are you sure you want to delete "${category}"? Events in this category will also be removed.`,
        onConfirm: () => {
          if (apiCat) deleteCategory(apiCat.id, phase.key);
          else setLocalApiCategories((prev) => ({
            ...prev,
            [phase.key]: (prev[phase.key] ?? []).filter((c) => c !== category),
          }));
          setDeleteConfirm(null);
        },
      });
    }
  }

  function submitRenamePhase() {
    const name = renamingPhaseValue.trim();
    if (name && renamingPhaseKey) renamePhase(renamingPhaseKey, name);
    setRenamingPhaseKey(null);
    setRenamingPhaseValue("");
  }

  function submitRenameCategory() {
    const name = renamingCatValue.trim();
    if (!name || !renamingCatKey) { setRenamingCatKey(null); return; }
    const activeTimeline = timelines.find((t) => t.id === activeTimelineId);
    const apiPhase = activeTimeline?.phases?.find((p) => p.id === renamingCatKey.phaseKey);
    const apiCat = apiPhase?.categories.find((c) => c.name.toLowerCase() === renamingCatKey.category.toLowerCase());
    if (apiCat) renameCategory(apiCat.id, renamingCatKey.phaseKey, name);
    setRenamingCatKey(null);
    setRenamingCatValue("");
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
          apiUpdate(id, rest, { includeDetails: false });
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
      if (d && d.moved) {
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
            }, { includeDetails: false });
          }
        } else {
          updateEvent(d.eventId, { phase: d.originalPhase, category: d.originalCategory });
          if (fresh) {
            updateEventApi(d.eventId, {
              ...fresh,
              phase: d.originalPhase,
              category: d.originalCategory,
            }, { includeDetails: false });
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

  function getPhaseBar(phaseId: string, phaseKey: PhaseKey) {
    const phaseEvents = events.filter((e) => (e.phaseId ? e.phaseId === phaseId : e.phase === phaseKey));
    if (!phaseEvents.length) return null;

    const starts = phaseEvents.map((e) => e.startDate).sort();
    const ends = phaseEvents.map((e) => e.endDate).sort();
    const minStart = parseISO(starts[0]);
    const maxEnd = parseISO(ends[ends.length - 1]);

    const left = differenceInDays(startOfDay(minStart), startOfDay(ganttStart)) * dayWidth;
    const width = (differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1) * dayWidth;
    const dayCount = differenceInDays(startOfDay(maxEnd), startOfDay(minStart)) + 1;
    return { left, width, dayCount };
  }

  const apiPhases = activeTimeline?.phases ?? [];

  // Default every phase to collapsed the first time the schedule loads phases
  // for a timeline, instead of landing with everything expanded. Only runs
  // once — afterwards the user's own expand/collapse choices are left alone.
  useEffect(() => {
    if (hasSeededCollapsedPhases.current || apiPhases.length === 0) return;
    hasSeededCollapsedPhases.current = true;
    setCollapsedPhases(new Set(apiPhases.map((p) => p.id)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiPhases.length]);

  const mappedApiPhases = [...apiPhases]
    .sort((a, b) => {
      const rankDiff = phaseSortRank(a) - phaseSortRank(b);
      if (rankDiff !== 0) return rankDiff;
      const orderDiff = (a.order_index ?? 0) - (b.order_index ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return a.name.localeCompare(b.name);
    })
    .map((p, i) => ({
      key: p.id,
      name: p.name,
      phaseKey: normalizePhaseKey(p.name),
      color: PHASE_PALETTE[i % PHASE_PALETTE.length].color,
      bg: PHASE_PALETTE[i % PHASE_PALETTE.length].bg,
      categories: (() => {
        const apiNames = [...p.categories]
          .map((category, index) => ({ category, index }))
          .sort((a, b) => {
            const orderDiff = (a.category.order_index ?? a.index) - (b.category.order_index ?? b.index);
            if (orderDiff !== 0) return orderDiff;
            return a.index - b.index;
          })
          .map(({ category }) => category)
          .map((c) => c.name);
        const apiNamesLower = new Set(apiNames.map((n) => n.toLowerCase()));
        const localOnly = (localApiCategories[p.id] ?? []).filter(
          (n) => !apiNamesLower.has(n.toLowerCase())
        );
        return [...apiNames, ...localOnly].filter(
          (c) => !filterText.trim() || c.toLowerCase().includes(filterText.toLowerCase())
        );
      })(),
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

  const phaseEventCount = (phaseId: string, phaseKey: PhaseKey) =>
    events.filter((e) => (e.phaseId ? e.phaseId === phaseId : e.phase === phaseKey)).length;
  const catEventCount = (phaseId: string, phaseKey: PhaseKey, cat: string) =>
    events.filter((e) => (e.phaseId ? e.phaseId === phaseId : e.phase === phaseKey) && e.category === cat).length;
  const getCategoryRowHeight = (phaseId: string, phaseKey: PhaseKey, cat: string) => {
    const sortedCatEvents = events
      .filter((e) => (e.phaseId ? e.phaseId === phaseId : e.phase === phaseKey) && e.category === cat)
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
    // Keep row height calculation in sync with actual rendered event height.
    const EVENT_HEIGHT = Math.round(ROW_HEIGHT * 0.8);
    const EVENT_GAP = 4;
    const ROW_VERTICAL_PADDING = 4;
    return Math.max(
      ROW_HEIGHT,
      ROW_VERTICAL_PADDING * 2 + laneCount * EVENT_HEIGHT + (laneCount - 1) * EVENT_GAP
    );
  };

  async function handleSaveNewEvent(ev: Omit<ScheduleEvent, "id">, files?: File[]) {
    if (!activeTimelineId) return;
    await saveEvent(ev, activeTimelineId, files);
    toast.success("Event created");
  }

  async function handleSaveAndOpenStripboard(ev: Omit<ScheduleEvent, "id">, files?: File[]) {
    if (!activeTimelineId) return;
    await saveEvent(ev, activeTimelineId, files);
    toast.success("Event created");
    // Just create the event and hand off to the stripboard welcome page — it already
    // fetches stripboards itself and auto-redirects to the dashboard if one exists,
    // or shows the create flow if it doesn't. No need to pre-create a board here.
    router.push("/schedule/strip-board");
  }

  async function handleSaveEditEvent(ev: Omit<ScheduleEvent, "id">, files?: File[]) {
    if (!editingEvent) return;
    const eventId = editingEvent.id;
    const optimisticEvent = { ...ev, id: eventId };
    setEditingEvent(null);
    setSelectedEvent(optimisticEvent);
    await updateEventApi(eventId, ev, files?.length ? { files } : undefined);
    // Don't re-fetch here — an immediate GET often returns stale tasks/members
    // before the server has processed the PATCH for nested resources.
    // The optimistic update (already applied in updateEventApi) is the source of truth.
    toast.success("Event updated");
  }

  async function handleDeleteEvent() {
    if (!editingEvent) return;
    await deleteEventApi(editingEvent.id);
    setEditingEvent(null);
    toast.success("Event deleted");
  }

  async function handleEditFromDetail() {
    if (!selectedEvent) return;
    const current = selectedEvent;
    setSelectedEvent(null);
    // Always refresh from the API before editing — never trust cached/localStorage
    // timeline data for phase/category resolution when the event gets saved.
    const detailPromise = fetchEventDetail(current.id);
    if (activeTimelineId) await fetchTimelineDetail(activeTimelineId);
    const detail = await detailPromise;
    setEditingEvent(detail ?? current);
  }

  async function handleNewTimeline(name: string, type: "scripted" | "blank", color: string) {
    await createTimeline(name, type === "scripted", movieId, color);
  }

  if (!mounted) {
    return (
      <div className="flex h-full min-h-0 flex-1 min-w-0 flex-col bg-[#F8FAFC] text-[#111827] overflow-hidden">
        <div className="flex flex-shrink-0 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 shadow-[0_1px_0_rgba(17,24,39,0.03)]">
          <div className="h-6 w-56 animate-pulse rounded-md bg-[#EEF2FF]" />
          <div className="h-6 w-64 animate-pulse rounded-md bg-[#F3F4F6]" />
        </div>
        <div className="flex flex-1 overflow-hidden">
          <div className="w-[260px] border-r border-[#E5E7EB] bg-white" />
          <div className="flex-1 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 min-w-0 flex-col bg-[#F5F6FA] overflow-hidden">
      {/* ── Sub-header toolbar ── */}
      <div className="bg-white border-b border-gray-100 px-4 max-[1280px]:px-3 py-2.5 min-h-[64px] max-[1280px]:min-h-[54px] max-[1280px]:py-1.5 flex items-center justify-between gap-4 max-[1280px]:gap-2 flex-shrink-0 flex-nowrap overflow-visible">
        {/* Left: Timeline Manager + action buttons */}
        <div className="flex items-center gap-2">
          <span className="text-sm max-[1280px]:text-[13px] font-medium text-gray-500 whitespace-nowrap">Timeline Manager</span>
          <div className="h-4 w-px bg-gray-300" />
          <button
            onClick={() => {
              setShowTimelineDropdown(false);
              setShowCreateEvent(true);
            }}
            className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm max-[1280px]:text-[13px] font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Event
          </button>
          <button
            onClick={() => {
              setShowTimelineDropdown(false);
              setShowNewTimeline(true);
            }}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm max-[1280px]:text-[13px] font-medium transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Timeline
          </button>
        </div>

        {/* Right: Timeline selector + view toggle + nav */}
        <div className="flex items-center gap-3 max-[1280px]:gap-1.5 flex-shrink-0">
          {/* Timeline selector */}
          <div className="relative" ref={timelineDropdownRef}>
            <button
              onClick={() => setShowTimelineDropdown((v) => !v)}
              className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-sm max-[1280px]:text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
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
                <div className="absolute top-full left-0 mt-2 z-[60] w-56 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg">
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
                className={`rounded-lg px-4 py-1.5 text-sm max-[1280px]:text-[13px] font-medium transition cursor-pointer ${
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
            <button onClick={goToToday} className="px-3 py-1 text-sm max-[1280px]:text-[13px] font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition cursor-pointer">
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
          className="bg-white border-r border-gray-200 flex flex-col flex-shrink-0"
          style={{ width: LEFT_COL_WIDTH }}
        >
          {/* Left header */}
          <div className="h-[28px] flex items-center gap-1.5 px-3 border-b border-gray-200/60 bg-[#FAFBFC] flex-shrink-0 overflow-hidden">
            <LayoutGrid className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap flex-shrink-0">Phase / Category</span>
            <button
              type="button"
              onClick={handleAddPhase}
              className="flex items-center justify-center rounded cursor-pointer transition-colors hover:bg-blue-100"
              style={{
                width: 77,
                height: 19,
                background: "#EFF6FF",
                borderRadius: 4,
                fontFamily: "Poppins, Inter, sans-serif",
                fontWeight: 700,
                fontSize: 10,
                lineHeight: "15px",
                color: "#155DFC",
                border: "none",
                flexShrink: 0,
              }}
            >
              + Add Phase
            </button>
          </div>
          <div className="h-[40px] flex items-center px-3 border-b border-gray-200/80 bg-[#FAFBFC] flex-shrink-0">
            <div className="h-[28px] flex items-center bg-white rounded-lg px-2 py-[4px] border border-gray-200 focus-within:border-gray-300 transition-all w-full shadow-sm">
              <Search className="w-3 h-3 text-gray-300 mr-1.5 flex-shrink-0" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter..."
                className="bg-transparent text-[12px] outline-none w-full placeholder-gray-400 text-gray-700"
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
              const count = phaseEventCount(p.key, p.phaseKey);

              return (
                <div key={p.key}>
                  <div
                    className="group flex items-center border-t-2 border-b border-gray-200 cursor-pointer select-none bg-[#F7F8FA]"
                    style={{ height: ROW_HEIGHT }}
                    onClick={() => togglePhase(p.key)}
                  >
                    <button className="flex-1 flex items-center gap-1.5 px-2.5 h-full hover:brightness-95 transition-colors text-left">
                    {isCollapsed
                      ? <ChevronRight className="w-3 h-3 shrink-0" style={{ color: p.color }} />
                      : <ChevronDown className="w-3 h-3 shrink-0" style={{ color: p.color }} />
                    }
                    <span className="w-[10px] h-[10px] rounded-sm shrink-0" style={{ background: p.color }} />
                    {renamingPhaseKey === p.key ? (
                      <input
                        autoFocus
                        type="text"
                        value={renamingPhaseValue}
                        onChange={(e) => setRenamingPhaseValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") submitRenamePhase();
                          if (e.key === "Escape") { setRenamingPhaseKey(null); setRenamingPhaseValue(""); }
                        }}
                        onBlur={submitRenamePhase}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 outline-none text-[12px] font-bold uppercase tracking-wide min-w-0 rounded px-1 border border-gray-300"
                        style={{ color: p.color, background: "#ffffff" }}
                      />
                    ) : (
                      <span className="uppercase tracking-wide truncate text-[12px] font-bold" style={{ color: p.color }}>{p.name}</span>
                    )}
                    {count > 0 && (
                      <span
                        className="text-[12px] px-[6px] py-[1px] rounded-full shrink-0 ml-auto font-semibold"
                        style={{ color: p.color, background: `${p.color}1F` }}
                      >
                        {count}
                      </span>
                    )}
                    </button>
                    <button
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
                      className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-200/50 rounded mr-1 transition-all cursor-pointer"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                  </div>
                  {!isCollapsed && p.categories.map((cat, catIdx) => {
                    const cnt = catEventCount(p.key, p.phaseKey, cat);
                    return (
                      <div
                        key={`${p.key}-${catIdx}-${cat}`}
                        className="group/cat relative flex items-center pl-8 border-b border-gray-200/80 bg-[#FAFBFC] cursor-pointer transition-all duration-200"
                        style={{ height: getCategoryRowHeight(p.key, p.phaseKey, cat) }}
                      >
                        <span
                          className="absolute left-0 top-0 h-full w-[2px] transition-all duration-200 group-hover:w-[3px]"
                          style={{ background: `${p.color}55` }}
                        />
                        <div className="flex-1 flex items-start justify-between gap-1.5 pl-3 pr-1 pt-3 min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {renamingCatKey?.phaseKey === p.key && renamingCatKey?.category === cat ? (
                              <input
                                autoFocus
                                type="text"
                                value={renamingCatValue}
                                onChange={(e) => setRenamingCatValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") submitRenameCategory();
                                  if (e.key === "Escape") { setRenamingCatKey(null); setRenamingCatValue(""); }
                                }}
                                onBlur={submitRenameCategory}
                                onClick={(e) => e.stopPropagation()}
                                className="flex-1 outline-none text-[12px] font-medium uppercase tracking-[0.03em] text-gray-600 min-w-0 rounded px-1 border border-gray-300"
                                style={{ background: "#ffffff" }}
                              />
                            ) : (
                              <span className="text-[12px] truncate text-gray-600 font-medium uppercase tracking-[0.03em]">{cat}</span>
                            )}
                            {cnt > 0 && (
                              <span
                                className="text-[12px] px-[6px] py-[1px] rounded-full shrink-0 font-semibold"
                                style={{ backgroundColor: `${p.color}15`, color: "#3730A3" }}
                              >
                                {cnt}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          data-category-menu-trigger
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setCategoryMenu({
                              phaseKey: p.key,
                              category: cat,
                              x: rect.right + 6,
                              y: rect.top + rect.height / 2,
                            });
                          }}
                          className="p-1 opacity-0 group-hover/cat:opacity-100 hover:bg-black/5 rounded transition-all cursor-pointer"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                      </div>
                    );
                  })}
                  {!isCollapsed && (
                    <div
                      className="flex items-center bg-gray-50/80"
                      style={{ height: 28, borderBottom: "2px dashed rgb(209, 213, 219)" }}
                    >
                      <div
                        className="w-[3px] h-full shrink-0"
                        style={{ backgroundColor: p.color, opacity: 0.25 }}
                      />
                      {addingCategoryPhase === p.key ? (
                        <div className="flex min-w-0 flex-1 items-center pl-1 pr-1">
                          <input
                            autoFocus
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitNewCategory(p.key);
                              if (e.key === "Escape") {
                                setAddingCategoryPhase(null);
                                setNewCategoryName("");
                              }
                            }}
                            onBlur={() => submitNewCategory(p.key)}
                            placeholder="Category name..."
                            className="h-[24px] min-w-0 flex-1 rounded border border-blue-300 bg-white px-1.5 text-[12px] font-medium text-gray-600 placeholder:text-gray-400 outline-none ring-1 ring-blue-200 focus:border-blue-400 focus:ring-blue-300"
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="flex h-full flex-1 items-center gap-1 pl-3 text-[12px] text-gray-400 hover:text-gray-600 transition-colors"
                          style={{ fontWeight: 500 }}
                          onClick={() => handleAddCategory(p.key)}
                        >
                          <Plus className="w-2.5 h-2.5" />
                          Add Category
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="px-0 py-0">
              {isAddingPhase ? (
                <div className="mx-2 my-1.5 flex h-9 w-[calc(100%-16px)] items-center gap-1.5 rounded-lg border border-blue-300 ring-1 ring-blue-200 px-2.5">
                  <Plus className="w-2.5 h-2.5 text-[#9CA3AF]" />
                  <input
                    autoFocus
                    type="text"
                    value={newPhaseName}
                    onChange={(e) => setNewPhaseName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        submitNewPhase();
                        e.currentTarget.blur();
                      }
                      if (e.key === "Escape") {
                        setIsAddingPhase(false);
                        setNewPhaseName("");
                      }
                    }}
                    onBlur={submitNewPhase}
                    placeholder="Add Phase"
                    className="flex-1 bg-transparent text-[12px] font-medium text-[#64748B] placeholder:text-[#9CA3AF] outline-none"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAddPhase}
                  className="mx-2 my-1.5 flex h-9 w-[calc(100%-16px)] items-center gap-1.5 rounded-lg border border-dashed border-gray-200 px-2.5 text-[12px] font-medium text-[#9CA3AF] hover:border-[#A5A6F6] hover:bg-[#F8F9FF] hover:text-[#7C7DEB] transition cursor-pointer"
                >
                  <Plus className="w-2.5 h-2.5" />
                  Add Phase
                </button>
              )}
            </div>
          </div>

          <div className="px-3 py-1.5 border-t border-gray-100 bg-white shrink-0">
            <span className="text-[12px] text-gray-400 font-medium">
              {events.filter((ev) => phasesToRender.some((p) => ev.phaseId ? ev.phaseId === p.key : ev.phase === p.phaseKey)).length} events
            </span>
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
              <div className={`flex border-b border-gray-200/60 ${viewMode === "Year" ? "h-7" : "h-7"}`}>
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
                className={`flex border-b border-gray-200/80 h-[40px]`}
              >
                {viewMode === "Day" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div key={i} className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-100/60 h-[40px] w-[58px] ${todayDay ? "bg-blue-50" : weekend ? "bg-gray-50/60" : "bg-white"}`} style={{ width: dayWidth }}>
                      <span className={`text-[10px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`mt-0.5 leading-none font-medium ${todayDay ? "flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[14px] text-white" : weekend ? "text-[14px] text-[#CBD5E1]" : "text-[14px] text-[#334155]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Week" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-100/60 h-[40px] w-[34px] ${todayDay ? "bg-[#EEF2FF]" : weekend ? "bg-gray-50/60" : ""}`}
                      style={{ width: dayWidth }}
                    >
                      <span className={`text-[10px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`leading-none ${todayDay ? "flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-semibold text-white" : weekend ? "text-xs font-medium text-[#CBD5E1]" : "text-xs font-medium text-[#475569]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Month" && days.map((d, i) => {
                  const todayDay = isToday(d);
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 flex flex-col items-center justify-center border-r border-gray-100/60 h-[40px] w-[22px] ${todayDay ? "bg-[#EEF2FF]" : weekend ? "bg-gray-50/60" : ""}`}
                      style={{ width: dayWidth }}
                    >
                      <span className={`text-[9px] font-medium ${todayDay ? "text-[#3B82F6]" : weekend ? "text-[#CBD5E1]" : "text-[#94A3B8]"}`}>{format(d, "EEE")}</span>
                      <span className={`leading-none ${todayDay ? "flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-semibold text-white" : weekend ? "text-[12px] font-medium text-[#CBD5E1]" : "text-[12px] font-medium text-[#475569]"}`}>{format(d, "d")}</span>
                    </div>
                  );
                })}
                {viewMode === "Year" && days.map((_, i) => (
                  <div
                    key={i}
                    className="flex-shrink-0 border-r border-[#E5E7EB] bg-[#FFFFFF] h-[40px] w-[8px]"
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
            <div style={{ width: totalWidth, minWidth: totalWidth, position: "relative", background: "#FBFBFC" }}>
              {/* Day grid columns */}
              {days.map((d, i) => (
                <div
                  key={`vline-${i}`}
                  className="absolute top-0 bottom-0 pointer-events-none"
                  style={{
                    left: i * dayWidth,
                    width: dayWidth,
                    borderRight: "1px solid rgba(0,0,0,0.05)",
                    backgroundColor: "#FFFFFF",
                    zIndex: 2,
                  }}
                />
              ))}
              {/* Today vertical line - subtle accent */}
              {todayLineOffset >= 0 && todayLineOffset <= totalWidth && (
                <div
                  className="absolute top-0 bottom-0 pointer-events-none z-10"
                  style={{ left: todayLineOffset, width: 2, background: "#f59e0b", opacity: 0.9 }}
                />
              )}

              {/* Phase rows with phase-specific weekend backgrounds */}
              {phasesToRender.map((p, phaseIdx) => {
                const isCollapsed = collapsedPhases.has(p.key);
                const phaseBar = getPhaseBar(p.key, p.phaseKey);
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
                          className="absolute flex items-center gap-2 px-2.5 overflow-hidden cursor-pointer z-[2]"
                          style={{
                            left: Math.max(0, phaseBar.left) + 2,
                            width: Math.max(0, phaseBar.width - 2),
                            top: 3,
                            backgroundColor: p.color,
                            height: Math.round(ROW_HEIGHT * 0.8),
                            borderRadius: 3,
                          }}
                        >
                          <span className="w-[8px] h-[8px] rounded-sm bg-white/30 shrink-0" />
                          <span className="text-[10px] text-white uppercase tracking-wider truncate font-bold flex-1">{p.name}</span>
                          <span className="text-[9px] text-white/70 shrink-0 ml-auto font-medium">{phaseBar.dayCount} Days</span>
                        </div>
                      )}
                    </div>

                    {/* Category rows */}
                    {!isCollapsed && p.categories.map((cat, catIdx) => {
                      const catEvents = events.filter((e) => (e.phaseId ? e.phaseId === p.key : e.phase === p.phaseKey) && e.category === cat);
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
                      const EVENT_HEIGHT = Math.round(ROW_HEIGHT * 0.8);
                      const EVENT_GAP = 4;
                      const ROW_VERTICAL_PADDING = 4;
                      const dynamicRowHeight = getCategoryRowHeight(p.key, p.phaseKey, cat);
                      return (
                        <div
                          key={`${p.key}-${catIdx}-${cat}`}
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
                                className="absolute group transition-all z-[2] cursor-grab hover:shadow-md"
                                style={{ top: laneTop, left: Math.max(0, left) + 2, width: Math.max(0, width - 2), height: EVENT_HEIGHT, backgroundColor: "#EEF2FF", border: "1px solid #A5B4FC", borderRadius: 0, transition: "box-shadow 0.2s" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!dragRef.current?.moved) {
                                    setSelectedEvent(ev);
                                    fetchEventDetail(ev.id).then((detail) => {
                                      if (detail) setSelectedEvent(detail);
                                    });
                                  }
                                }}
                                onMouseDown={(e) => startDragMove(e, ev)}
                              >
                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#6366F1]" />
                                <div className="flex items-center h-full pl-3 pr-3 gap-1.5 overflow-hidden relative">
                                  <div data-resize-handle="true" className="absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-black/10 active:bg-black/15 transition-colors z-20" onMouseDown={(e) => startResize(e, ev, "left")} onClick={(e) => e.stopPropagation()} />
                                  <span className="text-[12px] truncate select-none px-1 font-medium flex-1" style={{ color: "#3730A3" }}>{ev.name}</span>
                                  <span className="text-[10px] ml-auto shrink-0 opacity-50 select-none pr-1 font-medium" style={{ color: "#3730A3" }}>{dayCount}d</span>
                                  <div data-resize-handle="true" className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-black/10 active:bg-black/15 transition-colors z-20" onMouseDown={(e) => startResize(e, ev, "right")} onClick={(e) => e.stopPropagation()} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                    {/* Spacer matching the 28px "Add Category" row in the left panel */}
                    {!isCollapsed && (
                      <div style={{ height: 28, borderBottom: "2px dashed rgba(0,0,0,0.05)" }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="border-t border-gray-200 bg-white">
            <div className="px-4 pt-2 pb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Advanced Features</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { title: "Scene Scheduling", sub: "Organize scenes" },
                  { title: "Call Sheet", sub: "Generate call sheets" },
                  { title: "Cast Availability", sub: "Track availability" },
                  { title: "Location Mgmt", sub: "Manage locations" },
                  { title: "Dept. Tasks", sub: "Assign dept tasks" },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex flex-col items-center gap-0.5 py-2 px-2 rounded-lg border border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-50/50 cursor-pointer transition-all"
                  >
                    <span className="text-gray-700 text-center text-[12px] font-medium leading-[16px]">{item.title}</span>
                    <span className="text-gray-500 text-center text-[10px] font-medium leading-[14px]">{item.sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Dialogs ── */}
      {showCreateEvent && (
        <CreateEventDialog
          open
          onClose={() => { setShowCreateEvent(false); setCreateEventPreset(null); }}
          onSave={handleSaveNewEvent}
          timelineName={activeTimeline?.name}
          timelineId={activeTimelineId}
          phases={activeTimeline?.phases ?? []}
          initial={createEventPreset ? {
            id: "", name: "", status: "In Progress", tasks: [], assignedMembers: [], notes: "",
            startDate: new Date().toISOString().slice(0, 10),
            endDate: new Date().toISOString().slice(0, 10),
            phase: createEventPreset.phase,
            category: createEventPreset.category,
          } : undefined}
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
          timelineId={activeTimelineId}
          phases={activeTimeline?.phases ?? []}
        />
      )}

      {selectedEvent && !editingEvent && (
        <EventDetailDialog
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={handleEditFromDetail}
          onDelete={async () => {
            await deleteEventApi(selectedEvent.id);
            setSelectedEvent(null);
            toast.success("Event deleted");
          }}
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

      {phaseMenu && (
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
      )}

      {categoryMenu && (
        <div
          data-category-menu
          className="fixed z-50 w-56 rounded-xl border border-[#E5E7EB] bg-white shadow-[0_10px_25px_rgba(15,23,42,0.16)] py-1"
          style={{ left: categoryMenu.x, top: categoryMenu.y }}
        >
          {(() => {
            const phase = phasesToRender.find((p) => p.key === categoryMenu.phaseKey);
            if (!phase) return null;
            return (
              <>
                <button
                  onClick={() => handleCategoryAction("rename", phase.name, categoryMenu.category)}
                  className="w-full px-3 py-2 text-left text-sm text-[#475569] hover:bg-[#F8FAFC] flex items-center gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Rename
                </button>
                <button
                  onClick={() => handleCategoryAction("addEvent", phase.name, categoryMenu.category)}
                  className="w-full px-3 py-2 text-left text-sm text-[#475569] hover:bg-[#F8FAFC] flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Event
                </button>
                <button
                  onClick={() => handleCategoryAction("delete", phase.name, categoryMenu.category)}
                  className="w-full px-3 py-2 text-left text-sm text-[#EF4444] hover:bg-[#FEF2F2] flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete 
                </button>
              </>
            );
          })()}
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setDeleteConfirm(null)} />
          <div className="relative w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_18px_48px_rgba(15,23,42,0.16)] p-6">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex items-center justify-center w-9 h-9 rounded-full bg-red-100 shrink-0">
                <Trash2 className="w-4 h-4 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-[#0F172A]">{deleteConfirm.title}</h3>
            </div>
            <p className="mt-2 text-sm text-[#64748B]">{deleteConfirm.message}</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={deleteConfirm.onConfirm}
                className="px-4 py-2 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-semibold transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
