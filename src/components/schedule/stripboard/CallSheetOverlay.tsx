"use client";

import { useState } from "react";
import { X, MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Paperclip } from "lucide-react";
import type { ShootingDay } from "@/store/useStripBoardStore";
import { format, parseISO } from "date-fns";

interface Props {
  day: ShootingDay;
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

const DEFAULT_GENERAL_CALL = "07:00 AM";
const DEFAULT_READY      = "08:00 AM";
const DEFAULT_LUNCH_START = "01:00 PM";
const DEFAULT_LUNCH_END   = "02:00 PM";
const DEFAULT_WRAP        = "06:00 PM";

export default function CallSheetOverlay({ day, dayIndex, totalDays, onClose, onPublish, onPrev, onNext }: Props) {
  const [location, setLocation] = useState(day.location ?? "Film City");
  const [locationDetail, setLocationDetail] = useState(day.locationAddress ?? "Goregaon East\nMumbai, Maharashtra");
  const [editingLocation, setEditingLocation] = useState(false);

  const [generalCall, setGeneralCall] = useState(DEFAULT_GENERAL_CALL);
  const [readyToShoot, setReadyToShoot] = useState(DEFAULT_READY);
  const [lunchStart, setLunchStart] = useState(DEFAULT_LUNCH_START);
  const [lunchEnd, setLunchEnd] = useState(DEFAULT_LUNCH_END);
  const [estWrap, setEstWrap] = useState(DEFAULT_WRAP);

  const [castRows, setCastRows] = useState<CastRow[]>([
    { id: "c1", character: "LEAD",       artist: "Sarah Connor", pickup: "05:30 AM", onSet: "07:00 AM" },
    { id: "c2", character: "SUPPORTING", artist: "John Smith",   pickup: "05:30 AM", onSet: "07:00 AM" },
  ]);
  const [crewRows, setCrewRows] = useState<CrewRow[]>([]);
  const [generalNotes, setGeneralNotes] = useState(day.generalNotes ?? "");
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

  const enabledBlocks = day.callSheetBlocks.filter((b) => b.enabled);
  const dateLabel = format(parseISO(day.date), "EEEE, d MMM yyyy").toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div className="w-[620px] bg-white flex flex-col shadow-2xl overflow-hidden">
        {/* Panel header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Shooting Schedule Preview</h2>
            <p className="text-xs text-gray-400 mt-0.5">{dateLabel} · Day {dayIndex} of {totalDays}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onPrev} className="p-1.5 hover:bg-gray-100 rounded-lg cursor-pointer transition">
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            </button>
            <span className="text-xs font-semibold text-gray-600 px-2">DAY {dayIndex}</span>
            <button onClick={onNext} className="p-1.5 hover:bg-gray-100 rounded-lg cursor-pointer transition">
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg cursor-pointer transition ml-2">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Call sheet header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {enabledBlocks[0]?.type ?? "Regular"} Call Sheet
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
                <p className="text-sm font-bold text-gray-900">CineArtery Demo</p>
                <p className="text-xs text-gray-400 mt-1">ROHAN MEHRA · ARJUN KAPOOR</p>
              </div>
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "General Call", value: generalCall, setter: setGeneralCall, highlight: false },
                { label: "Ready to Shoot", value: readyToShoot, setter: setReadyToShoot, highlight: false },
                { label: "Lunch", value: `${lunchStart} – ${lunchEnd}`, setter: null, highlight: false },
                { label: "Est. Wrap", value: estWrap, setter: setEstWrap, highlight: true },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">{item.label}</p>
                  <p className={`text-base font-bold mt-0.5 ${item.highlight ? "text-red-500" : "text-blue-600"}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Location */}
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
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-2">Atmospheres</p>
                <div className="p-3 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">☀️</span>
                    <span className="text-sm font-semibold text-gray-700">28°C · Clear</span>
                  </div>
                  <div className="mt-2 space-y-0.5">
                    <p className="text-[11px] text-gray-400">SUNRISE <span className="text-gray-600 font-semibold">06:15 AM</span></p>
                    <p className="text-[11px] text-gray-400">SUNSET <span className="text-gray-600 font-semibold">07:45 PM</span></p>
                  </div>
                </div>
              </div>
            </div>

            {/* Import cast & crew */}
            <div>
              <p className="text-xs font-bold text-gray-700 mb-1">Import Cast & Crew Members</p>
              <p className="text-xs text-gray-400 mb-3">Select a source to populate your schedule with cast and crew details.</p>
              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-800">Production Budget</p>
                    <p className="text-xs text-gray-400">Import crew list</p>
                  </div>
                </button>
                <button className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-800">Contact List</p>
                    <p className="text-xs text-gray-400">Add from address book</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Shooting schedule table */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Shooting Schedule</p>
                <p className="text-xs text-gray-400">Total pages: {day.sceneIds.length}/8</p>
              </div>
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      {["SCN","SET / DESCRIPTION","D/N","I/E","CAST","PGS"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {day.sceneIds.length === 0 ? (
                      <tr><td colSpan={6} className="px-3 py-4 text-center text-gray-400">No scenes scheduled</td></tr>
                    ) : (
                      day.sceneIds.slice(0, 3).map((_, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-semibold text-gray-700">{i + 1}</td>
                          <td className="px-3 py-2">
                            <p className="font-semibold text-gray-800">SCENE LOCATION — EXT</p>
                            <p className="text-gray-400">Completed sequence #{i + 1}</p>
                          </td>
                          <td className="px-3 py-2 text-gray-600">DAY</td>
                          <td className="px-3 py-2 text-gray-600">EXT</td>
                          <td className="px-3 py-2 text-gray-600">1, 2</td>
                          <td className="px-3 py-2 font-semibold text-gray-700">{i + 1}/8</td>
                        </tr>
                      ))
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
                      {["#","CHARACTER","ARTIST","PICKUP","ON SET",""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {castRows.map((row, i) => (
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
                      {["#","DEPT","ROLE","NAME","PICKUP","ON SET",""].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase text-[10px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {crewRows.length === 0 ? (
                      <tr><td colSpan={7} className="px-3 py-4 text-center text-gray-400 text-xs">No crew required</td></tr>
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
                rows={4}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder:text-gray-300 outline-none focus:border-blue-400 transition resize-none"
              />
            </div>

            {/* Departmental Requirements */}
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
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">
            Cancel
          </button>
          <button
            onClick={onPublish}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            Publish Call Sheet
          </button>
        </div>
      </div>
    </div>
  );
}
