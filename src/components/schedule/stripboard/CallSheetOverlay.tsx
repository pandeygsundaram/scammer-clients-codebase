"use client";

import { useState } from "react";
import { X, MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Paperclip, Clock, Sun, Printer, CheckCircle2, FileText, Users, ArrowRight, Search, Pencil, Check, Camera, Aperture, Move3D, Lightbulb, Wrench, Zap } from "lucide-react";
import type { StripboardDay, CallSheetCastRow, CallSheetCrewRow } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { format, parseISO } from "date-fns";
import toast from "react-hot-toast";
import TalentBudgetPicker from "@/components/schedule/stripboard/TalentBudgetPicker";

interface Props {
  day: StripboardDay;
  dayIndex: number;
  totalDays: number;
  onClose: () => void;
  onPublish: () => void;
  onPrev: () => void;
  onNext: () => void;
}

type CastRow = CallSheetCastRow;
type CrewRow = CallSheetCrewRow;

const DEPT_NOTES = ["Direction", "Camera & Lighting", "Art & Set", "Costume & Makeup"];
const DEFAULT_CALL_SHEETS = [
  { id: "regular-call", name: "Regular", from_time: "07:00", to_time: "18:00" },
  { id: "night-call", name: "Night", from_time: "19:00", to_time: "03:00" },
];
const CREW_ELEMENT_GROUPS = [
  {
    dept: "Direction",
    label: "Direction Department",
    members: [
      { id: "CRW-001", name: "Prashant Neel", role: "Director" },
      { id: "CRW-002", name: "Rishab Shetty", role: "Assoc. Director" },
      { id: "CRW-003", name: "Raj B. Shetty", role: "1st AD" },
      { id: "CRW-004", name: "Hemanth Rao", role: "Script Sup." },
    ],
  },
  {
    dept: "Camera",
    label: "Camera Department",
    members: [
      { id: "CRW-005", name: "Bhuvan Gowda", role: "DOP" },
      { id: "CRW-006", name: "Karthik", role: "Focus Puller" },
      { id: "CRW-007", name: "Arvind", role: "Gaffer" },
    ],
  },
  {
    dept: "Art",
    label: "Art Department",
    members: [
      { id: "CRW-008", name: "Ullas Hydur", role: "Art Director" },
      { id: "CRW-009", name: "Ravi", role: "Set Dresser" },
    ],
  },
];
const RENTAL_VENDORS = [
  {
    initials: "LC",
    name: "Lumiere Camera Rentals",
    contact: "Vikram Iyer",
    phone: "+91 98201 22345",
    items: [
      { name: "ARRI Alexa Mini LF", qty: 1, icon: Camera, iconClass: "bg-blue-50 text-blue-600" },
      { name: "Cooke S4/i 32mm", qty: 1, icon: Aperture, iconClass: "bg-violet-50 text-violet-600" },
      { name: "Zeiss Supreme 50mm", qty: 1, icon: Aperture, iconClass: "bg-violet-50 text-violet-600" },
      { name: "DJI Ronin 4D", qty: 1, icon: Move3D, iconClass: "bg-cyan-50 text-cyan-600" },
    ],
    tags: [
      { label: "Camera 1", icon: Camera, className: "bg-blue-50 text-blue-700" },
      { label: "Lens 2", icon: Aperture, className: "bg-violet-50 text-violet-700" },
      { label: "Stabilizer 1", icon: Move3D, className: "bg-cyan-50 text-cyan-700" },
    ],
  },
  {
    initials: "SG",
    name: "Skyline Grip & Lighting",
    contact: "Mahesh Pawar",
    phone: "+91 97400 11220",
    items: [
      { name: "ARRI SkyPanel S60-C", qty: 4, icon: Lightbulb, iconClass: "bg-amber-50 text-amber-600" },
      { name: "Aputure 600D Pro", qty: 2, icon: Lightbulb, iconClass: "bg-amber-50 text-amber-600" },
      { name: "C-Stand Heavy Duty", qty: 8, icon: Wrench, iconClass: "bg-stone-50 text-stone-600" },
      { name: "62 KVA Silent Genset", qty: 1, icon: Zap, iconClass: "bg-yellow-50 text-yellow-600" },
    ],
    tags: [
      { label: "Lighting 6", icon: Lightbulb, className: "bg-amber-50 text-amber-700" },
      { label: "Grip 8", icon: Wrench, className: "bg-stone-100 text-stone-700" },
      { label: "Generator 1", icon: Zap, className: "bg-yellow-50 text-yellow-700" },
    ],
  },
];

