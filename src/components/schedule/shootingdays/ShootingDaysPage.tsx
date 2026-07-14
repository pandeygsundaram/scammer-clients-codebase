"use client";

import { useState, useEffect } from "react";
import { parseISO } from "date-fns";
import { LayoutGrid, List, CheckCircle2, Clock, Clock3, CalendarDays, PlayCircle, ChevronDown, Users, MapPin, Pencil } from "lucide-react";
import ShootingDayDetails from "@/components/schedule/shootingdays/ShootingDayDetails";
import { useStripBoardStore, parseBreakdownScene, type ShootingDayPageData, type StripboardDay } from "@/store/useStripBoardStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import toast from "react-hot-toast";

type DayStatus = "Completed" | "In Progress" | "Planned";

const STATUS_STYLES: Record<DayStatus, { bg: string; borderColor: string; textColor: string; dot: string; icon: React.ReactNode }> = {
  Completed:    { bg: "bg-[#F0FDF4]",  borderColor: "#86EFAC",  textColor: "#16A34A",  dot: "bg-[#16A34A]",  icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  "In Progress":{ bg: "bg-[#EFF6FF]",  borderColor: "#93C5FD",  textColor: "#2563EB",  dot: "bg-[#2563EB]",  icon: <Clock className="w-3.5 h-3.5" /> },
  Planned:      { bg: "bg-[#F5F3FF]",  borderColor: "#C4B5FD",  textColor: "#7C3AED",  dot: "bg-[#7C3AED]",  icon: <Clock3 className="w-3.5 h-3.5" /> },
};

function sceneColor(ie: string, dn: string): string {
  const night = /night/i.test(dn);
  const ext   = /ext/i.test(ie);
  if (night && !ext) return "#065F46";
  if (night && ext)  return "#1E3A8A";
  if (!night && ext) return "#713F12";
  return "#374151";
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Safe HH:MM formatter — unlike slice(0, 5), this doesn't assume the source
// string is always HH:MM:SS (an "H:MM:SS" value would slice into "H:MM:").
function hhmm(time?: string): string {
  if (!time) return "";
  const [h, m] = time.split(":");
  if (h === undefined) return time;
  return `${h.padStart(2, "0")}:${(m ?? "00").padStart(2, "0")}`;
}

// Maps the raw `GET /stripboard/shooting-days/v2/?movie=` response (one entry per
// published shooting day, across every stripboard for the movie) into card data.
function v2DayToPageData(d: any): ShootingDayPageData {
  const weekday = d.date ? DAYS_OF_WEEK[new Date(d.date).getDay()] : "";
  const rawStatus = (d.status ?? "planned").toLowerCase();
  const status: ShootingDayPageData["status"] =
    rawStatus === "completed" ? "Completed"
    : rawStatus.includes("progress") ? "In Progress"
    : "Planned";
  // A shooting day can have multiple call sheets (e.g. a second unit shift) —
  // aggregate scenes/casts/crews/locations across all of them, not just the first.
  const callSheets: any[] = d.call_sheets ?? [];
  const allScenes = callSheets.flatMap((c: any) => c.scenes ?? []);
  const allCasts = callSheets.flatMap((c: any) => c.casts ?? []);
  const allCrews = callSheets.flatMap((c: any) => c.crews ?? []);
  const allLocations = callSheets.flatMap((c: any) => c.locations ?? []);
  const casts = allCasts.map((c: any) => ({
    name: c.artist ?? "",
    character: c.character ?? "",
    pickupTime: c.pickup_time ?? undefined,
    onsetTime: c.onset_time ?? undefined,
  }));
  const crews = allCrews.map((c: any) => ({
    name: c.name ?? "",
    role: c.role ?? "",
    dept: c.department ?? "",
    pickupTime: c.pickup_time ?? undefined,
    onsetTime: c.onset_time ?? undefined,
  }));
  return {
    id: String(d.id),
    dayNum: d.day ?? 1,
    dayCode: `D${d.day ?? 1}`,
    date: d.date ?? "",
    weekday,
    scenes: allScenes.map((s: any) => {
      const label = s.breakdown?.scene_label ?? "";
      const isExt = /\bEXT\b/i.test(label);
      const isNight = /\bNIGHT\b/i.test(label);
      return {
        num: String(s.breakdown?.scene_number ?? ""),
        dn: isNight ? "Night" : "Day",
        ie: isExt ? "EXT" : "INT",
        desc: s.breakdown?.scene_description || s.breakdown?.scene_label || "",
        pages: s.breakdown?.pages ?? "",
      };
    }),
    castCount: casts.length,
    extras: undefined,
    locations: Array.from(new Set(allLocations.map((l: any) => l.name).filter(Boolean))) as string[],
    status,
    callSheet: {
      type: callSheets.map((c: any) => c.name).filter(Boolean).join(", "),
      start: hhmm(callSheets[0]?.from_time),
      end: hhmm(callSheets[0]?.to_time),
    },
    casts,
    crews,
  };
}

// Reshapes the same raw v2 day object into the `StripboardDay` shape `ShootingDayDetails` expects.
function v2DayToStripboardDay(d: any): StripboardDay {
  return {
    id: String(d.id),
    day: d.day ?? 1,
    day_progress: d.status ?? "",
    date: d.date ?? "",
    status: d.status ?? "planned",
    call_sheets: (d.call_sheets ?? []).map((c: any) => ({
      id: String(c.id),
      name: c.name ?? "",
      from_time: c.from_time ?? "",
      to_time: c.to_time ?? "",
    })),
    scenes: (d.call_sheets ?? []).flatMap((c: any) =>
      (c.scenes ?? []).map((s: any) => ({
        id: String(s.id),
        breakdown: parseBreakdownScene(s.breakdown),
        call_sheet: String(c.id),
      }))
    ),
  };
}

export default function ShootingDaysPage() {
  const { stripboardMasters, loading, fetchStripboards } = useStripBoardStore();
  const movieId: string = useSelectedMovieId();

  // v2 shooting days data keyed by day id — this is the source of truth for the
  // card list: it reflects every published shooting day for the movie across all
  // stripboards, not just whichever board happens to be "active".
  const [v2DaysMap, setV2DaysMap] = useState<Record<string, any>>({});
  const [v2Loading, setV2Loading] = useState(true);

  const allDays: ShootingDayPageData[] = Object.values(v2DaysMap)
    .map(v2DayToPageData)
    .sort((a, b) => (a.date && b.date ? a.date.localeCompare(b.date) : 0) || a.dayNum - b.dayNum);

  const [view, setView] = useState<"grid" | "list">("grid");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [detailDayId, setDetailDayId] = useState<string | null>(null);
  const detailDayRaw = detailDayId ? v2DaysMap[detailDayId] : null;
  const detailDay = detailDayRaw ? v2DayToStripboardDay(detailDayRaw) : null;
  const detailDayIndex = detailDay ? detailDay.day : 0;

  useEffect(() => {
    if (!movieId || stripboardMasters.length > 0) return;
    fetchStripboards(movieId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  useEffect(() => {
    if (!movieId) return;

    async function loadShootingDays() {
      setV2Loading(true);
      try {
        const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDaysV2(movieId));
        if (res?.status_code !== 200 || res?.status !== true) {
          toast.error("Failed to load shooting days. Please try again.");
          return;
        }
        // `data` is `{}` (not an array) when there are no shooting days yet —
        // that's a legitimate empty state under a 200/success response.
        const days: any[] = Array.isArray(res?.data) ? res.data : [];
        // Each entry is its own real, separately-published shooting day — even if
        // several happen to share the same "day" number label. Keep them as
        // distinct cards; only aggregate within a single day's own call sheets.
        const map: Record<string, any> = {};
        days.forEach((d: any) => { map[String(d.id)] = d; });
        setV2DaysMap(map);
      } catch {
        toast.error("Failed to load shooting days. Please try again.");
      } finally {
        setV2Loading(false);
      }
    }

    loadShootingDays();
  }, [movieId]);

  function handleDownloadTrackStatusPDF() {
    if (!detailDay) return;
    const content = document.getElementById("track-status-printable");
    if (!content) return;

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;

    win.document.write(`
      <html><head><title>Track Status Report - Day ${detailDay.day}</title>
      <style>
        body { font-family: Inter, Arial, sans-serif; padding: 24px; color: #111827; font-size: 13px; background: #fff; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { padding: 6px 10px; border-bottom: 1px solid #e5e7eb; text-align: left; }
        th { font-weight: 700; font-size: 10px; text-transform: uppercase; color: #6b7280; }
        h1, h2, h3 { color: #111827; }
      </style></head><body>${content.innerHTML}</body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  }

  const filtered = allDays.filter((d) => filterStatus === "ALL" || d.status === filterStatus);
  const counts: Record<string, number> = { ALL: allDays.length };
  allDays.forEach((d) => { counts[d.status] = (counts[d.status] ?? 0) + 1; });
  const daysLoading = (loading || v2Loading) && allDays.length === 0;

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
      <div className="flex-1 overflow-auto px-4 pt-4 pb-0">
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
          <div className="grid grid-cols-[repeat(auto-fill,minmax(326px,326px))] justify-start gap-4">
            {filtered.map((day) => (
              <GridCard key={day.id} day={day} onViewDetails={() => setDetailDayId(day.id)} />
            ))}
          </div>
        ) : (
          <ListView days={filtered} onViewDetails={(d) => setDetailDayId(d.id)} onEdit={() => {}} />
        )}
      </div>

      {detailDay && (
        <ShootingDayDetails
          day={detailDay}
          dayIndex={detailDayIndex}
          location={Array.from(new Set(detailDay.scenes.map((scene) => scene.breakdown?.shoot_location).filter(Boolean))).join(", ") || "Location not set"}
          v2Day={v2DaysMap[String(detailDay.id)] ?? null}
          onClose={() => setDetailDayId(null)}
          onDownloadPDF={handleDownloadTrackStatusPDF}
        />
      )}

    </div>
  );
}

/* ── Grid Card ── */
function GridCard({ day, onViewDetails }: { day: ShootingDayPageData; onViewDetails: () => void }) {
  const st = STATUS_STYLES[day.status];
  const parsedDate = parseISO(day.date);
  const dateStr = `${day.weekday}, ${parsedDate.toLocaleString("default", { month: "short" })} ${parsedDate.getDate()}`;

  return (
    <div
      onClick={onViewDetails}
      className="bg-white border border-[#E5E7EB]/80 rounded-[14px] overflow-hidden w-[326px] h-[265px] flex flex-col cursor-pointer hover:shadow-md transition"
    >
      {/* Top section */}
      <div className="flex h-[64px] items-center justify-between px-4 py-3 border-b border-[#F3F4F6] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-[#101828] text-white flex items-center justify-center text-xs font-bold shrink-0">
            {day.dayCode}
          </div>
          <div className="flex flex-col gap-0">
            <h3 className="text-sm font-semibold text-[#1E2939] leading-[21px]">Day {day.dayNum}</h3>
            <p className="text-xs font-normal text-[#99A1AF] leading-[18px]">{dateStr}</p>
          </div>
        </div>
        <div
          className={`h-[21px] flex items-center gap-1 px-2 rounded-full text-[10px] font-semibold shrink-0 ${st.bg}`}
          style={{ border: `0.62px solid ${st.borderColor}`, color: st.textColor }}
        >
          {st.icon}
          {day.status}
        </div>
      </div>

      {/* Middle info */}
      <div className="grid h-[62px] grid-cols-2 border-b border-[#F3F4F6] shrink-0">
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
      <div className="px-4 pt-[10px] pb-0 flex flex-1 min-h-0 flex-col gap-1">
        {day.scenes.slice(0, 4).map((s, i) => {
          const color = sceneColor(s.ie, s.dn);
          return (
            <div key={i} className="flex h-[18px] items-center gap-2">
              <span className="text-xs font-bold leading-[18px] w-4 shrink-0" style={{ color }}>{s.num}</span>
              <div className="w-px h-3 bg-[#E5E7EB] shrink-0" />
              <p className="text-[11px] font-normal text-[#99A1AF] truncate flex-1 leading-4">{s.desc}</p>
              <span className="text-[9px] leading-[14px] tracking-[0.18px] shrink-0 opacity-80" style={{ fontFamily: "Menlo, monospace", color }}>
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
      <div className="flex items-center justify-between px-4 h-[35px] border-t border-[#F3F4F6] bg-[rgba(249,250,251,0.6)] shrink-0">
        <div className="flex items-center gap-1 text-xs font-medium text-[#6A7282]">
          <Users className="w-3 h-3 text-[#99A1AF]" />
          {day.castCount} cast{day.extras ? ` +${day.extras}` : ""}
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-[#6A7282]">
          <Users className="w-3 h-3 text-[#99A1AF]" />
          {day.crews.length} crew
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
  const COLS = "grid-cols-[148px_164px_minmax(300px,1fr)_108px_100px_116px_104px]";
  const VISIBLE = 5;
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? days : days.slice(0, VISIBLE);
  const remaining = days.length - VISIBLE;

  return (
    <div className="min-w-[1340px] bg-white border border-[#E5E7EB]/80 rounded-[14px] overflow-hidden">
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
          <div key={day.id} className={`grid ${COLS} min-h-[126px] px-5 py-4 gap-6 items-start border-b border-[#F3F4F6] hover:bg-[#F9FAFB]/60 transition`}>

            {/* Day */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-[10px] bg-[#101828] text-white flex items-center justify-center text-[11px] font-bold shrink-0">{day.dayCode}</div>
              <div className="flex min-w-0 flex-col gap-0">
                <h3 className="text-sm font-semibold text-[#1E2939] leading-[21px]">Day {day.dayNum}</h3>
                <p className="text-xs font-normal text-[#99A1AF] leading-[18px]">{dateStr}</p>
              </div>
            </div>

            {/* Call Sheet — spec: pt-[2px], gap-[8px], two rows always */}
            <div className="flex flex-col pt-[2px] gap-[8px] min-w-0">
              <div className="flex items-center gap-[6px] min-w-0">
                <span className="text-xs font-normal text-[#9CA3AF] leading-[12px]">{day.callSheet.type || "Regular"}</span>
                <span className="text-[10px] font-normal text-[#D1D5DB] leading-[10px]">{day.callSheet.start}{day.callSheet.end ? ` – ${day.callSheet.end}` : ""}</span>
              </div>
              <div className="flex items-center gap-[6px] min-w-0">
                <span className="text-xs font-normal text-[#9CA3AF] leading-[12px]">Night</span>
                <span className="text-[10px] font-normal text-[#D1D5DB] leading-[10px]">—</span>
              </div>
            </div>

            {/* Scenes — spec: pt-[2px], gap-[8px] rows, gap-3 within row, sceneColor */}
            <div className="flex flex-col pt-[2px] gap-2 min-w-0">
              {day.scenes.slice(0, 3).map((s, i) => {
                const color = sceneColor(s.ie, s.dn);
                return (
                  <div key={i} className="flex items-center gap-3 min-w-0" style={{ height: 18 }}>
                    <span className="text-xs font-bold w-4 shrink-0" style={{ color }}>{s.num}</span>
                    <div className="w-px h-3 bg-[#E5E7EB] shrink-0" />
                    <p className="text-xs font-normal text-[#99A1AF] truncate flex-1 leading-[18px]">{s.desc}</p>
                    <span className="opacity-80 whitespace-nowrap shrink-0" style={{ fontFamily: "Menlo, monospace", fontSize: 10, letterSpacing: "0.2px", color }}>{s.ie} · {s.dn}</span>
                  </div>
                );
              })}
              {day.scenes.length > 3 && (
                <p className="text-[9px] font-medium text-[#99A1AF]">+{day.scenes.length - 3} more scenes</p>
              )}
            </div>

            {/* Cast — spec: separate rows for count and extras */}
            <div className="flex flex-col pt-[2px] gap-[6px]">
              <div className="flex items-center gap-[6px]">
                <Users className="w-3 h-3 text-[#99A1AF] shrink-0" />
                <span className="text-xs font-medium text-[#4A5565]">{day.castCount} cast</span>
              </div>
              {(day.extras ?? 0) > 0 && (
                <span className="text-[11px] font-normal text-[#99A1AF] leading-4">+{day.extras} extras</span>
              )}
            </div>

            {/* Locations */}
            <div className="flex flex-col gap-[7px] pt-0.5 min-w-0">
              {day.locations.slice(0, 3).map((loc, i) => (
                <p key={i} className="text-[11px] font-normal text-[#6A7282] truncate leading-4">{loc}</p>
              ))}
              {day.locations.length > 3 && (
                <p className="text-[9px] font-medium text-[#99A1AF]">+{day.locations.length - 3} more</p>
              )}
            </div>

            {/* Status — spec: pill h-[24px], exact border/text colors */}
            <div className="pt-[2px]">
              <div
                className={`inline-flex items-center gap-[6px] px-2.5 h-[24px] rounded-full text-[10px] font-semibold ${st.bg}`}
                style={{ border: `0.62px solid ${st.borderColor}`, color: st.textColor }}
              >
                {st.icon} {day.status}
              </div>
            </div>

            {/* Actions — spec: view h-[26.5px], edit h-[27.7px], both radius-10, Inter 500 11px */}
            <div className="flex flex-col pt-[2px] gap-[6px]">
              <button
                onClick={() => onViewDetails(day)}
                className="flex items-center justify-center rounded-[10px] bg-[#101828] text-white hover:bg-[#1a2535] transition cursor-pointer"
                style={{ height: 26.5, fontSize: 11, fontWeight: 500 }}
              >
                View Details
              </button>
              <button
                onClick={() => onEdit(day)}
                className="flex items-center justify-center gap-[6px] rounded-[10px] bg-white text-[#4A5565] hover:bg-[#F9FAFB] transition cursor-pointer"
                style={{ height: 27.7, fontSize: 11, fontWeight: 500, border: "0.62px solid #E5E7EB" }}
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
