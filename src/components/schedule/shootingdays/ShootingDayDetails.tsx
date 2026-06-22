"use client";

import { format, parseISO } from "date-fns";
import { Clock, Download, FileText, MapPin, Search, Send, Sun, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { fetchBreakdownListingRaw, useStripBoardStore } from "@/store/useStripBoardStore";
import type { StripboardDay } from "@/store/useStripBoardStore";

function parseSceneLabel(label: string) {
  const match = label.match(/^(INT|EXT)[./\s-]+(.+?)(?:\s*[-–]\s*(DAY|NIGHT|DUSK|DAWN|CONTINUOUS|LATER|MORNING|EVENING))?$/i);
  if (match) return { set: match[2].trim(), intExt: match[1].toUpperCase(), dayNight: match[3]?.toUpperCase() ?? "DAY" };
  return { set: label, intExt: "INT", dayNight: "DAY" };
}


function statusBadge(status: string) {
  const s = status?.toUpperCase() ?? "";
  if (s === "VIEWED" || s === "ACKNOWLEDGED" || s === "READ")
    return { bg: "#F0FDF4", border: "#DCFCE7", text: "#15803D", label: "ACKNOWLEDGED" };
  if (s === "PENDING" || s === "SENT")
    return { bg: "#FFFBEB", border: "#FEF3C7", text: "#B45309", label: "PENDING" };
  return { bg: "rgba(227,233,236,0.6)", border: "transparent", text: "#586064", label: "NOT YET OPENED" };
}

function initials(name: string) {
  return (name ?? "?").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join("");
}

const AVATAR_COLORS = [
  { bg: "#F0F9FF", color: "#2563EB" },
  { bg: "#F0FFF4", color: "#16A34A" },
  { bg: "rgba(84,94,118,0.1)", color: "#545E76" },
  { bg: "#FFEDD5", color: "#EA580C" },
  { bg: "#DBEAFE", color: "#2563EB" },
  { bg: "#F3E8FF", color: "#9333EA" },
];

interface TrackMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  bg: string;
  color: string;
  status: string;
  time: string;
}

interface Props {
  day: StripboardDay;
  dayIndex: number;
  location: string;
  v2Day?: any;
  onClose: () => void;
  onDownloadPDF: () => void;
}

const DEFAULT_CALL_SHEETS = [
  { id: "regular-call", name: "Regular Call", from_time: "07:00", to_time: "18:00" },
  { id: "night-call",   name: "Night Call",   from_time: "19:00", to_time: "03:00" },
];

function fmtTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}:${m.toString().padStart(2, "0")} ${suffix}`;
}

export default function ShootingDayDetails({ day, dayIndex, location, v2Day, onClose, onDownloadPDF }: Props) {
  const { activeStripboardId, breakdownScenes } = useStripBoardStore();

  const callSheetOptions = (v2Day?.call_sheets?.length > 0 ? v2Day.call_sheets : null) ?? (day.call_sheets?.length > 0 ? day.call_sheets : DEFAULT_CALL_SHEETS);
  const [activeCSId, setActiveCSId] = useState(callSheetOptions[0]?.id ?? "regular-call");

  const [filter, setFilter] = useState<"ALL" | "CAST & CREW" | "PENDING">("ALL");
  const [search, setSearch] = useState("");
  const [members, setMembers] = useState<TrackMember[]>([]);
  const [loadingTrack, setLoadingTrack] = useState(false);
  // cached track data (same per stripboard, no need to re-fetch on tab switch)
  const [trackData, setTrackData] = useState<any[]>([]);
  const [trackLoaded, setTrackLoaded] = useState(false);
  // pageMap: breakdownSceneId → pages string
  const [pageMap, setPageMap] = useState<Record<string, string>>({});

  // Reset active call sheet when day changes
  useEffect(() => {
    setActiveCSId(callSheetOptions[0]?.id ?? "regular-call");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.id]);

  // Re-initialize activeCSId when v2Day loads (store IDs may not match v2 IDs)
  useEffect(() => {
    if (!v2Day?.call_sheets?.length) return;
    const validIds = v2Day.call_sheets.map((c: any) => String(c.id));
    if (!validIds.includes(String(activeCSId))) {
      setActiveCSId(String(v2Day.call_sheets[0].id));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v2Day]);

  // Fetch pages from breakdown listing
  useEffect(() => {
    if (!activeStripboardId) return;
    const screenplayId = useStripBoardStore.getState().screenplays[0]?.id;
    if (!screenplayId) return;
    fetchBreakdownListingRaw(screenplayId)
      .then((list) => {
        const map: Record<string, string> = {};
        list.forEach((s: any) => { if (s?.id && s?.pages) map[String(s.id)] = String(s.pages); });
        setPageMap(map);
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStripboardId]);

  // Fetch track data once per stripboard (same data regardless of active call sheet)
  useEffect(() => {
    if (!activeStripboardId) { setTrackData([]); setTrackLoaded(true); return; }
    apiClient
      .get(DJANGO_STRIPBOARD.track(), { params: { stripboard_master: activeStripboardId } })
      .then((res: any) => {
        const raw = res?.data;
        const list: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : Array.isArray(raw?.results) ? raw.results : [];
        setTrackData(list);
        setTrackLoaded(true);
      })
      .catch(() => { setTrackData([]); setTrackLoaded(true); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStripboardId]);

  // Rebuild members whenever call sheet tab changes (no extra API call)
  useEffect(() => {
    if (!trackLoaded) return;
    const cs = (v2Day?.call_sheets ?? []).find((c: any) => String(c.id) === activeCSId);
    if (!cs) { setMembers([]); setLoadingTrack(false); return; }

    const casts: any[] = cs.casts ?? [];
    const crews: any[] = cs.crews ?? [];

    const viewedNames = new Set<string>(trackData.map((t: any) => (t?.user?.name ?? t?.name ?? "").toLowerCase()).filter(Boolean));
    const viewedAt: Record<string, string> = {};
    trackData.forEach((t: any) => {
      const name = (t?.user?.name ?? t?.name ?? "").toLowerCase();
      if (name && !viewedAt[name]) viewedAt[name] = t.created_at ?? "";
    });

    const castMembers: TrackMember[] = casts.map((r: any, i: number) => {
      const name = r.artist || r.character || `Cast ${i + 1}`;
      const nameLower = name.toLowerCase();
      const viewed = viewedNames.has(nameLower);
      const at = viewedAt[nameLower] ? format(new Date(viewedAt[nameLower]), "h:mm a") : "—";
      const palette = AVATAR_COLORS[i % AVATAR_COLORS.length];
      return { id: String(r.id ?? i), name, role: r.character || "Cast", initials: initials(name), bg: palette.bg, color: palette.color, status: viewed ? "VIEWED" : "PENDING", time: viewed ? at : "—" };
    });
    const crewMembers: TrackMember[] = crews.map((r: any, i: number) => {
      const name = r.name || `Crew ${i + 1}`;
      const nameLower = name.toLowerCase();
      const viewed = viewedNames.has(nameLower);
      const at = viewedAt[nameLower] ? format(new Date(viewedAt[nameLower]), "h:mm a") : "—";
      const palette = AVATAR_COLORS[(castMembers.length + i) % AVATAR_COLORS.length];
      return { id: String(r.id ?? `crew-${i}`), name, role: r.role || r.department || "Crew", initials: initials(name), bg: palette.bg, color: palette.color, status: viewed ? "VIEWED" : "PENDING", time: viewed ? at : "—" };
    });
    setMembers([...castMembers, ...crewMembers]);
    setLoadingTrack(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCSId, v2Day, trackLoaded, trackData]);

  const dateLabel = day.date ? format(parseISO(day.date), "MMM d, yyyy") : `Day ${dayIndex}`;
  const acknowledged = members.filter(m => m.status === "VIEWED" || m.status === "ACKNOWLEDGED").length;
  const pending = members.length - acknowledged;

  const visibleMembers = members.filter(m => {
    if (filter === "PENDING" && (m.status === "VIEWED" || m.status === "ACKNOWLEDGED")) return false;
    if (search.trim()) return m.name.toLowerCase().includes(search.toLowerCase()) || m.role.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  // Scenes come directly from v2 call sheet data — no filtering needed
  const activeCS = (v2Day?.call_sheets ?? []).find((c: any) => String(c.id) === activeCSId) ?? null;
  const enrichedScenes = (activeCS?.scenes ?? []).map((placement: any) => {
    const sc = placement.breakdown ?? {};
    const scId = sc.id ? String(sc.id) : "";
    const storePages = scId ? breakdownScenes.find(s => String(s.id) === scId)?.pages : "";
    const pages = sc.pages || storePages || (scId ? pageMap[scId] : "") || "";
    return { ...placement, breakdown: { ...sc, pages } };
  });
  const deptReqs: any[] = activeCS?.departments ?? [];
  const rentalEquipment: any[] = activeCS?.rental_equipment ?? [];
  const generalNote: string = activeCS?.note ?? "";
  const generalAttachments: any[] = activeCS?.attachments ?? [];
  const locations: any[] = activeCS?.locations ?? [];

  function fileUrl(file: any): string {
    return typeof file === "string" ? file : file?.file ?? "";
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
      <div className="flex flex-col bg-white rounded-lg overflow-hidden"
        style={{ width: 960, maxWidth: "100%", maxHeight: "95vh", boxShadow: "0px 25px 50px -12px rgba(0,0,0,0.25)" }}>

        {/* ── Header ── */}
        <div className="flex justify-between items-start px-6 py-5 border-b border-[#E3E9EC] shrink-0">
          <div className="flex flex-col gap-2">
            {/* Title row */}
            <div className="flex items-center gap-3">
              <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 800, fontSize: 30, lineHeight: "36px", letterSpacing: "-0.75px", color: "#2B3437" }}>
                Shooting Day {dayIndex}
              </span>
              {(() => {
                const s = (day.status ?? "").toLowerCase();
                const cfg = s === "completed"
                  ? { bg: "#16A34A", label: "Completed" }
                  : s === "in_progress" || s === "in progress"
                  ? { bg: "#2563EB", label: "In Progress" }
                  : { bg: "#7C3AED", label: "Planned" };
                return (
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full" style={{ background: cfg.bg }}>
                    <div className="rounded-full bg-white" style={{ width: 10, height: 10 }} />
                    <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 10, letterSpacing: "0.5px", textTransform: "uppercase", color: "#FFFFFF" }}>
                      {cfg.label}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Date + location */}
            <div className="flex items-center gap-2">
              <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 14, color: "#2B3437" }}>{dateLabel}</span>
              <span style={{ color: "rgba(171,179,183,0.6)", fontWeight: 600, fontSize: 14 }}>·</span>
              <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 12, color: "#586064" }}>{locations.length > 0 ? locations.map((l: any) => l.name).filter(Boolean).join(", ") : location}</span>
            </div>

            {/* Call-sheet tab switcher */}
            <div className="flex items-center gap-1" style={{ background: "#F3F4F6", borderRadius: 10, padding: "4px 4px 4px 4px", width: "fit-content" }}>
              {callSheetOptions.map((cs: any) => {
                const active = cs.id === activeCSId;
                const timeLabel = `${fmtTime(cs.from_time ?? "")}–${fmtTime(cs.to_time ?? "")}`;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCSId(cs.id)}
                    className="relative flex items-center justify-center px-3 transition-all cursor-pointer"
                    style={{
                      height: active ? 26 : 23,
                      borderRadius: 8,
                      background: active ? "#FFFFFF" : "transparent",
                      boxShadow: active ? "0px 1px 3px rgba(0,0,0,0.1),0px 1px 2px -1px rgba(0,0,0,0.1)" : "none",
                    }}
                  >
                    <span style={{
                      fontFamily: "Inter,sans-serif",
                      fontWeight: active ? 800 : 900,
                      fontSize: 12,
                      lineHeight: "16px",
                      letterSpacing: "0.275px",
                      textTransform: "uppercase",
                      color: active ? "#101828" : "#99A1AF",
                      whiteSpace: "nowrap",
                    }}>
                      {cs.name} {timeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button onClick={onClose} className="cursor-pointer hover:opacity-70 transition-opacity flex items-center justify-center rounded-xl" style={{ width: 30, height: 30, padding: 8 }}>
            <X style={{ width: 14, height: 14, color: "#586064" }} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div
          id="track-status-printable"
          className="flex-1 overflow-y-auto"
          style={{ background: "rgba(241,244,246,0.2)", scrollbarWidth: "thin" }}
        >
          <div className="flex flex-col gap-4 p-5">

            {/* Section 1 — Location + Sunrise/Sunset */}
            <div className="bg-white rounded-[4px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] px-5 py-4 flex flex-col gap-3">
              {(locations.length > 0 ? locations : [{ name: location, address: "", city: "", state: "" }]).map((loc: any, li: number) => (
                <div key={li} className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <MapPin style={{ width: 13, height: 17, color: "#48617E", flexShrink: 0 }} />
                    <div className="flex flex-col">
                      <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 800, fontSize: 16, lineHeight: "24px", color: "#1B263B" }}>{loc.name || location}</span>
                      <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 10, letterSpacing: "0.5px", textTransform: "uppercase", color: "#586064" }}>{[loc.address, loc.city, loc.state].filter(Boolean).join(", ") || "Primary shoot location"}</span>
                    </div>
                  </div>
                  {li === 0 && <div className="flex items-center gap-6 pl-6" style={{ borderLeft: "1px solid rgba(171,179,183,0.2)" }}>
                  {[{ label: "SUNRISE", time: "6:24 AM", color: "#F59E0B" }, { label: "SUNSET", time: "7:18 PM", color: "#FB923C" }].map(({ label, time, color }) => (
                    <div key={label} className="flex items-center gap-2">
                      <Sun style={{ width: 16, height: 16, color }} />
                      <div className="flex flex-col gap-0.5">
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 900, fontSize: 9, letterSpacing: "0.9px", textTransform: "uppercase", color: "rgba(88,96,100,0.7)" }}>{label}</span>
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 14, lineHeight: "20px", color: "#1B263B" }}>{time}</span>
                      </div>
                    </div>
                  ))}
                  </div>}
                </div>
              ))}
            </div>

            {/* Section 2 — Scene Breakdown (pages from breakdownScenes) */}
            <div className="bg-white rounded-[4px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <FileText style={{ width: 12, height: 12, color: "rgba(88,96,100,0.8)" }} />
                <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 700, fontSize: 10, lineHeight: "15px", letterSpacing: "2px", textTransform: "uppercase", color: "rgba(88,96,100,0.8)" }}>
                  Scene Breakdown
                </span>
              </div>
              <div>
                <div className="flex border-b border-[rgba(171,179,183,0.1)]">
                  {[
                    { label: "Scene", w: 107, right: false },
                    { label: "Set",   w: 109, right: false },
                    { label: "D/N",   w: 125, right: false },
                    { label: "Description", w: 0, right: false, flex: true },
                    { label: "Pages", w: 108, right: true },
                  ].map(col => (
                    <div key={col.label} style={{ width: col.flex ? undefined : col.w, flex: col.flex ? 1 : undefined, padding: "1px 4px 8px", textAlign: col.right ? "right" : "left" }}>
                      <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 9, lineHeight: "11px", letterSpacing: "0.9px", textTransform: "uppercase", color: "rgba(115,124,127,0.7)" }}>
                        {col.label}
                      </span>
                    </div>
                  ))}
                </div>
                {!v2Day ? (
                  <div className="py-4 text-center text-sm text-gray-400">Loading scenes...</div>
                ) : enrichedScenes.length === 0 ? (
                  <div className="py-4 text-center text-sm text-gray-400">No scenes scheduled</div>
                ) : enrichedScenes.slice(0, 5).map((pl: any, i: number) => {
                  const sc = pl.breakdown;
                  if (!sc) return null;
                  const { set, intExt, dayNight } = parseSceneLabel(sc.scene_label);
                  return (
                    <div key={pl.id} className="flex" style={{ borderTop: i > 0 ? "1px solid #F1F4F6" : undefined }}>
                      <div style={{ width: 107, padding: "12px 4px 13px" }}><span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 14, color: "#48617E" }}>{sc.scene_number}</span></div>
                      <div style={{ width: 109, padding: "12px 4px 13px" }}><span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 14, color: "#586064" }}>{intExt}</span></div>
                      <div style={{ width: 125, padding: "12px 4px 13px" }}><span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 14, color: "#586064" }}>{dayNight}</span></div>
                      <div style={{ flex: 1, padding: "12px 4px 13px" }}><span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 14, color: "#2B3437" }}>{set}</span></div>
                      <div style={{ width: 108, padding: "12px 4px 13px", textAlign: "right" }}>
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 14, color: "#586064" }}>{sc.pages || "—"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 3 — Cast & Crew Acknowledgements (from track-stripboards API) */}
            <div className="bg-white rounded-[4px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden">
              <div className="flex justify-between items-center px-5 py-4 border-b border-[#E3E9EC]">
                <div className="flex flex-col gap-0.5">
                  <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 800, fontSize: 16, lineHeight: "20px", color: "#2B3437" }}>Cast & Crew Acknowledgements</span>
                  <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 10, color: "#586064" }}>
                    {loadingTrack ? "Loading..." : `${members.length} members notified via app, email and SMS`}
                  </span>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-[6px]" style={{ background: "#F1F4F6", border: "1px solid rgba(171,179,183,0.1)" }}>
                  {[
                    { label: "TOTAL",   value: members.length, lc: "#586064",  vc: "#2B3437" },
                    { label: "READ",    value: acknowledged,   lc: "#16A34A",  vc: "#15803D" },
                    { label: "PENDING", value: pending,        lc: "#D97706",  vc: "#B45309" },
                  ].map((s, i) => (
                    <div key={s.label} className="flex items-center">
                      {i > 0 && <div className="self-stretch mx-0.5" style={{ width: 1, background: "rgba(171,179,183,0.3)" }} />}
                      <div className="flex items-baseline gap-1.5 px-3 py-1">
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 9, letterSpacing: "-0.225px", textTransform: "uppercase", color: s.lc }}>{s.label}</span>
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 900, fontSize: 12, color: s.vc }}>{s.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Filter bar */}
              <div className="flex justify-between items-center px-5 border-b border-[#E3E9EC]" style={{ height: 59, background: "rgba(248,250,252,0.5)" }}>
                <div className="flex items-center gap-2">
                  {(["ALL", "CAST & CREW", "PENDING"] as const).map(tab => (
                    <button key={tab} type="button" onClick={() => setFilter(tab)} className="cursor-pointer transition-all"
                      style={{ padding: "4px 12px", borderRadius: 6, background: filter === tab ? "#48617E" : "transparent", boxShadow: filter === tab ? "0 1px 2px rgba(0,0,0,0.05)" : "none" }}>
                      <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 10, letterSpacing: "0.5px", textTransform: "uppercase", color: filter === tab ? "#FFFFFF" : "#586064" }}>{tab}</span>
                    </button>
                  ))}
                </div>
                <div className="relative" style={{ width: 160 }}>
                  <Search className="absolute" style={{ width: 10.5, height: 10.5, color: "#737C7F", left: 8, top: "50%", transform: "translateY(-50%)" }} />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search team..."
                    className="w-full outline-none"
                    style={{ padding: "12px 12px 12px 28px", height: 38, border: "1px solid rgba(171,179,183,0.2)", borderRadius: 4, fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 10, color: "#6B7280", background: "#FFFFFF" }} />
                </div>
              </div>
              {/* Table */}
              <div style={{ maxHeight: 300, overflowY: "auto", scrollbarWidth: "thin" }}>
                <div className="flex sticky top-0 z-10 border-b border-[rgba(171,179,183,0.1)]" style={{ background: "rgba(241,244,246,0.4)", backdropFilter: "blur(6px)" }}>
                  {[
                    { label: "Member",    style: { width: 344, paddingLeft: 20, paddingRight: 8,  textAlign: "left"  as const } },
                    { label: "Type",      style: { width: 67,  padding: 8,                        textAlign: "center" as const } },
                    { label: "Status",    style: { width: 172, padding: 8,                        textAlign: "left"  as const } },
                    { label: "Viewed At", style: { width: 171, padding: 8,                        textAlign: "left"  as const } },
                    { label: "Action",    style: { width: 163, paddingLeft: 8, paddingRight: 20,  textAlign: "right" as const } },
                  ].map(col => (
                    <div key={col.label} style={{ ...col.style, paddingTop: 8, paddingBottom: 8, flexShrink: 0 }}>
                      <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 9, lineHeight: "11px", letterSpacing: "0.9px", textTransform: "uppercase", color: "rgba(88,96,100,0.8)" }}>{col.label}</span>
                    </div>
                  ))}
                </div>
                {loadingTrack ? (
                  <div className="flex items-center justify-center py-8 text-sm text-gray-400">Loading acknowledgements...</div>
                ) : visibleMembers.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-sm text-gray-400">No members found</div>
                ) : visibleMembers.map((m, i) => {
                  const badge = statusBadge(m.status);
                  return (
                    <div key={m.id} className="flex items-center" style={{ paddingLeft: 20, gap: 20, height: 49, borderTop: i > 0 ? "1px solid #F1F4F6" : undefined }}>
                      <div className="flex items-center gap-3" style={{ width: 304, flexShrink: 0 }}>
                        <div className="flex items-center justify-center rounded-xl shrink-0" style={{ width: 28, height: 28, background: m.bg }}>
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 10, color: m.color, textAlign: "center" }}>{m.initials}</span>
                        </div>
                        <div className="flex flex-col">
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 12, lineHeight: "16px", color: "#2B3437" }}>{m.name}</span>
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 9, lineHeight: "11px", letterSpacing: "0.225px", textTransform: "uppercase", color: "#586064" }}>{m.role}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-center" style={{ width: 67, flexShrink: 0 }}>
                        <Users style={{ width: 13, height: 11, color: "rgba(72,97,126,0.6)" }} />
                      </div>
                      <div className="flex items-center" style={{ width: 152, paddingRight: 20, flexShrink: 0 }}>
                        <div className="flex items-center rounded-full" style={{ padding: "2px 8px", background: badge.bg, border: `1px solid ${badge.border}` }}>
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 900, fontSize: 9, lineHeight: "11px", textTransform: "uppercase", color: badge.text }}>{badge.label}</span>
                        </div>
                      </div>
                      <div className="flex items-center" style={{ width: 151, paddingRight: 20, flexShrink: 0 }}>
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 500, fontSize: 10, lineHeight: "12px", color: "#586064" }}>{m.time}</span>
                      </div>
                      <div className="flex items-center justify-end" style={{ width: 143, paddingRight: 20, flexShrink: 0 }}>
                        <button className="cursor-pointer hover:opacity-70 transition-opacity">
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 9, lineHeight: "11px", letterSpacing: "0.9px", textTransform: "uppercase", color: "#48617E" }}>VIEW</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 4 — General Notes + Attachments */}
            {(generalNote || generalAttachments.length > 0) && (
              <div className="bg-white rounded-[8px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col gap-3">
                <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 700, fontSize: 16, lineHeight: "24px", color: "#1E293B" }}>General Notes / Agenda</span>
                {generalNote && (
                  <div className="flex flex-col gap-3 rounded-[4px]" style={{ padding: "15px 16px 16px", background: "rgba(248,250,252,0.5)", border: "1px solid #F1F5F9" }}>
                    <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 12, lineHeight: "16px", color: "#334155" }}>
                      {generalNote}
                    </span>
                  </div>
                )}
                {generalAttachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {generalAttachments.map((att: any, ai: number) => (
                      <a key={att.id ?? fileUrl(att)} href={fileUrl(att)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 rounded-[4px] hover:opacity-80 transition-opacity"
                        style={{ padding: "4px 10px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                        <Download style={{ width: 10, height: 10, color: "#64748B" }} />
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 10, letterSpacing: "-0.2px", color: "#475569" }}>
                          Attachment {ai + 1}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Section 5 — Rental Equipment */}
            {rentalEquipment.length > 0 && (
              <div className="bg-white rounded-[4px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <FileText style={{ width: 12, height: 12, color: "rgba(88,96,100,0.8)" }} />
                  <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 700, fontSize: 10, lineHeight: "15px", letterSpacing: "2px", textTransform: "uppercase", color: "rgba(88,96,100,0.8)" }}>
                    Rental Equipment
                  </span>
                </div>
                {rentalEquipment.map((rental: any, ri: number) => (
                  <div key={rental.id ?? ri} className="flex flex-col gap-2">
                    <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 12, color: "#2B3437" }}>
                      {rental.agency_name || (rental.agency ? `Agency ${String(rental.agency).slice(0, 8)}` : `Rental ${ri + 1}`)}
                    </span>
                    <div className="flex flex-col gap-1">
                      {(rental.items ?? []).length === 0 ? (
                        <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 12, color: "#94A3B8" }}>No items listed</span>
                      ) : (rental.items ?? []).map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between" style={{ padding: "6px 0", borderBottom: "1px solid #F1F4F6" }}>
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 13, color: "#586064" }}>{item.name}</span>
                          <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 600, fontSize: 13, color: "#2B3437" }}>×{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Section 6 — Departmental Requirements */}
            {deptReqs.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 px-1">
                  <FileText style={{ width: 12, height: 13, color: "#475569" }} />
                  <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 900, fontSize: 10, lineHeight: "15px", letterSpacing: "2px", textTransform: "uppercase", color: "#64748B" }}>
                    Departmental Requirements
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {deptReqs.map((dept: any) => (
                    <div key={dept.id} className="bg-white rounded-[8px] border border-[rgba(171,179,183,0.1)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col justify-between" style={{ minHeight: 120 }}>
                      <div className="flex flex-col gap-2.5 pb-3">
                        <div className="flex items-center gap-2">
                          <FileText style={{ width: 15, height: 12, color: "#475569" }} />
                          <span style={{ fontFamily: "Manrope,Inter,sans-serif", fontWeight: 700, fontSize: 13, lineHeight: "20px", letterSpacing: "0.325px", textTransform: "uppercase", color: "#1E293B" }}>{dept.name}</span>
                        </div>
                        {dept.description && (
                          <p style={{ fontFamily: "Inter,sans-serif", fontWeight: 400, fontSize: 11, lineHeight: "14px", color: "#475569" }}>{dept.description}</p>
                        )}
                      </div>
                      {(dept.document_files ?? []).length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(dept.document_files ?? []).map((file: any, fi: number) => (
                            <a key={file.id ?? fi} href={fileUrl(file)} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 w-fit rounded-[2px] hover:opacity-80 transition-opacity"
                              style={{ padding: "3px 8px", background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
                              <Download style={{ width: 9, height: 9, color: "#94A3B8" }} />
                              <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 8, lineHeight: "12px", letterSpacing: "-0.2px", textTransform: "uppercase", color: "#64748B" }}>
                                Attachment {fi + 1}
                              </span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* ── Footer ── */}
        <div className="flex justify-end items-center gap-4 px-6 border-t border-[#E3E9EC] shrink-0" style={{ height: 85, background: "#FFFFFF" }}>
          <button type="button" onClick={onClose} className="cursor-pointer hover:opacity-70 transition-opacity" style={{ padding: "10px 24px", borderRadius: 4 }}>
            <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 700, fontSize: 12, lineHeight: "16px", letterSpacing: "1.2px", textTransform: "uppercase", color: "#586064" }}>Cancel</span>
          </button>
          <button type="button" onClick={onDownloadPDF} className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" style={{ padding: "12px 24px", border: "2px solid #1E293B", borderRadius: 4 }}>
            <Download style={{ width: 10.5, height: 10.5, color: "#1E293B" }} />
            <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 900, fontSize: 12, lineHeight: "16px", letterSpacing: "1.8px", textTransform: "uppercase", color: "#1E293B" }}>Download PDF Report</span>
          </button>
          <button type="button" className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity" style={{ padding: "12px 32px", background: "#1E293B", borderRadius: 4, boxShadow: "0px 10px 15px -3px rgba(0,0,0,0.1),0px 4px 6px -4px rgba(0,0,0,0.1)" }}>
            <Send style={{ width: 9.33, height: 9.33, color: "#FFFFFF" }} />
            <span style={{ fontFamily: "Inter,sans-serif", fontWeight: 900, fontSize: 12, lineHeight: "16px", letterSpacing: "1.8px", textTransform: "uppercase", color: "#FFFFFF" }}>Resend to All Members</span>
          </button>
        </div>

      </div>
    </div>
  );
}
