"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { parseISO } from "date-fns";
import { LayoutGrid, List, CheckCircle2, Clock, Clock3, CalendarDays, PlayCircle, ChevronDown, Users, MapPin, Pencil } from "lucide-react";
import ShootingDayDetailDialog from "./ShootingDayDetailDialog";
import { useStripBoardStore, stripboardDayToPageData, type ShootingDayPageData } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";

type DayStatus = "Completed" | "In Progress" | "Planned";

const STATUS_STYLES: Record<DayStatus, { bg: string; border: string; text: string; dot: string; icon: React.ReactNode }> = {
  Completed:    { bg: "bg-[#F0FDF4]",  border: "border-[#86EFAC]",  text: "text-[#16A34A]",  dot: "bg-green-500",  icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  "In Progress":{ bg: "bg-blue-50",    border: "border-blue-200",   text: "text-blue-600",   dot: "bg-blue-500",   icon: <Clock className="w-3.5 h-3.5" /> },
  Planned:      { bg: "bg-purple-50",  border: "border-purple-200", text: "text-purple-600", dot: "bg-purple-400", icon: <Clock3 className="w-3.5 h-3.5" /> },
};

const FILTER_TABS = [
  { label: "All", key: "ALL" },
  { label: "Completed", key: "Completed" },
  { label: "In Progress", key: "In Progress" },
  { label: "Planned", key: "Planned" },
];


export default function ShootingDaysPage() {
  const router = useRouter();
  const { stripboardMasters, activeStripboardId, loading, fetchStripboards } = useStripBoardStore();
  const { selectedMovie } = useAuditionStore();
  const movieId: string = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  const activeBoard = stripboardMasters.find((m) => m.id === activeStripboardId);
  // Derive shooting day cards directly from the active stripboard's days
  const allDays: ShootingDayPageData[] = (activeBoard?.stripboard ?? []).map(stripboardDayToPageData);

  const [view, setView] = useState<"grid" | "list">("grid");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [shootType, setShootType] = useState("Main Shoot");
  const [detailDay, setDetailDay] = useState<ShootingDayPageData | null>(null);

  useEffect(() => {
    // Fetch stripboards if not yet loaded (they carry all the day data we need)
    if (!movieId || stripboardMasters.length > 0) return;
    fetchStripboards(movieId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  const filtered = allDays.filter((d) => filterStatus === "ALL" || d.status === filterStatus);
  const counts: Record<string, number> = { ALL: allDays.length };
  allDays.forEach((d) => { counts[d.status] = (counts[d.status] ?? 0) + 1; });
  const daysLoading = loading && allDays.length === 0;

  return (
    <div className="flex flex-col bg-[#F5F6FA] h-full">
      {/* ── Filter bar ── */}
      <div className="bg-white border-b border-gray-200/80 px-4 min-h-[53px] flex flex-wrap items-center justify-between gap-x-2 gap-y-2 py-2 shrink-0">

        {/* Left: status filters */}
        <div className="flex items-center gap-1 flex-wrap">
          <button
            onClick={() => setFilterStatus("ALL")}
            className={`h-[27px] px-3 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${filterStatus === "ALL" ? "bg-[#101828] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#6B7280] opacity-70 hover:opacity-100"}`}
          >
            All ({counts.ALL ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("Completed")}
            className={`h-[27px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${filterStatus === "Completed" ? "bg-[#101828] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#6B7280] opacity-70 hover:opacity-100"}`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">Completed </span>({counts["Completed"] ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("In Progress")}
            className={`h-[27px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${filterStatus === "In Progress" ? "bg-[#101828] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#6B7280] opacity-70 hover:opacity-100"}`}
          >
            <PlayCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">In Progress </span>({counts["In Progress"] ?? 0})
          </button>
          <button
            onClick={() => setFilterStatus("Planned")}
            className={`h-[27px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${filterStatus === "Planned" ? "bg-[#101828] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#6B7280] opacity-70 hover:opacity-100"}`}
          >
            <Clock3 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">Planned </span>({counts["Planned"] ?? 0})
          </button>
        </div>

        {/* Center: shoot type toggle */}
        <div className="flex items-center gap-1 p-0.5 rounded-[10px] bg-[#F9FAFB] border border-[#F3F4F6]">
          {[
            { label: "Main Shoot", short: "Main", dot: "bg-[#6B7280]" },
            { label: "Song Shoot", short: "Song", dot: "bg-[#A855F7]" },
            { label: "Patch Work", short: "Patch", dot: "bg-[#F97316]" },
          ].map(({ label, short, dot }) => (
            <button
              key={label}
              onClick={() => setShootType(label)}
              className={`h-[27px] px-3 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                shootType === label
                  ? "bg-white border border-[#E5E7EB]/60 shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] text-[#1E2939] font-medium"
                  : "font-normal text-[#6A7282] hover:bg-white/50"
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
              <span className="hidden md:inline">{label}</span>
              <span className="md:hidden">{short}</span>
            </button>
          ))}
        </div>

        {/* Right: view toggle */}
        <div className="flex items-center gap-1 p-0.5 rounded-[10px] bg-[#F9FAFB] border border-[#F3F4F6]">
          <button
            onClick={() => setView("grid")}
            className={`h-[27px] px-3 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer ${view === "grid" ? "bg-white border border-[#E5E7EB]/60 shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] text-[#1E2939] font-medium" : "font-normal text-[#6A7282] hover:bg-white/50"}`}
          >
            <LayoutGrid className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Grid</span>
          </button>
          <button
            onClick={() => setView("list")}
            className={`h-[27px] px-3 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer ${view === "list" ? "bg-white border border-[#E5E7EB]/60 shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] text-[#1E2939] font-medium" : "font-normal text-[#6A7282] hover:bg-white/50"}`}
          >
            <List className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">List</span>
          </button>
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
            <p className="text-sm text-slate-300">Add shooting days from the Stripboard</p>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((day) => (
              <GridCard key={day.id} day={day} onViewDetails={() => setDetailDay(day)} onEdit={() => router.push("/schedule/strip-board/dashboard")} />
            ))}
          </div>
        ) : (
          <ListView days={filtered} onViewDetails={(d) => setDetailDay(d)} onEdit={() => router.push("/schedule/strip-board/dashboard")} />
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
        const crew = [...castMembers, ...crewMembers];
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
            onUpdateCallSheet={() => { setDetailDay(null); router.push("/schedule/strip-board/dashboard"); }}
          />
        );
      })()}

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
      className="bg-white border border-[#E5E7EB]/80 rounded-[14px] overflow-hidden w-full cursor-pointer hover:shadow-md transition"
    >
      {/* Top section */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F3F4F6]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-[#101828] text-white flex items-center justify-center text-xs font-bold shrink-0">
            {day.dayCode}
          </div>
          <div className="flex flex-col gap-0">
            <h3 className="text-sm font-semibold text-[#1E2939] leading-[21px]">Day {day.dayNum}</h3>
            <p className="text-xs font-normal text-[#99A1AF] leading-[18px]">{dateStr}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${st.bg} ${st.border} ${st.text}`}>
          {st.icon}
          {day.status}
        </div>
      </div>

      {/* Middle info */}
      <div className="grid grid-cols-2 border-b border-[#F3F4F6]">
        <div className="px-4 py-[10px] border-r border-[#F3F4F6]">
          <p className="text-[10px] font-medium text-[#99A1AF]">Scenes</p>
          <p className="text-[13px] font-bold text-[#1E2939] mt-[5px]">{day.scenes.length}</p>
        </div>
        <div className="px-4 py-[10px]">
          <p className="text-[10px] font-medium text-[#99A1AF]">Call Sheet</p>
          <div className="mt-[5px] flex flex-col gap-[3px]">
            {day.callSheet.type ? (
              <>
                <p className="text-[10px] font-medium text-[#6B7280] leading-[10px]">{day.callSheet.type}</p>
                <p className="text-[10px] font-normal text-[#9CA3AF] leading-[10px]">{day.callSheet.start} – {day.callSheet.end}</p>
              </>
            ) : (
              <p className="text-[10px] text-[#9CA3AF]">Not set</p>
            )}
          </div>
        </div>
      </div>

      {/* Scene list */}
      <div className="px-4 pt-[10px] pb-0 flex flex-col gap-1">
        {day.scenes.slice(0, 4).map((s, i) => {
          const highlighted = i === day.scenes.slice(0, 4).length - 1 && i % 2 === 1;
          return (
            <div key={i} className="flex items-center gap-2">
              <span className={`text-xs font-bold w-4 shrink-0 ${highlighted ? "text-[#065F46]" : "text-[#374151]"}`}>{s.num}</span>
              <div className="w-px h-3 bg-[#E5E7EB] shrink-0" />
              <p className={`text-[11px] font-normal text-[#99A1AF] truncate flex-1 leading-4`}>{s.desc}</p>
              <span className={`text-[9px] tracking-[0.18px] shrink-0 font-[Menlo,monospace] ${highlighted ? "text-[#065F46]" : "text-[#374151]"} opacity-80`}>
                {s.ie} · {s.dn}
              </span>
            </div>
          );
        })}
        {day.scenes.length > 4 && (
          <p className="text-[10px] text-[#99A1AF] pb-2">+{day.scenes.length - 4} more scenes</p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 h-[35px] border-t border-[#F3F4F6] bg-[rgba(249,250,251,0.6)] mt-[10px]">
        <div className="flex items-center gap-1 text-xs font-medium text-[#6A7282]">
          <Users className="w-3 h-3 text-[#99A1AF]" />
          {day.castCount} cast{day.extras ? ` +${day.extras}` : ""}
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-[#6A7282]">
          <MapPin className="w-3 h-3 text-[#99A1AF]" />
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
    <div className="bg-white border border-[#E5E7EB]/80 rounded-[14px] overflow-hidden">
      {/* Header */}
      <div className={`grid ${COLS} h-[30px] items-center px-5 gap-6 border-b border-[#E5E7EB] bg-[#F9FAFB] text-[9px] uppercase tracking-[0.45px] font-bold text-[#99A1AF]`}>
        <div>Day</div><div>Call Sheet</div><div>Scenes</div>
        <div>Cast</div><div>Locations</div><div>Status</div><div>Actions</div>
      </div>

      {/* Rows */}
      {visible.map((day) => {
        const st = STATUS_STYLES[day.status];
        const parsedDate = parseISO(day.date);
        const dateStr = `${day.weekday}, ${parsedDate.toLocaleString("default", { month: "short" })} ${parsedDate.getDate()}`;
        return (
          <div key={day.id} className={`grid ${COLS} px-5 py-4 gap-6 items-start border-b border-[#F3F4F6] hover:bg-[#F9FAFB]/60 transition`}>

            {/* Day */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-[#101828] text-white flex items-center justify-center text-[11px] font-bold shrink-0">{day.dayCode}</div>
              <div className="flex flex-col gap-0">
                <h3 className="text-sm font-semibold text-[#1E2939] leading-[21px]">Day {day.dayNum}</h3>
                <p className="text-xs font-normal text-[#99A1AF] leading-[18px]">{dateStr}</p>
              </div>
            </div>

            {/* Call Sheet */}
            <div className="flex flex-col gap-[10px] pt-0.5">
              {day.callSheet.type ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-normal text-[#9CA3AF] leading-[12px]">{day.callSheet.type}</span>
                    <span className="text-[10px] font-normal text-[#D1D5DB] leading-[10px]">{day.callSheet.start} – {day.callSheet.end}</span>
                  </div>
                  {day.callSheet.end && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-normal text-[#9CA3AF] leading-[12px]">Night</span>
                      <span className="text-[10px] font-normal text-[#D1D5DB] leading-[10px]">—</span>
                    </div>
                  )}
                </>
              ) : (
                <span className="text-xs font-normal text-[#D1D5DB]">Not set</span>
              )}
            </div>

            {/* Scenes */}
            <div className="flex flex-col gap-2 pt-0.5">
              {day.scenes.slice(0, 3).map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[#374151] w-4 shrink-0">{s.num}</span>
                  <div className="w-px h-3 bg-[#E5E7EB] shrink-0" />
                  <p className="text-xs font-normal text-[#99A1AF] truncate flex-1 leading-[18px]">{s.desc}</p>
                  <span className="font-[Menlo,monospace] text-[10px] tracking-[0.2px] text-[#374151] opacity-80 whitespace-nowrap shrink-0">{s.ie} · {s.dn}</span>
                </div>
              ))}
              {day.scenes.length > 3 && (
                <p className="text-[9px] font-medium text-[#99A1AF]">+{day.scenes.length - 3} more scenes</p>
              )}
            </div>

            {/* Cast */}
            <div className="flex items-center gap-1.5 pt-0.5">
              <Users className="w-3 h-3 text-[#99A1AF] shrink-0" />
              <span className="text-xs font-medium text-[#4A5565]">{day.castCount} cast{day.extras > 0 ? ` +${day.extras}` : ""}</span>
            </div>

            {/* Locations */}
            <div className="flex flex-col gap-[7px] pt-0.5">
              {day.locations.slice(0, 3).map((loc, i) => (
                <p key={i} className="text-[11px] font-normal text-[#6A7282] truncate leading-4">{loc}</p>
              ))}
              {day.locations.length > 3 && (
                <p className="text-[9px] font-medium text-[#99A1AF]">+{day.locations.length - 3} more</p>
              )}
            </div>

            {/* Status */}
            <div className="pt-0.5">
              <div className={`inline-flex items-center gap-1.5 px-2.5 h-[24px] rounded-full border text-[10px] font-semibold ${st.bg} ${st.border} ${st.text}`}>
                {st.icon} {day.status}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-1.5 pt-0.5">
              <button
                onClick={() => onViewDetails(day)}
                className="h-[26px] px-3 rounded-[10px] bg-[#101828] text-white text-[11px] font-medium hover:bg-[#1a2535] transition cursor-pointer"
              >
                View Details
              </button>
              <button
                onClick={() => onEdit(day)}
                className="h-[28px] px-3 rounded-[10px] border border-[#E5E7EB] bg-white text-[#4A5565] text-[11px] font-medium hover:bg-[#F9FAFB] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3 h-3 text-[#4A5565]" /> Edit
              </button>
            </div>

          </div>
        );
      })}

      {/* Footer */}
      {!showAll && remaining > 0 && (
        <div className="flex items-center justify-center py-4 bg-[#F9FAFB]/60">
          <button onClick={() => setShowAll(true)} className="h-[30px] px-4 rounded-[10px] border border-[#E5E7EB] bg-white text-[#4A5565] text-[11px] font-medium flex items-center gap-2 hover:bg-[#F9FAFB] transition cursor-pointer">
            <ChevronDown className="w-3 h-3 text-[#99A1AF]" />
            View More
            <span className="text-[#99A1AF]">({remaining} remaining)</span>
          </button>
        </div>
      )}
    </div>
  );
}
