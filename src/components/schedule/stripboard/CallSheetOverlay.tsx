"use client";

import { useState, useRef } from "react";
import { X, MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Paperclip, Database, DollarSign, Search, Check, Clock, Sun, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StripboardDay, CallSheetCastRow, CallSheetCrewRow } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { format, parseISO } from "date-fns";
import toast from "react-hot-toast";
import { useGetTalentsQuery } from "@/features/audition/lib/api/queries";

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

function parseDayNight(label: string) { return /\bNIGHT\b/i.test(label) ? "NIGHT" : "DAY"; }
function parseIntExt(label: string) { return /\bEXT\b/i.test(label) ? "EXT" : "INT"; }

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
  const [editingLocation, setEditingLocation] = useState(false);

  const [generalCall, setGeneralCall] = useState(defaultCall);
  const [readyToShoot, setReadyToShoot] = useState(cached?.readyToShoot ?? "08:00 AM");
  const [lunchStart, setLunchStart] = useState(cached?.lunchStart ?? "01:00 PM");
  const [lunchEnd, setLunchEnd] = useState(cached?.lunchEnd ?? "02:00 PM");
  const [estWrap, setEstWrap] = useState(defaultWrap);

  const [castRows, setCastRows] = useState<CastRow[]>(cached?.castRows ?? []);
  const [crewRows, setCrewRows] = useState<CrewRow[]>(cached?.crewRows ?? []);
  const [generalNotes, setGeneralNotes] = useState(cached?.generalNotes ?? "");

  const [crewPickerOpen, setCrewPickerOpen] = useState(false);
  const [crewPickerSearch, setCrewPickerSearch] = useState("");
  const [crewPickerType, setCrewPickerType] = useState<"All" | "cast" | "crew">("All");
  const [crewPickerSelected, setCrewPickerSelected] = useState<Set<string>>(new Set());

  const { data: talentData, isLoading: talentLoading } = useGetTalentsQuery({
    page: 1,
    search: crewPickerSearch || undefined,
    user_type: crewPickerType === "All" ? undefined : crewPickerType,
  });
  const talents: any[] = talentData?.data?.results ?? [];

  const talentsRef = useRef<any[]>([]);
  talentsRef.current = talents;
  const crewPickerSelectedRef = useRef<Set<string>>(crewPickerSelected);
  crewPickerSelectedRef.current = crewPickerSelected;

  function commitPickerSelection() {
    const toAdd = talentsRef.current.filter((t) => crewPickerSelectedRef.current.has(String(t.id)));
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
    setCrewPickerOpen(false);
    setCrewPickerSelected(new Set());
    setCrewPickerSearch("");
    setCrewPickerType("All");
  }

  function togglePickerSelect(id: string) {
    setCrewPickerSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const [deptNotes, setDeptNotes] = useState<Record<string, string>>(
    cached?.deptNotes ?? Object.fromEntries(DEPT_NOTES.map((d) => [d, ""]))
  );

  function addCastRow() {
    setCastRows((r) => [...r, { id: Date.now().toString(), character: "", artist: "", pickup: "", onSet: "" }]);
  }
  function removeCastRow(id: string) { setCastRows((r) => r.filter((c) => c.id !== id)); }
  function updateCast(id: string, field: keyof CastRow, val: string) {
    setCastRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
  }

  function addCrewRow() {
    setCrewRows((r) => [...r, { id: Date.now().toString(), dept: "", role: "", name: "", pickup: "", onSet: "" }]);
  }
  function removeCrewRow(id: string) { setCrewRows((r) => r.filter((c) => c.id !== id)); }
  function updateCrew(id: string, field: keyof CrewRow, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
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
                      Call: <span className="font-semibold text-gray-700">{generalCall}</span>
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

            {/* Call sheet header */}
            <div className="flex justify-between items-end pb-5 border-b border-gray-200">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-tight leading-none">
                  {enabledBlocks[0]?.name ?? "Regular"} Call Sheet
                </h1>
                <div className="flex items-center gap-2 mt-2 text-sm font-medium text-gray-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{generalCall} — {estWrap}</span>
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
                { label: "GENERAL CALL", value: generalCall, setter: setGeneralCall, color: "text-blue-600" },
                { label: "READY TO SHOOT", value: readyToShoot, setter: setReadyToShoot, color: "text-gray-900" },
                { label: "LUNCH", value: `${lunchStart} – ${lunchEnd}`, setter: null, color: "text-gray-900" },
                { label: "EST. WRAP", value: estWrap, setter: setEstWrap, color: "text-red-500" },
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
            <div className="grid grid-cols-2 gap-8 mb-2">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1">Location</p>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-base font-bold text-gray-900 leading-tight">{location}</p>
                    <p className="text-sm font-semibold text-gray-700 mt-0.5 whitespace-pre-line">{locationDetail}</p>
                    <button className="text-[10px] font-bold text-blue-600 hover:underline mt-2 uppercase tracking-wide">
                      View on Google Maps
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
            <div className="border-t border-gray-200 pt-6">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest text-center">Import Cast & Crew Members</p>
              <p className="text-xs text-gray-400 text-center mt-1 mb-4">Select a source to populate your schedule with cast and crew details.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition group text-left cursor-pointer bg-white"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900">Production Budget</p>
                    <p className="text-xs text-gray-400 mt-0.5">Import crew list</p>
                  </div>
                </button>
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition group text-left cursor-pointer bg-white"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Database className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900">Contact List</p>
                    <p className="text-xs text-gray-400 mt-0.5">Add from address book</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Shooting schedule table */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-black uppercase tracking-widest text-gray-900">Shooting Schedule</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase">
                  {day.scenes.length} scene{day.scenes.length !== 1 ? "s" : ""}
                  {totalPages > 0 ? ` · ${totalPages.toFixed(1)} pages` : ""}
                </p>
              </div>
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 border-b border-gray-800">
                    <tr>
                      {["SCN", "SET / DESCRIPTION", "D/N", "I/E", "LOCATION", "PGS"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 uppercase text-[10px] tracking-wider border-r border-gray-800 last:border-r-0">{h}</th>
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
                          <tr key={placement.id} className="hover:bg-gray-50/50">
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center font-bold">{sc.scene_number}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3">
                              <div className="font-black uppercase text-xs mb-1 text-[14px] text-gray-900">{sc.scene_label}</div>
                              {sc.description && <div className="text-xs font-medium text-gray-600">{sc.description}</div>}
                            </td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseDayNight(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseIntExt(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-xs font-mono text-gray-600">
                              {typeof sc.shoot_location === "object" && sc.shoot_location !== null
                                ? (sc.shoot_location as any).name ?? "—"
                                : sc.shoot_location ?? "—"}
                            </td>
                            <td className="border-b border-gray-800 px-3 py-3 text-center font-bold text-xs">{sc.pages || "—"}</td>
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
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Cast Call Times</p>
                <button onClick={addCastRow} className="text-xs text-blue-500 hover:text-blue-600 font-semibold cursor-pointer flex items-center gap-1">
                  <Plus className="w-3 h-3" /> ADD ROW
                </button>
              </div>
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 border-b border-gray-800">
                    <tr>
                      {["#", "CHARACTER", "ARTIST", "PICKUP", "ON SET", ""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 uppercase text-[10px] tracking-wider border-r border-gray-800 last:border-r-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {castRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-3 text-center text-gray-400">
                          No cast added yet.{" "}
                          <button onClick={addCastRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                        </td>
                      </tr>
                    ) : castRows.map((row, i) => (
                      <tr key={row.id} className="group">
                        <td className="px-3 py-2 text-gray-400 border-r border-gray-800">{i + 1}</td>
                        <td className="px-3 py-2 border-r border-gray-800">
                          <input value={row.character} onChange={(e) => updateCast(row.id, "character", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent outline-none w-full uppercase text-xs" />
                        </td>
                        <td className="px-3 py-2 border-r border-gray-800">
                          <input value={row.artist} onChange={(e) => updateCast(row.id, "artist", e.target.value)}
                            className="text-gray-700 bg-transparent outline-none w-full text-xs" />
                        </td>
                        <td className="px-3 py-2 border-r border-gray-800">
                          <input value={row.pickup} onChange={(e) => updateCast(row.id, "pickup", e.target.value)}
                            className="text-gray-500 bg-transparent outline-none w-20 text-xs" />
                        </td>
                        <td className="px-3 py-2 border-r border-gray-800">
                          <input value={row.onSet} onChange={(e) => updateCast(row.id, "onSet", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent outline-none w-20 text-xs" />
                        </td>
                        <td className="px-3 py-2 opacity-0 group-hover:opacity-100">
                          <button onClick={() => removeCastRow(row.id)} className="cursor-pointer text-gray-300 hover:text-red-500 transition">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Crew Call Times */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Crew Call Times</p>
                <button onClick={addCrewRow} className="text-xs text-blue-500 hover:text-blue-600 font-semibold cursor-pointer flex items-center gap-1">
                  <Plus className="w-3 h-3" /> ADD ROW
                </button>
              </div>
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50 border-b border-gray-800">
                    <tr>
                      {["#", "DEPT", "ROLE", "NAME", "PICKUP", "ON SET", ""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-bold text-gray-600 uppercase text-[10px] tracking-wider border-r border-gray-800 last:border-r-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {crewRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-3 py-3 text-center text-gray-400">
                          No crew added yet.{" "}
                          <button onClick={addCrewRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                        </td>
                      </tr>
                    ) : crewRows.map((row, i) => (
                      <tr key={row.id} className="group">
                        <td className="px-3 py-2 text-gray-400 border-r border-gray-800">{i + 1}</td>
                        <td className="px-3 py-2 border-r border-gray-800"><input value={row.dept} onChange={(e) => updateCrew(row.id, "dept", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full text-xs" /></td>
                        <td className="px-3 py-2 border-r border-gray-800"><input value={row.role} onChange={(e) => updateCrew(row.id, "role", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full text-xs" /></td>
                        <td className="px-3 py-2 border-r border-gray-800"><input value={row.name} onChange={(e) => updateCrew(row.id, "name", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full text-xs" /></td>
                        <td className="px-3 py-2 border-r border-gray-800"><input value={row.pickup} onChange={(e) => updateCrew(row.id, "pickup", e.target.value)} className="text-gray-500 bg-transparent outline-none w-20 text-xs" /></td>
                        <td className="px-3 py-2 border-r border-gray-800"><input value={row.onSet} onChange={(e) => updateCrew(row.id, "onSet", e.target.value)} className="font-bold text-gray-700 bg-transparent outline-none w-20 text-xs" /></td>
                        <td className="px-3 py-2 opacity-0 group-hover:opacity-100">
                          <button onClick={() => removeCrewRow(row.id)} className="cursor-pointer text-gray-300 hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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

        {/* Crew picker overlay */}
        {crewPickerOpen && (
          <div className="absolute inset-0 z-20 bg-white flex flex-col p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-sm text-zinc-900 leading-none">Add Crew Member</h3>
                <p className="mt-0.5 text-xs text-zinc-500">Search by name or role</p>
              </div>
              <button
                onClick={commitPickerSelection}
                className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-zinc-100 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5 text-zinc-600" />
              </button>
            </div>
            <div className="relative mb-2.5">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
              <input
                autoFocus
                value={crewPickerSearch}
                onChange={(e) => setCrewPickerSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 h-8 text-xs bg-zinc-50 border border-zinc-200 rounded-md outline-none focus:bg-white focus:border-blue-300 transition"
              />
            </div>
            <div className="flex gap-1.5 mb-3 overflow-x-auto pb-0.5">
              {(["All", "cast", "crew"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setCrewPickerType(t)}
                  className={`whitespace-nowrap px-2.5 py-1 text-xs font-medium rounded-lg transition-colors shrink-0 cursor-pointer ${
                    crewPickerType === t
                      ? "bg-zinc-900 text-white"
                      : "border border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {t === "All" ? "All" : t === "cast" ? "Cast" : "Crew"}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                {talentLoading ? "Loading…" : `${talents.length} Results`}
              </span>
              <button
                onClick={() => setCrewPickerSelected(new Set(talents.map((t) => String(t.id))))}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider cursor-pointer"
              >
                Select All
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {talentLoading ? (
                <div className="flex items-center justify-center h-full text-xs text-zinc-400">Loading…</div>
              ) : talents.length === 0 ? (
                <div className="flex items-center justify-center h-full text-xs text-zinc-400">No results found</div>
              ) : talents.map((talent) => {
                const id = String(talent.id);
                const selected = crewPickerSelected.has(id);
                const photo = talent.image || null;
                const name = talent.screen_name || "Unnamed";
                const role = talent.user?.department ?? (talent.user_type === "cast" ? "Cast" : talent.user_type === "crew" ? "Crew" : talent.user_type ?? "—");
                const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                return (
                  <div
                    key={id}
                    onClick={() => togglePickerSelect(id)}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-all ${
                      selected ? "border-blue-300 bg-blue-50/50" : "border-zinc-100 bg-white hover:border-blue-200 hover:bg-blue-50/30"
                    }`}
                  >
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-zinc-100 ring-1 ring-zinc-100 shrink-0 flex items-center justify-center">
                      {photo
                        ? <img src={photo} alt={name} className="h-full w-full object-cover" />
                        : <span className="text-xs font-bold text-zinc-500">{initials}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-zinc-900 leading-tight truncate">{name}</p>
                      <p className="text-xs text-zinc-500 font-medium truncate">{role}</p>
                    </div>
                    <div className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      selected ? "bg-blue-500 border-blue-500" : "bg-white border-zinc-300"
                    }`}>
                      {selected && <Check className="h-3 w-3 text-white" />}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={commitPickerSelection}
              className={`mt-3 w-full text-xs font-bold rounded-lg py-2.5 transition cursor-pointer ${
                crewPickerSelected.size > 0
                  ? "bg-blue-500 hover:bg-blue-600 text-white"
                  : "bg-zinc-100 text-zinc-400"
              }`}
            >
              {crewPickerSelected.size > 0
                ? `Add ${crewPickerSelected.size} Member${crewPickerSelected.size !== 1 ? "s" : ""} to Call Sheet`
                : "Select members to add"}
            </button>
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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" strokeWidth={2} />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.5 12.5l2.5 2.5 4.5-5" />
                </svg>
                Publish Call Sheet
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
