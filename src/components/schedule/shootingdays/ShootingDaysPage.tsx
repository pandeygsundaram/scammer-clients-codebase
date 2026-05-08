"use client";

import { useState, useEffect, useRef } from "react";
import { parseISO } from "date-fns";
import { LayoutGrid, List, CheckCircle, Clock, Calendar, ChevronDown, ChevronLeft, ChevronRight, Check } from "lucide-react";
import ShootingDayDetailDialog from "./ShootingDayDetailDialog";
import { useStripBoardStore, type ShootingDayPageData } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useScheduleStore } from "@/store/useScheduleStore";

type DayStatus = "Completed" | "In Progress" | "Planned";

const STATUS_STYLES: Record<DayStatus, { bg: string; text: string; dot: string; icon: React.ReactNode }> = {
  Completed:    { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500",  icon: <CheckCircle className="w-3.5 h-3.5" /> },
  "In Progress":{ bg: "bg-blue-100",  text: "text-blue-700",  dot: "bg-blue-500",   icon: <Clock className="w-3.5 h-3.5" /> },
  Planned:      { bg: "bg-purple-50", text: "text-purple-600",dot: "bg-purple-400", icon: <Calendar className="w-3.5 h-3.5" /> },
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
  const [detailDay, setDetailDay] = useState<ShootingDayPageData | null>(null);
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
      if (movieId) fetchScheduledDays(movieId, first);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timelines.length]);

  function selectTimeline(id: string) {
    setActiveTimelineId(id);
    if (movieId) fetchScheduledDays(movieId, id);
  }

  const filtered = scheduledDays.filter((d) => filterStatus === "ALL" || d.status === filterStatus);
  const counts: Record<string, number> = { ALL: scheduledDays.length };
  scheduledDays.forEach((d) => { counts[d.status] = (counts[d.status] ?? 0) + 1; });

  return (
    <div className="flex flex-col bg-[#F5F6FA] h-full">
      {/* ── Filter bar ── */}
      <div className="bg-white border-b border-gray-100 px-6 py-2.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-1">
          {FILTER_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setFilterStatus(t.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                filterStatus === t.key ? "bg-blue-50 text-blue-600 font-semibold" : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {t.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                filterStatus === t.key ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
              }`}>
                {counts[t.key === "ALL" ? "ALL" : t.key] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Timeline selector */}
          <div className="relative" ref={timelineDropdownRef}>
            <button
              onClick={() => setShowTimelineDropdown((v) => !v)}
              className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: timelines.find((t) => t.id === activeTimelineId)?.color ?? "#6b7280" }}
              />
              {timelines.find((t) => t.id === activeTimelineId)?.name ?? "Select Timeline"}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            {showTimelineDropdown && timelines.length > 0 && (() => {
              const PAGE_SIZE = 6;
              const totalPages = Math.ceil(timelines.length / PAGE_SIZE);
              const page = Math.min(dropdownPage, totalPages - 1);
              const pageItems = timelines.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
              return (
                <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Timelines</p>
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
                  <div className="py-1">
                    {pageItems.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => { selectTimeline(t.id); setShowTimelineDropdown(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 transition cursor-pointer"
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: t.color }} />
                        <span className="text-sm text-gray-700 flex-1 text-left truncate">{t.name}</span>
                        {t.id === activeTimelineId && <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* View toggle */}
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setView("grid")}
              className={`px-3 py-1.5 transition cursor-pointer flex items-center gap-1.5 text-sm font-medium ${view === "grid" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"}`}
            >
              <LayoutGrid className="w-4 h-4" /> Grid
            </button>
            <button
              onClick={() => setView("list")}
              className={`px-3 py-1.5 transition cursor-pointer flex items-center gap-1.5 text-sm font-medium ${view === "list" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"}`}
            >
              <List className="w-4 h-4" /> List
            </button>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-auto p-6">
        {view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((day) => (
              <GridCard key={day.id} day={day} onViewDetails={() => setDetailDay(day)} />
            ))}
          </div>
        ) : (
          <ListView days={filtered} onViewDetails={(d) => setDetailDay(d)} />
        )}
      </div>

      {detailDay && (
        <ShootingDayDetailDialog
          dayNumber={detailDay.dayNum}
          date={detailDay.date}
          status={detailDay.status}
          location="Film City, Mumbai"
          locationAddress="GOREGAON EAST, AAREY COLONY, MUMBAI 400065"
          scenes={detailDay.scenes.map((s) => ({ num: s.num, dn: s.dn, ie: s.ie, description: s.desc, pages: s.pages }))}
          crew={STATIC_CREW}
          onClose={() => setDetailDay(null)}
          onUpdateCallSheet={() => setDetailDay(null)}
        />
      )}
    </div>
  );
}

