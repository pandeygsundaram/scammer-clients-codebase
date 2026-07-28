"use client";

import { useCallback, useEffect, useState } from "react";
import { parseISO } from "date-fns";
import { LayoutGrid, List, CheckCircle2, Clock, Clock3, CalendarDays, PlayCircle, ChevronDown, Users, MapPin, Pencil, MoreHorizontal, Eye, CircleX, Trash2, X } from "lucide-react";
import ShootingDayDetails from "@/components/schedule/shootingdays/ShootingDayDetails";
import EditShootingDayDialog from "@/components/schedule/shootingdays/EditShootingDayDialog";
import { useStripBoardStore, parseBreakdownScene, type ShootingDayPageData, type StripboardDay } from "@/store/useStripBoardStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import toast from "react-hot-toast";

type DayStatus = "Completed" | "In Progress" | "Planned" | "Cancelled";

const STATUS_STYLES: Record<DayStatus, { bg: string; borderColor: string; textColor: string; dot: string; icon: React.ReactNode }> = {
  Completed:    { bg: "bg-[#F0FDF4]",  borderColor: "#86EFAC",  textColor: "#16A34A",  dot: "bg-[#16A34A]",  icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  "In Progress":{ bg: "bg-[#EFF6FF]",  borderColor: "#93C5FD",  textColor: "#2563EB",  dot: "bg-[#2563EB]",  icon: <Clock className="w-3.5 h-3.5" /> },
  Planned:      { bg: "bg-[#F5F3FF]",  borderColor: "#C4B5FD",  textColor: "#7C3AED",  dot: "bg-[#7C3AED]",  icon: <Clock3 className="w-3.5 h-3.5" /> },
  Cancelled:    { bg: "bg-[#FEF2F2]",  borderColor: "#FCA5A5",  textColor: "#DC2626",  dot: "bg-[#DC2626]",  icon: <CircleX className="w-3.5 h-3.5" /> },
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
    : rawStatus === "cancelled" ? "Cancelled"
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
  const [editDay, setEditDay] = useState<ShootingDayPageData | null>(null);
  const [cancelDayId, setCancelDayId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const detailDayRaw = detailDayId ? v2DaysMap[detailDayId] : null;
  const detailDay = detailDayRaw ? v2DayToStripboardDay(detailDayRaw) : null;
  const detailDayIndex = detailDay ? detailDay.day : 0;

  useEffect(() => {
    if (!movieId || stripboardMasters.length > 0) return;
    fetchStripboards(movieId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  const loadShootingDays = useCallback(async () => {
    if (!movieId) return;

    setV2Loading(true);
    try {
      const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDaysV2(movieId));
      if (res?.status_code !== 200 || res?.status !== true) {
        toast.error("Failed to load shooting days. Please try again.");
        return;
      }

      const days: any[] = Array.isArray(res?.data) ? res.data : [];
      const map: Record<string, any> = {};
      days.forEach((d: any) => {
        map[String(d.id)] = d;
      });
      setV2DaysMap(map);
    } catch {
      toast.error("Failed to load shooting days. Please try again.");
    } finally {
      setV2Loading(false);
    }
  }, [movieId]);

  useEffect(() => {
    void loadShootingDays();
  }, [loadShootingDays]);


  async function handleCancelShootDay() {
    if (!cancelDayId || cancelling) return;

    setCancelling(true);
    try {
      const res: any = await apiClient.post(DJANGO_STRIPBOARD.cancelSchedule(), {
        stripboard: cancelDayId,
      });

      if (res?.status === false || (res?.status_code && res.status_code >= 400)) {
        toast.error(res?.message || "Failed to cancel shooting day.");
        return;
      }

      if (detailDayId === cancelDayId) setDetailDayId(null);
      if (editDay?.id === cancelDayId) setEditDay(null);
      setCancelDayId(null);

      await loadShootingDays();
      toast.success(res?.message || "Shooting day cancelled successfully.");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          "Failed to cancel shooting day.",
      );
    } finally {
      setCancelling(false);
    }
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
          <button
            onClick={() => setFilterStatus("Cancelled")}
            className={`h-[27px] px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${filterStatus === "Cancelled" ? "bg-[#101828] text-white shadow-sm" : "border border-[#E5E7EB] bg-white text-[#6B7280] opacity-70 hover:opacity-100"}`}
          >
            <CircleX className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">Shoot Cancel </span>({counts["Cancelled"] ?? 0})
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
              <GridCard key={day.id} day={day} onView={() => setDetailDayId(day.id)} onEdit={() => setEditDay(day)} onCancel={() => setCancelDayId(day.id)} />
            ))}
          </div>
        ) : (
          <ListView days={filtered} onView={(d) => setDetailDayId(d.id)} onEdit={(d) => setEditDay(d)} onCancel={(d) => setCancelDayId(d.id)} />
        )}
      </div>

      {detailDay && (
        <ShootingDayDetails
          day={detailDay}
          dayIndex={detailDayIndex}
          location={Array.from(new Set(detailDay.scenes.map((scene) => scene.breakdown?.shoot_location).filter(Boolean))).join(", ") || "Location not set"}
          v2Day={v2DaysMap[String(detailDay.id)] ?? null}
          onClose={() => setDetailDayId(null)}
          onEdit={() => {
            const pageDay = detailDayRaw ? v2DayToPageData(detailDayRaw) : null;
            setDetailDayId(null);
            if (pageDay) setEditDay(pageDay);
          }}
          onCancelShootDay={() => setCancelDayId(String(detailDay.id))}
        />
      )}

      {editDay && (
        <EditShootingDayDialog
          day={editDay}
          onClose={() => setEditDay(null)}
        />
      )}

      {cancelDayId && (
        <CancelShootDayDialog
          dayNumber={v2DaysMap[cancelDayId]?.day ?? 1}
          loading={cancelling}
          onClose={() => !cancelling && setCancelDayId(null)}
          onConfirm={handleCancelShootDay}
        />
      )}

    </div>
  );
}

