"use client";

import { useState } from "react";
import { X, MapPin, Plus, Trash2, ChevronLeft, ChevronRight, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  const [published, setPublished] = useState(false);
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
            <p className="text-sm text-blue-100 mt-1">Successfully distributed to 6 recipients</p>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="p-6 space-y-4">
              {/* Distribution report card */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Distribution Report</p>
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full uppercase">Success</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 divide-x divide-gray-100 mb-4">
                  {[
                    { value: "6", label: "Total Sent" },
                    { value: "4", label: "Crew Members" },
                    { value: "2", label: "Cast & Talent" },
                  ].map((s) => (
                    <div key={s.label} className="text-center px-4 first:pl-0 last:pr-0">
                      <p className="text-3xl font-black text-gray-900">{s.value}</p>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Channels */}
                <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <span className="text-xs text-gray-500">App Notifications</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs text-gray-500">Email (PDF Attached)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="text-xs text-gray-500">SMS Alerts</span>
                  </div>
                </div>
              </div>

              {/* Day preview card */}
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
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                      </svg>
                      Regular Shift
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {["Direction Note Included", "Camera & Lighting Note Included", "Art & Set Note Included"].map((tag) => (
                      <span key={tag} className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded uppercase">{tag}</span>
                    ))}
                    <span className="text-[9px] font-semibold text-blue-500">+1 MORE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer actions */}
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
              Shooting Days
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <div className="text-right">
              <button onClick={onClose} className="text-xs text-gray-400 hover:text-gray-600 transition cursor-pointer">
                Return to Dashboard →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
                          <Input value={row.character} onChange={(e) => updateCast(row.id, "character", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent border-none shadow-none outline-none h-auto p-0 w-full uppercase rounded-none" />
                        </td>
                        <td className="px-3 py-2">
                          <Input value={row.artist} onChange={(e) => updateCast(row.id, "artist", e.target.value)}
                            className="text-gray-700 bg-transparent border-none shadow-none outline-none h-auto p-0 w-full rounded-none" />
                        </td>
                        <td className="px-3 py-2">
                          <Input value={row.pickup} onChange={(e) => updateCast(row.id, "pickup", e.target.value)}
                            className="text-gray-500 bg-transparent border-none shadow-none outline-none h-auto p-0 w-20 rounded-none" />
                        </td>
                        <td className="px-3 py-2">
                          <Input value={row.onSet} onChange={(e) => updateCast(row.id, "onSet", e.target.value)}
                            className="font-bold text-gray-700 bg-transparent border-none shadow-none outline-none h-auto p-0 w-20 rounded-none" />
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
                        <td className="px-3 py-2"><Input value={row.dept} onChange={(e) => updateCrew(row.id, "dept", e.target.value)} className="text-gray-700 bg-transparent border-none shadow-none h-auto p-0 w-full rounded-none" /></td>
                        <td className="px-3 py-2"><Input value={row.role} onChange={(e) => updateCrew(row.id, "role", e.target.value)} className="text-gray-700 bg-transparent border-none shadow-none h-auto p-0 w-full rounded-none" /></td>
                        <td className="px-3 py-2"><Input value={row.name} onChange={(e) => updateCrew(row.id, "name", e.target.value)} className="text-gray-700 bg-transparent border-none shadow-none h-auto p-0 w-full rounded-none" /></td>
                        <td className="px-3 py-2"><Input value={row.pickup} onChange={(e) => updateCrew(row.id, "pickup", e.target.value)} className="text-gray-500 bg-transparent border-none shadow-none h-auto p-0 w-20 rounded-none" /></td>
                        <td className="px-3 py-2"><Input value={row.onSet} onChange={(e) => updateCrew(row.id, "onSet", e.target.value)} className="font-bold text-gray-700 bg-transparent border-none shadow-none h-auto p-0 w-20 rounded-none" /></td>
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
          <Button onClick={onClose} variant="ghost">Cancel</Button>
          <Button
            onClick={() => { onPublish(); setPublished(true); }}
            className="bg-blue-500 hover:bg-blue-600 rounded-xl px-6 h-10"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            Publish Call Sheet
          </Button>
        </div>
      </div>
    </div>
  );
}
