"use client";

import { useState } from "react";
import { X, MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StripboardDay } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { format, parseISO } from "date-fns";
import toast from "react-hot-toast";

interface Props {
  day: StripboardDay;
  dayIndex: number;
  totalDays: number;
  onClose: () => void;
  onPublish: () => void;
  onPrev: () => void;
  onNext: () => void;
}

interface CastRow { id: string; character: string; artist: string; pickup: string; onSet: string; }
interface CrewRow { id: string; dept: string; role: string; name: string; pickup: string; onSet: string; }

const DEPT_NOTES = ["Direction", "Camera & Lighting", "Art & Set", "Costume & Makeup"];

function parseDayNight(label: string) { return /\bNIGHT\b/i.test(label) ? "NIGHT" : "DAY"; }
function parseIntExt(label: string) { return /\bEXT\b/i.test(label) ? "EXT" : "INT"; }

export default function CallSheetOverlay({ day, dayIndex, totalDays, onClose, onPublish, onPrev, onNext }: Props) {
  const { activeStripboardId, publishDay, publishStripboard } = useStripBoardStore();

  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(day.status === "completed");
  const [location, setLocation] = useState("Film City");
  const [locationDetail, setLocationDetail] = useState("Goregaon East\nMumbai, Maharashtra");
  const [editingLocation, setEditingLocation] = useState(false);

  const [generalCall, setGeneralCall] = useState(
    day.call_sheets[0]?.from_time?.slice(0, 5)
      ? `${day.call_sheets[0].from_time.slice(0, 5)} ${parseInt(day.call_sheets[0].from_time) < 12 ? "AM" : "PM"}`
      : "07:00 AM"
  );
  const [readyToShoot, setReadyToShoot] = useState("08:00 AM");
  const [lunchStart, setLunchStart] = useState("01:00 PM");
  const [lunchEnd, setLunchEnd] = useState("02:00 PM");
  const [estWrap, setEstWrap] = useState(
    day.call_sheets[0]?.to_time?.slice(0, 5)
      ? `${day.call_sheets[0].to_time.slice(0, 5)} ${parseInt(day.call_sheets[0].to_time) < 12 ? "AM" : "PM"}`
      : "06:00 PM"
  );

  const [castRows, setCastRows] = useState<CastRow[]>([]);
  const [crewRows, setCrewRows] = useState<CrewRow[]>([]);
  const [generalNotes, setGeneralNotes] = useState("");
  const [deptNotes, setDeptNotes] = useState<Record<string, string>>(
    Object.fromEntries(DEPT_NOTES.map((d) => [d, ""]))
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

  async function handlePublish() {
    setPublishing(true);
    // Mark this day as completed
    const dayOk = await publishDay(day.id);
    // Also publish the stripboard master if we have it
    if (activeStripboardId) {
      await publishStripboard(activeStripboardId);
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
      <div className="fixed inset-0 z-50 flex">
        <div className="flex-1 bg-black/40" onClick={onClose} />
        <div className="w-[620px] bg-white flex flex-col shadow-2xl overflow-hidden">
          {/* Blue hero header */}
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

          {/* Body */}
          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="p-6 space-y-4">
              {/* Distribution report card */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Distribution Report</p>
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full uppercase">Success</span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-gray-100 mb-4">
                  {[
                    { value: String(castRows.length + crewRows.length || "—"), label: "Total Sent" },
                    { value: String(crewRows.length || "—"), label: "Crew Members" },
                    { value: String(castRows.length || "—"), label: "Cast & Talent" },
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

              {/* Day summary card */}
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

          {/* Footer */}
          <div className="flex-shrink-0 bg-white border-t border-gray-100 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer">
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
              Back to Shooting Days
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main call sheet form ──────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div className="w-[620px] bg-white flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Shooting Schedule Preview</h2>
            <p className="text-xs text-gray-400 mt-0.5">{dateLabel} · Day {dayIndex} of {totalDays}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={onPrev} variant="ghost" size="icon" className="h-7 w-7">
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            </Button>
            <span className="text-xs font-semibold text-gray-600 px-2">DAY {dayIndex}</span>
            <Button onClick={onNext} variant="ghost" size="icon" className="h-7 w-7">
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </Button>
            <Button onClick={onClose} variant="ghost" size="icon" className="h-7 w-7 ml-2">
              <X className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Call sheet header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {enabledBlocks[0]?.name ?? "Regular"} Call Sheet
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                  </svg>
                  <span className="text-xs text-gray-500">{generalCall} — {estWrap}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="bg-gray-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">DAY {dayIndex}</span>
                  <span className="text-xs text-gray-500">{dateLabel}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase">Production</p>
                <p className="text-sm font-bold text-gray-900">CineArtery</p>
                <p className="text-xs text-gray-400 mt-1">{day.scenes.length} SCENE{day.scenes.length !== 1 ? "S" : ""} SCHEDULED</p>
              </div>
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "General Call", value: generalCall, setter: setGeneralCall },
                { label: "Ready to Shoot", value: readyToShoot, setter: setReadyToShoot },
                { label: "Lunch Break", value: `${lunchStart} – ${lunchEnd}`, setter: null },
                { label: "Est. Wrap", value: estWrap, setter: setEstWrap, highlight: true },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">{item.label}</p>
                  {item.setter ? (
                    <input
                      value={item.value}
                      onChange={(e) => item.setter!(e.target.value)}
                      className={`text-base font-bold mt-0.5 w-full text-center outline-none bg-transparent border-b border-transparent focus:border-blue-300 transition ${item.highlight ? "text-red-500" : "text-blue-600"}`}
                    />
                  ) : (
                    <p className="text-base font-bold mt-0.5 text-blue-600">{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Location + Atmosphere */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-2">Location</p>
                <div className="flex items-start gap-2 p-3 border border-gray-100 rounded-xl">
                  <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  {editingLocation ? (
                    <div className="flex-1 space-y-1">
                      <input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        onBlur={() => setEditingLocation(false)}
                        autoFocus
                        className="w-full text-sm font-semibold text-gray-800 outline-none border-b border-blue-400"
                      />
                      <textarea
                        value={locationDetail}
                        onChange={(e) => setLocationDetail(e.target.value)}
                        rows={2}
                        className="w-full text-xs text-gray-500 outline-none resize-none"
                      />
                    </div>
                  ) : (
                    <div className="flex-1 cursor-pointer" onClick={() => setEditingLocation(true)}>
                      <p className="text-sm font-semibold text-gray-800">{location}</p>
                      <p className="text-xs text-gray-400 whitespace-pre-line mt-0.5">{locationDetail}</p>
                      <button className="text-xs text-blue-500 hover:underline mt-1">VIEW ON GOOGLE MAPS</button>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-2">Call Shifts</p>
                <div className="p-3 border border-gray-100 rounded-xl space-y-2">
                  {enabledBlocks.length > 0 ? enabledBlocks.map((cs) => (
                    <div key={cs.id} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-700">{cs.name}</span>
                      <span className="text-gray-500">{cs.from_time?.slice(0, 5)} – {cs.to_time?.slice(0, 5)}</span>
                    </div>
                  )) : (
                    <p className="text-xs text-gray-400">No call shifts set</p>
                  )}
                </div>
              </div>
            </div>

            {/* Shooting schedule table — real scene data */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Shooting Schedule</p>
                <p className="text-xs text-gray-400">
                  {day.scenes.length} scene{day.scenes.length !== 1 ? "s" : ""}
                  {totalPages > 0 ? ` · ${totalPages.toFixed(1)} pages` : ""}
                </p>
              </div>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      {["SCN", "SET / DESCRIPTION", "D/N", "I/E", "LOCATION", "PGS"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {day.scenes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-4 text-center text-gray-400">No scenes scheduled</td>
                      </tr>
                    ) : (
                      day.scenes.map((placement) => {
                        const sc = placement.breakdown;
                        if (!sc) return null;
                        return (
                          <tr key={placement.id}>
                            <td className="px-3 py-2 font-semibold text-gray-700">{sc.scene_number}</td>
                            <td className="px-3 py-2">
                              <p className="font-semibold text-gray-800 uppercase">{sc.scene_label}</p>
                              {sc.description && <p className="text-gray-400 mt-0.5">{sc.description}</p>}
                            </td>
                            <td className="px-3 py-2 text-gray-600">{parseDayNight(sc.scene_label)}</td>
                            <td className="px-3 py-2 text-gray-600">{parseIntExt(sc.scene_label)}</td>
                            <td className="px-3 py-2 text-gray-500">{sc.shoot_location ?? "—"}</td>
                            <td className="px-3 py-2 font-semibold text-gray-700">{sc.pages || "—"}</td>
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
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      {["#", "CHARACTER", "ARTIST", "PICKUP", "ON SET", ""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {castRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-3 text-center text-gray-400">
                          No cast added yet.{" "}
                          <button onClick={addCastRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                        </td>
                      </tr>
                    ) : castRows.map((row, i) => (
                      <tr key={row.id} className="group">
                        <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-2">
                          <input value={row.character} onChange={(e) => updateCast(row.id, "character", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent outline-none w-full uppercase" />
                        </td>
                        <td className="px-3 py-2">
                          <input value={row.artist} onChange={(e) => updateCast(row.id, "artist", e.target.value)}
                            className="text-gray-700 bg-transparent outline-none w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input value={row.pickup} onChange={(e) => updateCast(row.id, "pickup", e.target.value)}
                            className="text-gray-500 bg-transparent outline-none w-20" />
                        </td>
                        <td className="px-3 py-2">
                          <input value={row.onSet} onChange={(e) => updateCast(row.id, "onSet", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent outline-none w-20" />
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
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      {["#", "DEPT", "ROLE", "NAME", "PICKUP", "ON SET", ""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {crewRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-3 py-3 text-center text-gray-400">
                          No crew added yet.{" "}
                          <button onClick={addCrewRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                        </td>
                      </tr>
                    ) : crewRows.map((row, i) => (
                      <tr key={row.id} className="group">
                        <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                        <td className="px-3 py-2"><input value={row.dept} onChange={(e) => updateCrew(row.id, "dept", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full" /></td>
                        <td className="px-3 py-2"><input value={row.role} onChange={(e) => updateCrew(row.id, "role", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full" /></td>
                        <td className="px-3 py-2"><input value={row.name} onChange={(e) => updateCrew(row.id, "name", e.target.value)} className="text-gray-700 bg-transparent outline-none w-full" /></td>
                        <td className="px-3 py-2"><input value={row.pickup} onChange={(e) => updateCrew(row.id, "pickup", e.target.value)} className="text-gray-500 bg-transparent outline-none w-20" /></td>
                        <td className="px-3 py-2"><input value={row.onSet} onChange={(e) => updateCrew(row.id, "onSet", e.target.value)} className="font-bold text-gray-700 bg-transparent outline-none w-20" /></td>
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
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder:text-gray-300 outline-none focus:border-blue-400 transition resize-none"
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
              <div className="grid grid-cols-2 gap-3">
                {DEPT_NOTES.map((dept) => (
                  <div key={dept} className="border border-gray-200 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">{dept}</p>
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

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 flex-shrink-0 bg-white">
          <Button onClick={onClose} variant="ghost" disabled={publishing}>Cancel</Button>
          <Button
            onClick={handlePublish}
            disabled={publishing}
            className="bg-blue-500 hover:bg-blue-600 rounded-xl px-6 h-10 min-w-[160px]"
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
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Publish Call Sheet
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