/* ── Grid Card ── */
function GridCard({ day, onViewDetails }: { day: ShootingDayPageData; onViewDetails: () => void }) {
  const st = STATUS_STYLES[day.status];
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition">
      {/* Card header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gray-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {day.dayCode}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Day {day.dayNum}</p>
            <p className="text-xs text-gray-400">{day.weekday}, Apr {parseISO(day.date).getDate()}</p>
          </div>
        </div>
        <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${st.bg} ${st.text}`}>
          {st.icon} {day.status}
        </span>
      </div>

      {/* Scenes + Call Sheet two-col header */}
      <div className="flex items-start justify-between text-[10px] font-semibold text-gray-400 uppercase mb-1.5">
        <div>
          <span>Scenes</span>
          <p className="text-xl font-bold text-gray-900 mt-0.5 leading-none">{day.scenes.length}</p>
        </div>
        <div className="text-right">
          <span>Call Sheet</span>
          <p className="text-[11px] font-semibold text-gray-600 mt-0.5 normal-case">
            {day.callSheet.type} {day.callSheet.start} – {day.callSheet.end}
          </p>
        </div>
      </div>

      {/* Scenes list */}
      <div className="space-y-1 mb-3">
        {day.scenes.slice(0, 3).map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-blue-500 w-6 flex-shrink-0">{s.num}</span>
            <span className="text-[11px] text-gray-600 flex-1 truncate">{s.desc}</span>
            <div className="flex items-center gap-1 flex-shrink-0">
              <span className={`text-[9px] font-semibold px-1 rounded ${s.ie === "INT" ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600"}`}>{s.ie}</span>
              <span className={`text-[9px] font-semibold px-1 rounded ${s.dn === "Day" ? "bg-yellow-100 text-yellow-700" : "bg-indigo-100 text-indigo-600"}`}>{s.dn.toUpperCase()}</span>
            </div>
          </div>
        ))}
        {day.scenes.length > 3 && (
          <p className="text-[11px] text-gray-400">+{day.scenes.length - 3} more scenes</p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>{day.castCount} cast{day.extras ? ` +${day.extras} extras` : ""}</span>
          <span>·</span>
          <span>{day.locations.length} locs</span>
        </div>
        <button
          onClick={onViewDetails}
          className="text-xs font-semibold text-blue-500 hover:text-blue-700 cursor-pointer transition"
        >
          View →
        </button>
      </div>
    </div>
  );
}

/* ── List View ── */
function ListView({ days, onViewDetails }: { days: ShootingDayPageData[]; onViewDetails: (d: ShootingDayPageData) => void }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            {["DAY","CALL SHEET","SCENES","CAST","LOCATIONS","STATUS","ACTIONS"].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {days.map((day) => {
            const st = STATUS_STYLES[day.status];
            return (
              <tr key={day.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gray-900 text-white text-[10px] font-bold flex items-center justify-center">{day.dayCode}</div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Day {day.dayNum}</p>
                      <p className="text-xs text-gray-400">{day.weekday}, Apr {parseISO(day.date).getDate()}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs font-semibold text-gray-700">{day.callSheet.type}</p>
                  <p className="text-xs text-gray-400">{day.callSheet.start} – {day.callSheet.end}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    {day.scenes.slice(0, 2).map((s, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-blue-500 w-5">{s.num}</span>
                        <span className="text-[11px] text-gray-600 truncate max-w-[160px]">{s.desc}</span>
                        <span className={`text-[9px] font-bold px-1 rounded ${s.ie === "INT" ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600"}`}>{s.ie}</span>
                        <span className={`text-[9px] font-bold px-1 rounded ${s.dn === "Day" ? "bg-yellow-100 text-yellow-700" : "bg-indigo-100 text-indigo-600"}`}>{s.dn.toUpperCase()}</span>
                      </div>
                    ))}
                    {day.scenes.length > 2 && <p className="text-[11px] text-gray-400">+{day.scenes.length - 2} more</p>}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">
                  {day.castCount} cast{day.extras ? <span className="text-gray-400"> +{day.extras} extras</span> : ""}
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    {day.locations.slice(0, 2).map((loc, i) => (
                      <p key={i} className="text-[11px] text-gray-600 truncate max-w-[120px]">{loc}</p>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${st.bg} ${st.text}`}>
                    {st.icon} {day.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => onViewDetails(day)} className="text-xs font-semibold text-blue-500 hover:text-blue-700 cursor-pointer transition">
                      View Details
                    </button>
                    <span className="text-gray-200">|</span>
                    <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 cursor-pointer transition">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="px-4 py-3 border-t border-gray-100 text-center">
        <button className="text-sm font-semibold text-gray-500 hover:text-gray-700 cursor-pointer transition flex items-center gap-1.5 mx-auto">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          View More
        </button>
      </div>
    </div>
  );
}