function parseDayNight(label: string) { return /\bNIGHT\b/i.test(label) ? "NIGHT" : "DAY"; }
function parseIntExt(label: string) { return /\bEXT\b/i.test(label) ? "EXT" : "INT"; }
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "—";
}
function crewAvatarColor(seed: string) {
  const colors = ["#B63BCE", "#4880FF", "#059669", "#EA580C", "#DC2626", "#4F46E5"];
  const total = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return colors[total % colors.length];
}
function formatCallTime(time?: string) {
  const [hourRaw = "0", minuteRaw = "00"] = (time ?? "").slice(0, 5).split(":");
  const hour = Number(hourRaw);
  if (Number.isNaN(hour)) return time ?? "";
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour.toString().padStart(2, "0")}:${minuteRaw} ${suffix}`;
}

export default function CallSheetOverlay({ day, dayIndex, totalDays, onClose, onPublish, onPrev, onNext }: Props) {
  const { activeStripboardId, publishDay, publishStripboard, callSheetForms, saveCallSheetForm } = useStripBoardStore();

  const cached = callSheetForms[day.id];

  function defaultCall() {
    if (cached?.generalCall) return cached.generalCall;
    const t = day.call_sheets[0]?.from_time?.slice(0, 5);
    return t ? `${t} ${parseInt(t) < 12 ? "AM" : "PM"}` : "07:00 AM";
  }
  function defaultWrap() {
    if (cached?.estWrap) return cached.estWrap;
    const t = day.call_sheets[0]?.to_time?.slice(0, 5);
    return t ? `${t} ${parseInt(t) < 12 ? "AM" : "PM"}` : "06:00 PM";
  }

  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(day.status === "completed");
  const [location, setLocation] = useState(cached?.location ?? "Film City");
  const [locationDetail, setLocationDetail] = useState(cached?.locationDetail ?? "Goregaon East\nMumbai, Maharashtra");
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState({
    name: "",
    area: "",
    city: "",
    state: "",
    link: "",
  });

  const [generalCall, setGeneralCall] = useState(defaultCall);
  const [readyToShoot, setReadyToShoot] = useState(cached?.readyToShoot ?? "08:00 AM");
  const [lunchStart, setLunchStart] = useState(cached?.lunchStart ?? "01:00 PM");
  const [lunchEnd, setLunchEnd] = useState(cached?.lunchEnd ?? "02:00 PM");
  const [estWrap, setEstWrap] = useState(defaultWrap);
  const [activeCallSheetId, setActiveCallSheetId] = useState("regular-call");

  const [castRows, setCastRows] = useState<CastRow[]>(cached?.castRows ?? []);
  const [crewRows, setCrewRows] = useState<CrewRow[]>(cached?.crewRows ?? []);
  const [generalNotes, setGeneralNotes] = useState(cached?.generalNotes ?? "");
  const [castNoteRowId, setCastNoteRowId] = useState<string | null>(null);
  const [castNotes, setCastNotes] = useState<Record<string, string>>({});

  const [crewPickerOpen, setCrewPickerOpen] = useState(false);
  const [crewElementOpen, setCrewElementOpen] = useState(false);
  const [crewElementSearch, setCrewElementSearch] = useState("");
  function handlePickedTalents(toAdd: any[]) {
    if (toAdd.length > 0) {
      const castAdds = toAdd.filter((t) => t.user_type !== "crew");
      const crewAdds = toAdd.filter((t) => t.user_type === "crew");
      if (castAdds.length > 0) {
        setCastRows((prev) => [
          ...prev,
          ...castAdds.map((t) => ({
            id: `picker-${t.id}-${Date.now()}`,
            character: t.user?.department ?? t.user_type ?? "",
            artist: t.screen_name ?? "—",
            pickup: "",
            onSet: "",
          })),
        ]);
      }
      if (crewAdds.length > 0) {
        setCrewRows((prev) => [
          ...prev,
          ...crewAdds.map((t) => ({
            id: `picker-${t.id}-${Date.now()}`,
            dept: t.user?.department ?? "",
            role: t.user?.role ?? t.user_type ?? "",
            name: t.screen_name ?? "—",
            pickup: "",
            onSet: "",
          })),
        ]);
      }
    }
  }

  const [deptNotes, setDeptNotes] = useState<Record<string, string>>(
    cached?.deptNotes ?? Object.fromEntries(DEPT_NOTES.map((d) => [d, ""]))
  );
  const activeCastNoteRow = castRows.find((row) => row.id === castNoteRowId) ?? null;

  function closeLocationModal() {
    setLocationModalOpen(false);
    setLocationDraft({ name: "", area: "", city: "", state: "", link: "" });
  }

  function saveLocationDraft() {
    if (!locationDraft.name.trim()) return;
    setLocation(locationDraft.name.trim());
    setLocationDetail(
      [locationDraft.area, [locationDraft.city, locationDraft.state].filter(Boolean).join(", ")]
        .filter(Boolean)
        .join("\n")
    );
    closeLocationModal();
  }

  function addCastRow() {
    setCastRows((r) => [
      ...r,
      {
        id: Date.now().toString(),
        character: "ROLE",
        artist: "New Artist",
        pickup: "TBD",
        onSet: activeGeneralCall,
      },
    ]);
  }
  function removeCastRow(id: string) { setCastRows((r) => r.filter((c) => c.id !== id)); }
  function updateCast(id: string, field: keyof CastRow, val: string) {
    setCastRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
  }

  function addCrewRow() {
    setCrewRows((r) => [...r, { id: Date.now().toString(), dept: "", role: "", name: "", pickup: "", onSet: "" }]);
  }
  function addCrewElement(dept: string, member: { id: string; name: string; role: string }) {
    setCrewRows((rows) => {
      if (rows.some((row) => row.id === member.id)) return rows;
      return [
        ...rows,
        {
          id: member.id,
          dept,
          role: member.role,
          name: member.name,
          pickup: "",
          onSet: activeGeneralCall,
        },
      ];
    });
  }
  function removeCrewRow(id: string) { setCrewRows((r) => r.filter((c) => c.id !== id)); }
  function updateCrew(id: string, field: keyof CrewRow, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
  }
  function updateCrewId(id: string, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, id: val } : c));
  }

  function handleDownloadPDF() {
    const content = document.getElementById("call-sheet-printable");
    if (!content) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`
      <html><head><title>Call Sheet – Day ${day.day}</title>
      <style>
        body { font-family: sans-serif; padding: 24px; color: #111; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { padding: 6px 10px; border-bottom: 1px solid #eee; text-align: left; }
        th { font-weight: 700; font-size: 10px; text-transform: uppercase; color: #666; }
        h1 { font-size: 20px; font-weight: 900; margin-bottom: 4px; }
        h2 { font-size: 13px; font-weight: 700; margin: 16px 0 8px; color: #444; }
        .meta { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 16px; background: #f9fafb; padding: 12px; border-radius: 8px; }
        .meta-label { font-size: 10px; text-transform: uppercase; color: #9ca3af; font-weight: 700; }
        .meta-val { font-weight: 600; }
      </style></head><body>${content.innerHTML}</body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  }

  async function handlePublish() {
    setPublishing(true);
    saveCallSheetForm(day.id, {
      location, locationDetail, generalCall, readyToShoot,
      lunchStart, lunchEnd, estWrap, castRows, crewRows, generalNotes, deptNotes,
    });
    const dayOk = await publishDay(day.id);
    if (activeStripboardId) {
      const deptReqs = Object.entries(deptNotes)
        .filter(([, desc]) => desc.trim())
        .map(([name, description]) => ({ name, description }));
      const payload = [{
        id: day.id,
        note: generalNotes,
        interval: { title: "Lunch", time: `${lunchStart} to ${lunchEnd}` },
        casts: castRows.map((c) => ({
          character: c.character,
          artist: c.artist,
          pickup_time: c.pickup,
          onset_time: c.onSet,
        })),
        crews: crewRows.map((c) => ({
          department: c.dept,
          role: c.role,
          name: c.name,
          pickup_time: c.pickup,
          onset_time: c.onSet,
        })),
        department_requirements: deptReqs,
      }];
      await publishStripboard(activeStripboardId, payload);
    }
    setPublishing(false);
    if (dayOk) {
      onPublish();
      setPublished(true);
    } else {
      toast.error("Failed to publish call sheet. Please try again.");
    }
  }

  const enabledBlocks = day.call_sheets ?? [];
  const callSheetOptions = [
    ...DEFAULT_CALL_SHEETS,
    ...enabledBlocks.filter((cs) => {
      const normalizedName = cs.name.trim().toLowerCase();
      return normalizedName !== "regular" && normalizedName !== "night";
    }),
  ];
  const activeCallSheet = callSheetOptions.find((cs) => cs.id === activeCallSheetId) ?? callSheetOptions[0];
  const activeGeneralCall = formatCallTime(activeCallSheet?.from_time) || generalCall;
  const activeEstWrap = formatCallTime(activeCallSheet?.to_time) || estWrap;
  const dateLabel = format(parseISO(day.date), "EEEE, d MMM yyyy").toUpperCase();
  const totalPages = day.scenes.reduce((acc, p) => {
    const n = parseFloat(p.breakdown?.pages ?? "0");
    return acc + (isNaN(n) ? 0 : n);
  }, 0);

  // ── Published success screen ──────────────────────────────────────────────
  if (published) {
    return (
      <div className="fixed inset-0 z-50 flex h-screen">
        <div className="flex-1 bg-black/40 h-full" onClick={onClose} />
        <div className="w-[620px] h-full bg-white flex flex-col shadow-2xl overflow-hidden">
          <div className="bg-[#4F6BF4] flex flex-col items-center justify-center px-8 py-10 flex-shrink-0">
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-4 shadow-md">
              <svg className="w-7 h-7 text-[#4F6BF4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-white uppercase tracking-widest">Call Sheet Published</h1>
            <p className="text-sm text-blue-100 mt-1">
              Day {dayIndex} · {format(parseISO(day.date), "MMM d, yyyy")} · {day.scenes.length} scene{day.scenes.length !== 1 ? "s" : ""} scheduled
            </p>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto bg-gray-50">
            <div id="call-sheet-printable" className="p-6 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Distribution Report</p>
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full uppercase">Success</span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-gray-100 mb-4">
                  {[
                    { value: String(castRows.length + crewRows.length), label: "Total Sent" },
                    { value: String(crewRows.length), label: "Crew Members" },
                    { value: String(castRows.length), label: "Cast & Talent" },
                  ].map((s) => (
                    <div key={s.label} className="text-center px-4 first:pl-0 last:pr-0">
                      <p className="text-3xl font-black text-gray-900">{s.value}</p>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                  {[
                    { icon: "bell", color: "text-blue-400", label: "App Notifications" },
                    { icon: "email", color: "text-orange-400", label: "Email (PDF Attached)" },
                    { icon: "sms", color: "text-purple-400", label: "SMS Alerts" },
                  ].map((ch) => (
                    <div key={ch.label} className="flex items-center gap-1.5">
                      <div className={`w-3 h-3 rounded-full ${ch.color.replace("text-", "bg-")} opacity-70`} />
                      <span className="text-xs text-gray-500">{ch.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-[9px] font-bold text-gray-400 uppercase">Preview</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 mb-1.5">Day {dayIndex} : {format(parseISO(day.date), "MMM d, yyyy")}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-2 flex-wrap">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                      </svg>
                      Call: <span className="font-semibold text-gray-700">{activeGeneralCall}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                      </svg>
                      {location}
                    </span>
                    <span>{day.scenes.length} Scenes · {totalPages > 0 ? `${totalPages.toFixed(1)} Pages` : "—"}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {enabledBlocks.map((cs) => (
                      <span key={cs.id} className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded uppercase">
                        {cs.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0 bg-white border-t border-gray-100 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button onClick={handleDownloadPDF} className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF Report
              </button>
              <button className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                Share Report Link
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-full bg-[#4F6BF4] hover:bg-[#3d58e0] text-white font-black uppercase tracking-widest py-4 rounded-xl text-sm transition cursor-pointer flex items-center justify-center gap-2"
            >
              Shooting Days
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>

          <div className="flex-shrink-0 border-t border-gray-200 bg-white px-6 py-4 flex justify-end">
            <button
              onClick={onClose}
              className="text-sm font-semibold text-gray-500 hover:text-gray-700 transition cursor-pointer flex items-center gap-2"
            >
              Return to Dashboard
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main call sheet form ──────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex h-screen">
      <div className="flex-1 bg-black/40 h-full" onClick={onClose} />

      <div className="w-full sm:max-w-[960px] h-full bg-[#F9FAFB] flex flex-col text-gray-900 border-l border-gray-200 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-wide text-gray-900">Shooting Schedule Preview</h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              {format(parseISO(day.date), "EEEE, MMMM d, yyyy")} · Day {dayIndex} of {totalDays}
            </p>
          </div>
          <div className="flex items-center gap-2 mr-8">
            <div className="flex items-center border border-gray-300 rounded bg-white">
              <button
                onClick={onPrev}
                disabled={dayIndex <= 1}
                className="p-1.5 hover:bg-gray-100 disabled:opacity-30 border-r border-gray-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-3 text-xs font-bold uppercase w-28 text-center">Day {dayIndex}</div>
              <button
                onClick={onNext}
                disabled={dayIndex >= totalDays}
                className="p-1.5 hover:bg-gray-100 disabled:opacity-30 border-l border-gray-200 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => window.print()} className="p-2 text-gray-600 hover:bg-gray-100 rounded border border-gray-300 cursor-pointer">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 text-gray-600 hover:bg-gray-100 rounded border border-gray-300 cursor-pointer">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-8 bg-gray-100 flex justify-center items-start">
          <div className="w-full max-w-[850px] bg-white shadow-2xl p-12 min-h-[1000px] border border-gray-200 text-gray-900 relative space-y-8">
            {/* Dark top bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900" />

            {/* Call sheet block selector */}
            <div className="flex items-center gap-1 mb-3 bg-gray-100 rounded-lg p-1 w-fit">
              {callSheetOptions.map((cs) => {
                const active = cs.id === (activeCallSheet?.id ?? activeCallSheetId);
                const timeLabel = `${formatCallTime(cs.from_time)}–${formatCallTime(cs.to_time)}`;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCallSheetId(cs.id)}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-black uppercase tracking-wide transition-all ${
                      active
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    {cs.name} Call
                    <span className={`ml-1.5 text-[10px] font-medium normal-case tracking-normal ${active ? "text-gray-400" : "text-gray-300"}`}>
                      {timeLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Call sheet header */}
            <div className="flex justify-between items-end pb-5 border-b border-gray-200">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-tight leading-none">
                  {activeCallSheet?.name ?? "Regular"} Call
                </h1>
                <div className="flex items-center gap-2 mt-2 text-sm font-medium text-gray-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeGeneralCall} — {activeEstWrap}</span>
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-gray-500">
                  <span className="bg-gray-900 text-white px-2.5 py-0.5 rounded text-[10px] font-medium tracking-wide">DAY {dayIndex}</span>
                  <span className="text-gray-300">|</span>
                  <span className="uppercase tracking-wide">{dateLabel}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400 mb-0.5">Production</p>
                <p className="text-xl font-bold text-gray-900 tracking-tight">CineArtery Demo</p>
                <div className="mt-2 flex items-center justify-end gap-6">
                  <div className="text-right">
                    <p className="text-[9px] font-medium uppercase text-gray-400">Director</p>
                    <p className="text-xs font-bold uppercase text-gray-800">Rohan Mehra</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-medium uppercase text-gray-400">Producer</p>
                    <p className="text-xs font-bold uppercase text-gray-800">Arjun Kapoor</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-4 gap-0 border-y border-gray-300 divide-x divide-gray-300">
              {[
                { label: "GENERAL CALL", value: activeGeneralCall, setter: setGeneralCall, color: "text-blue-600" },
                { label: "READY TO SHOOT", value: readyToShoot, setter: setReadyToShoot, color: "text-gray-900" },
                { label: "LUNCH", value: `${lunchStart} – ${lunchEnd}`, setter: null, color: "text-gray-900" },
                { label: "EST. WRAP", value: activeEstWrap, setter: setEstWrap, color: "text-red-500" },
              ].map((item, idx) => (
                <div key={item.label} className={`text-center py-1.5 px-2 ${idx === 3 ? "bg-gray-50" : ""}`}>
                  <p className="text-[10px] font-semibold uppercase text-gray-500 tracking-widest mb-0.5">{item.label}</p>
                  {item.setter ? (
                    <input
                      value={item.value}
                      onChange={(e) => item.setter!(e.target.value)}
                      className={`font-bold w-full text-center outline-none bg-transparent border-b border-transparent focus:border-blue-300 transition leading-none text-[16px] ${item.color}`}
                    />
                  ) : (
                    <p className={`font-bold leading-none text-[16px] ${item.color}`}>{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Location + Atmospherics */}
            <div className="grid grid-cols-2 gap-8 mb-10">
              <div className="group/location">
                <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1 flex items-center justify-between">
                  <span>Location</span>
                  <button
                    type="button"
                    onClick={() => setLocationModalOpen(true)}
                    className="flex items-center gap-1 text-[9px] font-bold text-blue-600 hover:text-blue-800 border border-blue-300 hover:border-blue-500 rounded px-1.5 py-0.5 transition-colors"
                  >
                    <Plus className="w-[9px] h-[9px]" /> Add Address
                  </button>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-gray-900 leading-tight">{location}</p>
                    <p className="text-sm font-semibold text-gray-700 mt-0.5 whitespace-pre-line">{locationDetail}</p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${location} ${locationDetail}`.trim()
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[10px] font-bold text-blue-600 hover:underline mt-2 uppercase tracking-wide"
                    >
                      View on Google Maps
                    </a>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover/location:opacity-100 transition-opacity shrink-0 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        const [area = "", cityState = ""] = locationDetail.split("\n");
                        const [city = "", state = ""] = cityState.split(",").map((part) => part.trim());
                        setLocationDraft({ name: location, area, city, state, link: "" });
                        setLocationModalOpen(true);
                      }}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Edit address"
                    >
                      <Pencil className="w-[11px] h-[11px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLocation("Film City");
                        setLocationDetail("Goregaon East\nMumbai, Maharashtra");
                      }}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete address"
                    >
                      <Trash2 className="w-[11px] h-[11px]" />
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1">Atmospherics</p>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Sun className="w-5 h-5 text-amber-500" />
                    <span className="text-base font-bold text-gray-900">28°C • Clear</span>
                  </div>
                  <div className="text-right text-[10px] font-medium text-gray-500 uppercase leading-relaxed">
                    <div className="flex items-center gap-2 justify-end">
                      <span>Sunrise</span>
                      <span className="text-gray-900 font-bold ml-1">06:15 AM</span>
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                      <span>Sunset</span>
                      <span className="text-gray-900 font-bold ml-1">07:45 PM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Import Cast & Crew Members */}
            <div className="grid grid-cols-2 gap-4 mb-6 border-t border-gray-200 pt-6">
              <div className="col-span-2 mb-2 text-center">
                <p className="text-[14px] font-bold text-gray-500 uppercase tracking-wider mb-1">Import Cast & Crew Members</p>
                <p className="text-xs text-gray-400 font-normal">Select a source to populate your schedule with cast and crew details.</p>
              </div>
              <div className="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
                    <FileText className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-gray-900 uppercase tracking-wide">Approved Budget List</p>
                    <p className="text-[12px] font-medium text-gray-500">Import cast & crew from select budget list</p>
                  </div>
                </button>
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
                    <Users className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-gray-900 uppercase tracking-wide">Talent Database</p>
                    <p className="text-[12px] font-medium text-gray-500">Add cast & crew</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Shooting schedule table */}
            <div className="mb-8">
              <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <div className="flex items-center gap-3">
                  <p className="text-sm font-black uppercase tracking-widest text-gray-900">Shooting Schedule</p>
                  <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {day.scenes.length} scene{day.scenes.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-gray-400 italic">0 scenes on Night Call</span>
              </div>
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
                    <tr>
                      {["SCN", "SET / DESCRIPTION", "D/N", "I/E", "CAST", ""].map((h) => (
                        <th key={h || "action"} className="border-b border-r border-gray-800 px-3 py-2 text-left font-bold text-gray-600 uppercase text-[12px] tracking-wider last:border-r-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {day.scenes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-4 text-center text-gray-400">No scenes scheduled</td>
                      </tr>
                    ) : (
                      day.scenes.map((placement) => {
                        const sc = placement.breakdown;
                        if (!sc) return null;
                        return (
                          <tr key={placement.id} className="hover:bg-gray-50/50 group">
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center font-bold">{sc.scene_number}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3">
                              <div className="font-black uppercase text-xs mb-1 text-[14px] text-gray-900">{sc.scene_label}</div>
                            </td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseDayNight(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseIntExt(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-xs font-mono text-gray-600">
                              {(sc.characters ?? []).length > 0 ? (sc.characters ?? []).join(", ") : "1, 2"}
                            </td>
                            <td className="border-b border-gray-800 px-2 py-2 text-center">
                              <button type="button" title="Move to Night Call" className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-[#4880FF] flex flex-col items-center gap-0.5 mx-auto transition-colors">
                                <ArrowRight className="w-2.5 h-2.5" />
                                <span className="text-[8px] font-black uppercase tracking-wide whitespace-nowrap">Switch</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cast Call Times */}
            <div>
              <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <p className="text-sm font-black uppercase tracking-widest text-gray-900">Cast Call Times</p>
                <button onClick={addCastRow} className="text-[13px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors cursor-pointer">
                  <Plus className="w-3 h-3" /> Add Row
                </button>
              </div>
              <div className="rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-sm border-collapse border border-gray-800">
                  <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
                    <tr>
                      <th className="border-b border-r border-gray-800 px-3 py-2 w-12 text-center text-[12px]">#</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 w-16 text-center text-[12px]">Cast ID</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Character</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Artist</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">Pickup</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">On Set</th>
                      <th className="border-b border-r border-gray-800 px-2 py-2 w-10 text-center text-[12px]">Note</th>
                      <th className="border-b border-gray-800 px-2 py-2 w-8 text-center" />
                    </tr>
                  </thead>
                  <tbody>
                    {castRows.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="border-b border-gray-800 px-3 py-3 text-center text-gray-400">
                          No cast added yet.{" "}
                          <button onClick={addCastRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                        </td>
                      </tr>
                    ) : castRows.map((row, i) => {
                      const isManualRow = /^\d+$/.test(row.id);
                      return (
                      <tr key={row.id} className="hover:bg-gray-50/50 group">
                        <td className="border-b border-r border-gray-800 px-3 py-2 text-center text-xs text-gray-500">{i + 1}</td>
                        <td className="border-b border-r border-gray-800 px-2 py-2 text-center">
                          {isManualRow ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-black font-mono tracking-wide text-gray-300">—</span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-black font-mono tracking-wide bg-gray-100 text-gray-900">C{i + 1}</span>
                          )}
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                          <input value={row.character} onChange={(e) => updateCast(row.id, "character", e.target.value)}
                            className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]" />
                        </td>
                        <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${isManualRow ? "bg-amber-100 text-amber-700" : i % 2 === 0 ? "bg-rose-100 text-rose-700" : "bg-cyan-100 text-cyan-700"}`}>
                              {initials(row.artist)}
                            </div>
                            <input value={row.artist} onChange={(e) => updateCast(row.id, "artist", e.target.value)}
                              className="flex-1 min-w-0 h-full px-1 py-1 bg-transparent focus:bg-blue-50 focus:outline-none font-medium text-[14px]" />
                          </div>
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 text-center text-xs text-gray-500 font-mono p-0">
                          <input value={row.pickup} onChange={(e) => updateCast(row.id, "pickup", e.target.value)}
                            className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono text-gray-500 text-[14px]" />
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                          <input value={row.onSet} onChange={(e) => updateCast(row.id, "onSet", e.target.value)}
                            className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono font-bold text-gray-900 text-[14px]" />
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 text-center">
                          <button
                            type="button"
                            title="Add note"
                            onClick={() => setCastNoteRowId(row.id)}
                            className="p-1 rounded transition-all text-gray-300 hover:text-[#4880FF]"
                          >
                            <FileText className="w-3 h-3" />
                          </button>
                        </td>
                        <td className="border-b border-gray-800 px-1 py-1 text-center">
                          <button onClick={() => removeCastRow(row.id)} className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Crew Call Times */}
            <div>
              <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <p className="text-sm font-black uppercase tracking-widest text-gray-900">Crew Call Times</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCrewElementOpen((open) => !open)}
                    className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
                  >
                    <Users className="w-3 h-3" /> Add From Element
                  </button>
                  <span className="w-px h-4 bg-gray-300" />
                  <button onClick={addCrewRow} className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors cursor-pointer">
                    <Plus className="w-3 h-3" /> Add Row
                  </button>
                </div>
              </div>
              {crewElementOpen && (
                <div className="mb-3 border border-gray-200 rounded-xl bg-white shadow-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <span className="text-[11px] font-black uppercase tracking-widest text-gray-500">Element — Crew Members</span>
                    <button type="button" onClick={() => setCrewElementOpen(false)} className="text-gray-400 hover:text-gray-700 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="px-3 py-2 border-b border-gray-100">
                    <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5">
                      <Search className="w-3 h-3 text-gray-400 shrink-0" />
                      <input
                        placeholder="Search by name, role or dept…"
                        value={crewElementSearch}
                        onChange={(e) => setCrewElementSearch(e.target.value)}
                        className="flex-1 bg-transparent text-[12px] text-gray-700 placeholder-gray-400 outline-none"
                      />
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
                    {CREW_ELEMENT_GROUPS.map((group) => {
                      const members = group.members.filter((member) => {
                        const haystack = `${group.dept} ${member.name} ${member.role} ${member.id}`.toLowerCase();
                        return haystack.includes(crewElementSearch.toLowerCase());
                      });
                      if (members.length === 0) return null;
                      return (
                        <div key={group.dept}>
                          <div className="px-4 py-1.5 bg-gray-50 text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">{group.label}</div>
                          {members.map((member) => {
                            const added = crewRows.some((row) => row.id === member.id);
                            return (
                              <div key={member.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-blue-50/40 transition-colors group">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="text-[10px] font-mono font-bold text-[#4880FF] bg-blue-50 px-1.5 py-0.5 rounded shrink-0">{member.id}</span>
                                  <div className="min-w-0">
                                    <div className="text-[13px] font-semibold text-gray-800 leading-tight truncate">{member.name}</div>
                                    <div className="text-[11px] text-gray-400 uppercase tracking-wide">{member.role}</div>
                                  </div>
                                </div>
                                {added ? (
                                  <span className="text-[10px] font-bold text-green-600 flex items-center gap-1 shrink-0">
                                    <Check className="w-2.5 h-2.5" strokeWidth={3} /> Added
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addCrewElement(group.dept, member)}
                                    className="text-[11px] font-bold text-[#4880FF] hover:text-white hover:bg-[#4880FF] px-2.5 py-1 rounded-full border border-[#4880FF]/30 hover:border-[#4880FF] transition-all shrink-0 opacity-0 group-hover:opacity-100"
                                  >
                                    + Add
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-sm border-collapse border border-gray-800">
                  <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
                    <tr>
                      <th className="border-b border-r border-gray-800 px-1 py-2 w-7 text-center text-[10px]">#</th>
                      <th className="border-b border-r border-gray-800 px-2 py-2 w-16 text-left text-[10px]">ID</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Dept</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Role</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Name</th>
                      <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">On Set</th>
                      <th className="border-b border-gray-800 px-2 py-2 w-8 text-center" />
                    </tr>
                  </thead>
                  <tbody>
                    {crewRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="border-b border-gray-800 py-4 text-center text-gray-400 italic text-xs">
                          No crew required
                        </td>
                      </tr>
                    ) : crewRows.map((row, i) => (
                      <tr key={`${row.id}-${i}`} className="hover:bg-gray-50/50 group">
                        <td className="border-b border-r border-gray-800 px-1 py-2 text-center text-[10px] text-gray-500">{i + 1}</td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 p-0">
                          <input
                            placeholder="CRW-000"
                            value={row.id.startsWith("CRW-") ? row.id : `CRW-${String(i + 1).padStart(3, "0")}`}
                            onChange={(e) => updateCrewId(row.id, e.target.value)}
                            className="w-full h-full px-2 py-1 bg-gray-100 focus:bg-blue-50 focus:outline-none font-mono text-gray-900 font-black text-[11px] rounded placeholder-gray-300"
                          />
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                          <input
                            value={row.dept || "DEPT"}
                            onChange={(e) => updateCrew(row.id, "dept", e.target.value)}
                            className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]"
                          />
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                          <input
                            value={row.role || "ROLE"}
                            onChange={(e) => updateCrew(row.id, "role", e.target.value)}
                            className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]"
                          />
                        </td>
                        <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 select-none"
                              style={{ background: crewAvatarColor(row.name || row.id) }}
                            >
                              {initials(row.name || "New Crew")}
                            </div>
                            <input
                              value={row.name || "New Crew Member"}
                              onChange={(e) => updateCrew(row.id, "name", e.target.value)}
                              className="flex-1 min-w-0 py-1 bg-transparent focus:bg-blue-50 focus:outline-none font-medium text-[14px]"
                            />
                          </div>
                        </td>
                        <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                          <input
                            value={row.onSet}
                            onChange={(e) => updateCrew(row.id, "onSet", e.target.value)}
                            className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono font-bold text-gray-900 text-[14px]"
                          />
                        </td>
                        <td className="border-b border-gray-800 px-1 py-1 text-center">
                          <button onClick={() => removeCrewRow(row.id)} className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rental & Equipment */}
            <div className="mb-8">
              <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">Rental & Equipment</h3>
                <div className="flex items-center gap-3">
                  <button type="button" className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors">
                    <Search className="w-3 h-3" /> Add From Element
                  </button>
                  <button type="button" className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors">
                    <Plus className="w-3 h-3" /> Add Agency
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {RENTAL_VENDORS.map((vendor) => (
                  <div key={vendor.name} className="border border-gray-200 rounded-lg p-3.5 bg-white hover:border-gray-400 transition-colors flex flex-col">
                    <div className="flex items-start gap-3 pb-3 border-b border-gray-100">
                      <div className="w-10 h-10 rounded-lg bg-gray-900 text-white flex items-center justify-center text-[12px] font-black shrink-0">
                        {vendor.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-black text-gray-900 leading-tight truncate">{vendor.name}</div>
                        <div className="text-[10px] font-medium text-gray-500 mt-0.5 truncate flex items-center gap-1.5">
                          <span>{vendor.contact}</span>
                          <span className="text-gray-300">·</span>
                          <span className="tabular-nums">{vendor.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-2.5 flex-1">
                      <div className="space-y-1.5">
                        {vendor.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <div key={item.name} className="flex items-center gap-2.5">
                              <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${item.iconClass}`}>
                                <Icon className="w-[11px] h-[11px]" strokeWidth={2.5} />
                              </div>
                              <div className="flex-1 min-w-0 text-[12px] font-semibold text-gray-800 truncate">{item.name}</div>
                              <div className="text-[11px] font-black text-gray-900 tabular-nums">×{item.qty}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-2.5 mt-2 border-t border-gray-100">
                      {vendor.tags.map((tag) => {
                        const Icon = tag.icon;
                        return (
                          <span key={tag.label} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${tag.className}`}>
                            <Icon className="w-[9px] h-[9px]" strokeWidth={3} /> {tag.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General Notes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">General Notes / Agenda</p>
                <button className="text-xs text-blue-500 flex items-center gap-1 cursor-pointer">
                  <Paperclip className="w-3 h-3" /> Attach File
                </button>
              </div>
            <textarea
              value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Enter general notes for the entire crew..."
                rows={3}
              className="w-full border border-gray-800 rounded-none px-4 py-3 text-xs text-gray-700 placeholder:text-gray-300 outline-none focus:border-[#4880FF] transition resize-none bg-white shadow-none"
              />
            </div>

            {/* Departmental Notes */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Departmental Requirements</p>
                <button className="text-xs text-blue-500 flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3 h-3" /> ADD DEPT
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                {DEPT_NOTES.map((dept) => (
                  <div key={dept} className="border-r border-b border-gray-800 p-3 bg-white even:border-r-0 [&:nth-last-child(-n+2)]:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-gray-400 uppercase">{dept}</p>
                      <Paperclip className="w-3.5 h-3.5 text-gray-300" />
                    </div>
                    <textarea
                      value={deptNotes[dept]}
                      onChange={(e) => setDeptNotes((d) => ({ ...d, [dept]: e.target.value }))}
                      placeholder={`Notes for ${dept}...`}
                      rows={3}
                      className="w-full text-xs text-gray-600 placeholder:text-gray-300 outline-none resize-none bg-transparent"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <TalentBudgetPicker
          open={crewPickerOpen}
          onClose={() => setCrewPickerOpen(false)}
          onConfirm={handlePickedTalents}
        />

        {locationModalOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 px-4">
            <div className="relative bg-white rounded-[24px] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white">
                <h3 className="text-lg font-black uppercase tracking-[0.1em] text-gray-900">Add New Location</h3>
                <button
                  type="button"
                  onClick={closeLocationModal}
                  className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8">
                <div className="mt-1 bg-white space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Location Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Film City"
                        value={locationDraft.name}
                        onChange={(e) => setLocationDraft((draft) => ({ ...draft, name: e.target.value }))}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Area / Locality</label>
                      <input
                        type="text"
                        placeholder="e.g. Goregaon East"
                        value={locationDraft.area}
                        onChange={(e) => setLocationDraft((draft) => ({ ...draft, area: e.target.value }))}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">City</label>
                      <input
                        type="text"
                        placeholder="e.g. Mumbai"
                        value={locationDraft.city}
                        onChange={(e) => setLocationDraft((draft) => ({ ...draft, city: e.target.value }))}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">State</label>
                      <input
                        type="text"
                        placeholder="e.g. Maharashtra"
                        value={locationDraft.state}
                        onChange={(e) => setLocationDraft((draft) => ({ ...draft, state: e.target.value }))}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Address Link</label>
                      <input
                        type="text"
                        placeholder="Paste Google Maps link here..."
                        value={locationDraft.link}
                        onChange={(e) => setLocationDraft((draft) => ({ ...draft, link: e.target.value }))}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeLocationModal}
                      className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-lg px-4 py-2.5 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!locationDraft.name.trim()}
                      onClick={saveLocationDraft}
                      className="flex items-center gap-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-6 py-2.5 shadow-md shadow-blue-100 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> Save Location
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeCastNoteRow && (
          <div className="fixed inset-0 z-[75] bg-black/35">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cast-note-title"
              aria-describedby="cast-note-description"
              className="fixed top-[50%] left-[50%] grid w-full translate-x-[-50%] translate-y-[-50%] border border-gray-200 bg-white sm:max-w-lg max-w-sm p-0 gap-0 overflow-hidden rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200"
            >
              <div className="flex flex-col gap-2 text-left px-6 pt-6 pb-0 space-y-0">
                <h2 id="cast-note-title" className="text-base font-black text-gray-900">
                  Note — {activeCastNoteRow.artist || "New Artist"}
                </h2>
                <p id="cast-note-description" className="text-xs text-gray-500 mt-0.5 font-medium uppercase tracking-wide">
                  {activeCastNoteRow.character || "Role"}
                </p>
              </div>
              <div className="px-6 py-4">
                <textarea
                  placeholder="Add a personal note for this cast member..."
                  rows={4}
                  value={castNotes[activeCastNoteRow.id] ?? ""}
                  onChange={(e) => setCastNotes((notes) => ({ ...notes, [activeCastNoteRow.id]: e.target.value }))}
                  className="w-full p-3 text-sm text-gray-800 border border-gray-200 rounded-xl resize-none outline-none focus:border-[#4880FF] transition-colors placeholder:text-gray-400 leading-relaxed"
                />
              </div>
              <div className="px-6 pb-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCastNoteRowId(null)}
                  className="px-5 py-2 bg-gray-900 text-white text-xs font-bold rounded-full hover:bg-gray-700 transition-colors"
                >
                  Done
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCastNoteRowId(null)}
                className="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto gap-2 p-4 px-6 py-4 border-t border-gray-200 bg-white shrink-0 flex flex-row justify-between items-center w-full">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer transition">Cancel</button>
          {castRows.length === 0 && crewRows.length === 0 && (
            <p className="text-xs text-amber-500 font-medium">Add at least one cast or crew member to publish</p>
          )}
          <button
            onClick={handlePublish}
            disabled={publishing || (castRows.length === 0 && crewRows.length === 0)}
            className="bg-[#4880FF] hover:bg-[#3a6ce0] disabled:opacity-50 text-white px-6 py-2 rounded font-bold text-sm shadow-sm flex items-center gap-2 transition cursor-pointer"
          >
            {publishing ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Publishing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Publish Call Sheet
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