/* ── Grid Card ── */
function GridCard({ day, onView, onEdit, onCancel }: { day: ShootingDayPageData; onView: () => void; onEdit: () => void; onCancel: () => void }) {
  const st = STATUS_STYLES[day.status as DayStatus];
  const parsedDate = parseISO(day.date);
  const dateStr = `${parsedDate.getDate()}, ${parsedDate.toLocaleString("default", { month: "short" })} ${parsedDate.getFullYear()}`;

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-[14px] overflow-visible w-full max-w-[326px] min-h-[318px] flex flex-col hover:shadow-md transition">
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#EEF0F3]">
        <div className="flex items-center gap-3">
          <div className="w-[54px] h-[54px] rounded-[16px] bg-[#344054] text-white flex items-center justify-center text-base font-bold shrink-0">
            {day.dayCode}
          </div>
          <div>
            <h3 className="text-[22px] leading-7 font-semibold text-[#1D2939]">Day {day.dayNum}</h3>
            <p className="text-[14px] leading-5 text-[#344054]">{dateStr}</p>
          </div>
        </div>
        <div
          className={`h-[28px] flex items-center gap-1.5 px-3 rounded-[9px] text-[11px] font-semibold shrink-0 ${st.bg}`}
          style={{ border: `1px solid ${st.borderColor}`, color: st.textColor }}
        >
          {st.icon}
          {day.status === "Cancelled" ? "Shoot Cancel" : day.status}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1.35fr] border-b border-[#EEF0F3]">
        <div className="px-4 py-4">
          <p className="text-[12px] text-[#98A2B3]">Scenes</p>
          <p className="text-[20px] font-bold text-[#1D2939] mt-1">{day.scenes.length}</p>
        </div>
        <div className="px-4 py-4">
          <p className="text-[12px] text-[#98A2B3]">Call Sheet</p>
          <div className="mt-1 space-y-0.5">
            {day.callSheet.type ? (
              <>
                <p className="text-[14px] font-medium text-[#344054] truncate">{day.callSheet.type}</p>
                <p className="text-[12px] text-[#98A2B3]">{day.callSheet.start} – {day.callSheet.end}</p>
              </>
            ) : (
              <p className="text-[12px] text-[#98A2B3]">Not set</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 flex-1 flex flex-col gap-2">
        {day.scenes.slice(0, 4).map((s, i) => {
          const color = sceneColor(s.ie, s.dn);
          return (
            <div key={i} className="flex items-center gap-2 min-w-0">
              <span className="text-[13px] font-bold w-5 shrink-0" style={{ color }}>{s.num}</span>
              <div className="w-px h-4 bg-[#E5E7EB] shrink-0" />
              <p className="text-[12px] text-[#98A2B3] truncate flex-1">{s.desc}</p>
              <span className="text-[9px] tracking-[0.2px] shrink-0 font-semibold" style={{ fontFamily: "Menlo, monospace", color }}>
                {s.ie} · {s.dn.toUpperCase()}
              </span>
            </div>
          );
        })}
        {day.scenes.length > 4 && (
          <p className="text-[10px] text-[#98A2B3]">+{day.scenes.length - 4} more scenes</p>
        )}
      </div>

      <div className="flex items-center justify-between px-4 h-[48px] border-t border-[#EEF0F3] bg-[#FCFCFD] rounded-b-[14px]">
        <div className="flex items-center gap-4 text-[12px] font-medium text-[#667085]">
          <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-[#98A2B3]" />{day.locations.length} locs</span>
          <span className="flex items-center gap-1"><Users className="w-4 h-4 text-[#98A2B3]" />{day.castCount} cast</span>
        </div>
        <DayActionsMenu onView={onView} onEdit={onEdit} onCancel={onCancel} />
      </div>
    </div>
  );
}

/* ── List View ── */
function ListView({ days, onView, onEdit, onCancel }: { days: ShootingDayPageData[]; onView: (d: ShootingDayPageData) => void; onEdit: (d: ShootingDayPageData) => void; onCancel: (d: ShootingDayPageData) => void }) {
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
        const st = STATUS_STYLES[day.status as DayStatus];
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
                {st.icon} {day.status === "Cancelled" ? "Shoot Cancel" : day.status}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-[2px]">
              <DayActionsMenu onView={() => onView(day)} onEdit={() => onEdit(day)} onCancel={() => onCancel(day)} align="right" />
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

function DayActionsMenu({ onView, onEdit, onCancel, align = "right" }: { onView: () => void; onEdit: () => void; onCancel: () => void; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((prev) => !prev); }}
        className="w-8 h-8 rounded-full flex items-center justify-center text-[#101828] hover:bg-[#F2F4F7] transition cursor-pointer"
        aria-label="Shooting day actions"
      >
        <MoreHorizontal className="w-5 h-5" />
      </button>

      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} aria-label="Close actions menu" />
          <div
            className={`absolute z-50 bottom-10 ${align === "right" ? "right-0" : "left-0"} w-[184px] rounded-[14px] border border-[#E4E7EC] bg-white p-2 shadow-[0_14px_30px_rgba(16,24,40,0.16)]`}
          >
            <button
              type="button"
              onClick={() => { setOpen(false); onView(); }}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-[#344054] hover:bg-[#F9FAFB] transition cursor-pointer"
            >
              <Eye className="w-[18px] h-[18px]" /> View
            </button>
            <button
              type="button"
              onClick={() => { setOpen(false); onEdit(); }}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-[#344054] hover:bg-[#F9FAFB] transition cursor-pointer"
            >
              <Pencil className="w-[18px] h-[18px]" /> Edit
            </button>
            <div className="my-1 border-t border-[#EAECF0]" />
            <button
              type="button"
              onClick={() => { setOpen(false); onCancel(); }}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-[#D92D20] hover:bg-[#FEF3F2] transition cursor-pointer"
            >
              <CircleX className="w-[18px] h-[18px]" /> Cancel Shoot Day
            </button>
          </div>
        </>
      )}
    </div>
  );
}


function CancelShootDayDialog({
  dayNumber,
  loading,
  onClose,
  onConfirm,
}: {
  dayNumber: number;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-[440px] overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-[0_20px_45px_rgba(16,24,40,0.22)]">
        <div className="flex items-start gap-4 px-6 pb-5 pt-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3F2]">
            <CircleX className="h-5 w-5 text-[#F04438]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-[18px] font-semibold leading-6 text-[#101828]">Cancel Shooting Day</h2>
            <p className="mt-2 text-[13px] leading-5 text-[#667085]">
              Are you sure you want to cancel this Shooting Day {dayNumber}?
            </p>
            <p className="text-[12px] leading-5 text-[#98A2B3]">
              All associated data will be permanently removed.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#667085] transition hover:bg-[#F2F4F7] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close cancel confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#EAECF0] bg-[#FCFCFD] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-9 rounded-lg border border-[#D0D5DD] bg-white px-4 text-[13px] font-semibold text-[#344054] shadow-sm transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#F04438] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#D92D20] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {loading ? "Cancelling..." : "Cancel Shoot Day"}
          </button>
        </div>
      </div>
    </div>
  );
}