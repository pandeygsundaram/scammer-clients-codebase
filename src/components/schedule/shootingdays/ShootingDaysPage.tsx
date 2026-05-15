"use client";

import { useState, useEffect, useRef } from "react";
import { parseISO } from "date-fns";
import { LayoutGrid, List, CheckCircle2, Clock, Clock3, CalendarDays, PlayCircle, ChevronDown, ChevronLeft, ChevronRight, Check, Users, MapPin, Pencil } from "lucide-react";
import ShootingDayDetailDialog from "./ShootingDayDetailDialog";
import EditShootingDayDialog from "./EditShootingDayDialog";
import { useStripBoardStore, type ShootingDayPageData } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useScheduleStore } from "@/store/useScheduleStore";

type DayStatus = "Completed" | "In Progress" | "Planned";

const STATUS_STYLES: Record<DayStatus, { bg: string; border: string; text: string; dot: string; icon: React.ReactNode }> = {
  Completed:    { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-600",  dot: "bg-green-500",  icon: <CheckCircle2 className="w-4 h-4" /> },
  "In Progress":{ bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-600",   dot: "bg-blue-500",   icon: <Clock className="w-4 h-4" /> },
  Planned:      { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-600", dot: "bg-purple-400", icon: <Clock3 className="w-4 h-4" /> },
};

const FILTER_TABS = [
  { label: "All", key: "ALL" },
  { label: "Completed", key: "Completed" },
  { label: "In Progress", key: "In Progress" },
  { label: "Planned", key: "Planned" },
];

const STATIC_CREW = [
    { id: "1", name: "David Chen",  role: "Director",         dept: "DIRECTOR",        via: "phone" as const, status: "Confirmed" as const, activity: "05:42 AM", initials: "DC", color: "#6366f1" },
    { id: "2", name: "Sarah Miller",role: "1st AD",            dept: "1ST AD",          via: "email" as const, status: "Confirmed" as const, activity: "05:58 AM", initials: "SM", color: "#a855f7" },
    { id: "3", name: "Tom Rogers",  role: "Gaffer",            dept: "GAFFER",          via: "sms"   as const, status: "Delivered" as const, activity: "06:15 AM", initials: "TR", color: "#64748b" },
    { id: "4", name: "Maya Patel",  role: "Costume Designer",  dept: "COSTUME DESIGNER",via: "email" as const, status: "Pending"   as const, activity: "Sent 06:20 AM", initials: "MP", color: "#ec4899" },
    { id: "5", name: "Kevin Marsh", role: "Key Grip",          dept: "KEY GRIP",        via: "phone" as const, status: "Confirmed" as const, activity: "06:45 AM", initials: "KM", color: "#0ea5e9" },
    { id: "6", name: "Elena Rossi", role: "Script Supervisor", dept: "SCRIPT SUPER.",   via: "email" as const, status: "Pending"   as const, activity: "Sent 07:05 AM", initials: "ER", color: "#84cc16" },
];

export default function ShootingDaysPage() {
  const { scheduledDays, fetchScheduledDays } = useStripBoardStore();
  const { selectedMovie } = useAuditionStore();
  const { timelines, fetchTimelines } = useScheduleStore();
  const movieId: string = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeTimelineId, setActiveTimelineId] = useState<string | null>(null);
  const [showTimelineDropdown, setShowTimelineDropdown] = useState(false);
  const [dropdownPage, setDropdownPage] = useState(0);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [shootType, setShootType] = useState("Main Shoot");
  const [detailDay, setDetailDay] = useState<ShootingDayPageData | null>(null);
  const [editDay, setEditDay] = useState<ShootingDayPageData | null>(null);
  const [daysLoading, setDaysLoading] = useState(true);
  const timelineDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showTimelineDropdown) return;
    function handler(e: MouseEvent) {
      if (timelineDropdownRef.current && !timelineDropdownRef.current.contains(e.target as Node)) {
        setShowTimelineDropdown(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showTimelineDropdown]);

  // Load timelines on mount
  useEffect(() => {
    if (!movieId) return;
    if (timelines.length === 0) fetchTimelines(movieId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  // Auto-select first timeline once loaded
  useEffect(() => {
    if (timelines.length > 0 && !activeTimelineId) {
      const first = timelines[0].id;
      setActiveTimelineId(first);
      if (movieId) {
        setDaysLoading(true);
        fetchScheduledDays(movieId, first).finally(() => setDaysLoading(false));
      } else {
        setDaysLoading(false);
      }
    } else if (timelines.length === 0) {
      setDaysLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timelines.length]);

  function selectTimeline(id: string) {
    setActiveTimelineId(id);
    setShowTimelineDropdown(false);
    if (movieId) {
      setDaysLoading(true);
      fetchScheduledDays(movieId, id).finally(() => setDaysLoading(false));
    }
  }

  const filtered = scheduledDays.filter((d) => filterStatus === "ALL" || d.status === filterStatus);
  const counts: Record<string, number> = { ALL: scheduledDays.length };
  scheduledDays.forEach((d) => { counts[d.status] = (counts[d.status] ?? 0) + 1; });

  return (
    <div className="flex flex-col bg-[#F5F6FA] h-full">
      {/* ── Filter bar ── */}
      <div className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between shrink-0">

        {/* Left: status filters */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterStatus("ALL")}
            className={`h-10 px-5 rounded-xl text-sm font-semibold transition cursor-pointer ${filterStatus === "ALL" ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-400 hover:bg-slate-50"}`}
          >
            All ({counts.ALL ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("Completed")}
            className={`h-10 px-4 rounded-xl text-sm font-medium flex items-center gap-2 transition cursor-pointer ${filterStatus === "Completed" ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-400 hover:bg-slate-50"}`}
          >
            <CheckCircle2 className="w-4 h-4 text-slate-300" />
            Completed ({counts["Completed"] ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("In Progress")}
            className={`h-10 px-4 rounded-xl text-sm font-medium flex items-center gap-2 transition cursor-pointer ${filterStatus === "In Progress" ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-400 hover:bg-slate-50"}`}
          >
            <PlayCircle className="w-4 h-4 text-slate-300" />
            In Progress ({counts["In Progress"] ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("Planned")}
            className={`h-10 px-4 rounded-xl text-sm font-medium flex items-center gap-2 transition cursor-pointer ${filterStatus === "Planned" ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-400 hover:bg-slate-50"}`}
          >
            <Clock3 className="w-4 h-4 text-slate-300" />
            Planned ({counts["Planned"] ?? 0})
          </button>
        </div>

        {/* Center: shoot type toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
          {[
            { label: "Main Shoot", dot: "bg-slate-900" },
            { label: "Song Shoot", dot: "bg-purple-400" },
            { label: "Patch Work", dot: "bg-orange-400" },
          ].map(({ label, dot }) => (
            <button
              key={label}
              onClick={() => setShootType(label)}
              className={`h-10 px-4 rounded-lg text-sm flex items-center gap-2 transition cursor-pointer ${
                shootType === label
                  ? "bg-white border border-slate-200 shadow-sm text-slate-700 font-semibold"
                  : "font-medium text-slate-500 hover:bg-slate-200/50"
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${dot}`} />
              {label}
            </button>
          ))}
        </div>

        {/* Right: timeline selector + view toggle */}
        <div className="flex items-center gap-3">
          {/* Timeline selector */}
          <div className="relative" ref={timelineDropdownRef}>
            <button
              onClick={() => setShowTimelineDropdown((v) => !v)}
              className="flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer shadow-sm"
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: timelines.find((t) => t.id === activeTimelineId)?.color ?? "#6b7280" }} />
              {timelines.find((t) => t.id === activeTimelineId)?.name ?? "Select Timeline"}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {showTimelineDropdown && timelines.length > 0 && (() => {
              const PAGE_SIZE = 6;
              const totalPages = Math.ceil(timelines.length / PAGE_SIZE);
              const page = Math.min(dropdownPage, totalPages - 1);
              const pageItems = timelines.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
              return (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Timelines</p>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-1">
                        <button onClick={(e) => { e.stopPropagation(); setDropdownPage((p) => Math.max(0, p - 1)); }} disabled={page === 0} className="p-0.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default transition">
                          <ChevronLeft className="w-3.5 h-3.5 text-slate-500" />
                        </button>
                        <span className="text-[10px] text-slate-400 font-medium">{page + 1}/{totalPages}</span>
                        <button onClick={(e) => { e.stopPropagation(); setDropdownPage((p) => Math.min(totalPages - 1, p + 1)); }} disabled={page === totalPages - 1} className="p-0.5 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-default transition">
                          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="py-1">
                    {pageItems.map((t) => (
                      <button key={t.id} onClick={() => { selectTimeline(t.id); setShowTimelineDropdown(false); }} className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition cursor-pointer">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: t.color }} />
                        <span className="text-sm text-slate-700 flex-1 text-left truncate">{t.name}</span>
                        {t.id === activeTimelineId && <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
            <button
              onClick={() => setView("grid")}
              className={`h-10 px-4 rounded-lg text-sm font-medium flex items-center gap-2 transition cursor-pointer ${view === "grid" ? "bg-white border border-slate-200 shadow-sm text-slate-700 font-semibold" : "text-slate-500 hover:bg-slate-200/50"}`}
            >
              <LayoutGrid className="w-4 h-4 text-slate-500" /> Grid
            </button>
            <button
              onClick={() => setView("list")}
              className={`h-10 px-4 rounded-lg text-sm font-medium flex items-center gap-2 transition cursor-pointer ${view === "list" ? "bg-white border border-slate-200 shadow-sm text-slate-700 font-semibold" : "text-slate-500 hover:bg-slate-200/50"}`}
            >
              <List className="w-4 h-4 text-slate-400" /> List
            </button>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-auto p-4">
        {daysLoading ? (
          <div className="flex flex-1 items-center justify-center h-full">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
              <p className="text-sm text-gray-400 font-medium">Loading shooting days...</p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
              <CalendarDays className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-xl text-slate-400 font-medium">No shooting days found</p>
            <p className="text-sm text-slate-300">Select a different timeline or add shooting days</p>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((day) => (
              <GridCard key={day.id} day={day} onViewDetails={() => setDetailDay(day)} onEdit={() => setEditDay(day)} />
            ))}
          </div>
        ) : (
          <ListView days={filtered} onViewDetails={(d) => setDetailDay(d)} onEdit={(d) => setEditDay(d)} />
        )}
      </div>

      {detailDay && (() => {
        const COLORS = ["#6366f1","#a855f7","#64748b","#ec4899","#0ea5e9","#84cc16","#f59e0b","#10b981"];
        const toInitials = (n: string) => n.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        const castMembers = (detailDay.casts ?? []).map((c, i) => ({
          id: `cast-${i}`,
          name: c.name || c.character,
          role: c.character,
          dept: "CAST",
          via: "email" as const,
          status: "Pending" as const,
          activity: c.onsetTime ?? c.pickupTime ?? "—",
          initials: toInitials(c.name || c.character),
          color: COLORS[i % COLORS.length],
        }));
        const crewMembers = (detailDay.crews ?? []).map((c, i) => ({
          id: `crew-${i}`,
          name: c.name,
          role: c.role,
          dept: c.dept.toUpperCase(),
          via: "email" as const,
          status: "Pending" as const,
          activity: c.onsetTime ?? c.pickupTime ?? "—",
          initials: toInitials(c.name),
          color: COLORS[(castMembers.length + i) % COLORS.length],
        }));
        const crew = [...castMembers, ...crewMembers].length > 0
          ? [...castMembers, ...crewMembers]
          : STATIC_CREW;
        return (
          <ShootingDayDetailDialog
            dayNumber={detailDay.dayNum}
            date={detailDay.date}
            status={detailDay.status}
            location={detailDay.locations[0] ?? ""}
            locationAddress={detailDay.locations.slice(1).join(", ") || undefined}
            callSheetType={detailDay.callSheet.type}
            callStart={detailDay.callSheet.start}
            callEnd={detailDay.callSheet.end}
            scenes={detailDay.scenes.map((s) => ({ num: s.num, dn: s.dn, ie: s.ie, description: s.desc, pages: s.pages }))}
            crew={crew}
            onClose={() => setDetailDay(null)}
            onUpdateCallSheet={() => setDetailDay(null)}
          />
        );
      })()}

      {editDay && (
        <EditShootingDayDialog day={editDay} onClose={() => setEditDay(null)} />
      )}
    </div>
  );
}

/* ── Grid Card ── */
function GridCard({ day, onViewDetails, onEdit }: { day: ShootingDayPageData; onViewDetails: () => void; onEdit: () => void }) {
  const st = STATUS_STYLES[day.status];
  const parsedDate = parseISO(day.date);
  const dateStr = `${day.weekday}, ${parsedDate.toLocaleString("default", { month: "short" })} ${parsedDate.getDate()}`;

  return (
    <div
      onClick={onViewDetails}
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden w-full cursor-pointer hover:shadow-md transition"
    >
      {/* Top section */}
      <div className="flex items-start justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-bold shadow-sm shrink-0">
            {day.dayCode}
          </div>
          <div className="flex flex-col">
            <h3 className="text-lg font-bold text-slate-900">Day {day.dayNum}</h3>
            <p className="text-sm text-slate-400 font-medium">{dateStr}</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-3 h-8 rounded-full border text-sm font-semibold ${st.bg} ${st.border} ${st.text}`}>
          {st.icon}
          {day.status}
        </div>
      </div>

      {/* Middle info */}
      <div className="grid grid-cols-2 border-t border-slate-100">
        <div className="px-5 py-4 border-r border-slate-100">
          <p className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Scenes</p>
          <p className="text-3xl font-bold tracking-tight text-slate-900 mt-1">{day.scenes.length}</p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs uppercase tracking-wide text-slate-400 font-semibold">Call Sheet</p>
          <div className="mt-1 text-sm text-slate-600 leading-5">
            {day.callSheet.type && <p>{day.callSheet.type}&nbsp;&nbsp;{day.callSheet.start} – {day.callSheet.end}</p>}
            {!day.callSheet.type && <p className="text-slate-400">Not set</p>}
          </div>
        </div>
      </div>

      {/* Scene list */}
      <div className="border-t border-slate-100">
        {day.scenes.slice(0, 3).map((s, i) => {
          const isLast = i === day.scenes.length - 1 || i === 2;
          const highlighted = i % 2 === 1;
          return (
            <div
              key={i}
              className={`grid grid-cols-[30px_1fr_auto] items-center px-5 h-11 ${!isLast ? "border-b border-slate-50" : ""} ${highlighted ? "bg-green-50/40" : ""}`}
            >
              <span className={`font-bold text-sm ${highlighted ? "text-green-600" : "text-slate-700"}`}>{s.num}</span>
              <p className={`text-sm truncate ${highlighted ? "text-slate-700" : "text-slate-500"}`}>{s.desc}</p>
              <span className={`text-[11px] uppercase tracking-wide font-bold ${highlighted ? "text-green-600" : "text-slate-400"}`}>
                {s.ie} · {s.dn}
              </span>
            </div>
          );
        })}
        {day.scenes.length > 3 && (
          <div className="px-5 h-9 flex items-center">
            <p className="text-xs text-slate-400">+{day.scenes.length - 3} more scenes</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-5 h-12 border-t border-slate-100 text-slate-500">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Users className="w-4 h-4 text-slate-400" />
          {day.castCount} cast{day.extras ? ` +${day.extras}` : ""}
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          <MapPin className="w-4 h-4 text-slate-400" />
          {day.locations.length} locs
        </div>
      </div>
    </div>
  );
}

/* ── List View ── */
function ListView({ days, onViewDetails, onEdit }: { days: ShootingDayPageData[]; onViewDetails: (d: ShootingDayPageData) => void; onEdit: (d: ShootingDayPageData) => void }) {
  const COLS = "grid-cols-[1.1fr_1.2fr_2fr_0.8fr_1fr_1fr_0.9fr]";
  const VISIBLE = 5;
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? days : days.slice(0, VISIBLE);
  const remaining = days.length - VISIBLE;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className={`grid ${COLS} h-14 items-center px-5 border-b border-slate-200 bg-slate-50/50 text-[11px] uppercase tracking-wider font-bold text-slate-400`}>
        <div>Day</div><div>Call Sheet</div><div>Scenes</div>
        <div>Cast</div><div>Locations</div><div>Status</div><div>Actions</div>
      </div>

      {/* Rows */}
      {visible.map((day) => {
        const st = STATUS_STYLES[day.status];
        const parsedDate = parseISO(day.date);
        const dateStr = `${day.weekday}, ${parsedDate.toLocaleString("default", { month: "short" })} ${parsedDate.getDate()}`;
        return (
          <div key={day.id} className={`grid ${COLS} px-5 py-5 border-b border-slate-100 hover:bg-slate-50/40 transition`}>
            {/* Day */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-sm font-bold shadow-sm shrink-0">{day.dayCode}</div>
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Day {day.dayNum}</h3>
                <p className="text-base text-slate-400 font-medium mt-1">{dateStr}</p>
              </div>
            </div>
            {/* Call Sheet */}
            <div className="flex flex-col gap-2 text-base text-slate-500">
              {day.callSheet.type
                ? <div><span>{day.callSheet.type}</span><span className="text-slate-300 ml-2">{day.callSheet.start} – {day.callSheet.end}</span></div>
                : <span className="text-slate-300">Not set</span>}
            </div>
            {/* Scenes */}
            <div className="flex flex-col gap-3">
              {day.scenes.slice(0, 2).map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={`text-lg font-bold w-6 ${i % 2 === 1 ? "text-green-600" : "text-slate-700"}`}>{s.num}</span>
                  <div className="h-4 w-px bg-slate-200" />
                  <p className={`text-base truncate ${i % 2 === 1 ? "text-slate-600" : "text-slate-500"}`}>{s.desc}</p>
                  <span className={`text-[11px] uppercase tracking-wide font-bold whitespace-nowrap ${i % 2 === 1 ? "text-green-700" : "text-slate-500"}`}>{s.ie} · {s.dn}</span>
                </div>
              ))}
              {day.scenes.length > 2 && <p className="text-sm text-slate-400 font-medium ml-9">+{day.scenes.length - 2} more scenes</p>}
            </div>
            {/* Cast */}
            <div className="flex flex-col gap-3 text-base text-slate-500">
              <div className="flex items-center gap-2"><Users className="w-4 h-4 text-slate-400" />{day.castCount} cast</div>
              {day.extras > 0 && <p className="text-slate-300 ml-6">+{day.extras} extras</p>}
            </div>
            {/* Locations */}
            <div className="flex flex-col gap-3 text-base text-slate-500">
              {day.locations.slice(0, 2).map((loc, i) => <p key={i} className="truncate">{loc}</p>)}
              {day.locations.length > 2 && <p className="text-slate-300">+{day.locations.length - 2} more</p>}
            </div>
            {/* Status */}
            <div>
              <div className={`inline-flex items-center gap-2 px-4 h-9 rounded-full border text-sm font-semibold ${st.bg} ${st.border} ${st.text}`}>
                {st.icon} {day.status}
              </div>
            </div>
            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button onClick={() => onViewDetails(day)} className="h-11 px-5 rounded-2xl bg-slate-900 text-white text-sm font-semibold shadow-sm hover:bg-slate-800 transition cursor-pointer">
                View Details
              </button>
              <button onClick={() => onEdit(day)} className="h-11 px-5 rounded-2xl border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 transition flex items-center justify-center gap-2 cursor-pointer">
                <Pencil className="w-4 h-4 text-slate-400" /> Edit
              </button>
            </div>
          </div>
        );
      })}

      {/* Footer */}
      {!showAll && remaining > 0 && (
        <div className="flex items-center justify-center py-5 bg-slate-50/40">
          <button onClick={() => setShowAll(true)} className="h-12 px-6 rounded-2xl border border-slate-200 bg-white shadow-sm text-slate-600 text-sm font-semibold flex items-center gap-3 hover:bg-slate-50 transition cursor-pointer">
            <ChevronDown className="w-4 h-4 text-slate-400" />
            View More
            <span className="text-slate-400 font-medium">({remaining} remaining)</span>
          </button>
        </div>
      )}
    </div>
  );
}
