"use client";

import { useState } from "react";
import { X, RefreshCw, MapPin, Clock, Plus } from "lucide-react";
import type { ShootingDay } from "./budgetTypes";

const MOCK_SCENES = [
  { id: "3", slugline: "OLD WAREHOUSE", description: "The confrontation and fight sequence.", intExt: "INT", dayNight: "NIGHT", location: "Old Warehouse", pages: "4, 5", assignedDay: "Day 5" },
  { id: "4", slugline: "HERO APARTMENT – BEDROOM", description: "Hero packs his bag.", intExt: "INT", dayNight: "NIGHT", location: "Hero Apartment", pages: "1, 2", assignedDay: "Day 1" },
  { id: "5", slugline: "TRAIN STATION", description: "The goodbye scene.", intExt: "EXT", dayNight: "DAY", location: "Mumbai Streets", pages: "3", assignedDay: "Day 2" },
  { id: "6", slugline: "ROOFTOP – OVERLOOK", description: "Hero contemplates his next move.", intExt: "EXT", dayNight: "NIGHT", location: "", pages: "1, 5", assignedDay: "" },
  { id: "7", slugline: "POLICE STATION – LOBBY", description: "Villain is released on bail.", intExt: "INT", dayNight: "DAY", location: "", pages: "2, 2", assignedDay: "" },
  { id: "8", slugline: "CITY CAFE", description: "Planning the heist.", intExt: "EXT", dayNight: "DAY", location: "", pages: "3, 5", assignedDay: "" },
  { id: "9", slugline: "HIGHWAY 66", description: "Establishing shots for chase.", intExt: "EXT", dayNight: "DAY", location: "", pages: "0, 5", assignedDay: "" },
  { id: "10", slugline: "ABANDONED HOSPITAL", description: "Final showdown begins.", intExt: "INT", dayNight: "NIGHT", location: "", pages: "5", assignedDay: "" },
  { id: "11", slugline: "SAFE HOUSE – KITCHEN", description: "Sidekick tends to wounds.", intExt: "INT", dayNight: "NIGHT", location: "", pages: "1, 5", assignedDay: "" },
  { id: "12", slugline: "CITY PARK – BENCH", description: "Meeting the informant.", intExt: "INT", dayNight: "DAY", location: "", pages: "1", assignedDay: "" },
];

interface AddShootingDayDialogProps {
  open: boolean;
  onClose: () => void;
  onCreateDay: (day: Omit<ShootingDay, "id">) => void;
  nextDayNo?: number;
  listId: string;
}

export default function AddShootingDayDialog({
  open,
  onClose,
  onCreateDay,
  nextDayNo = 6,
  listId,
}: AddShootingDayDialogProps) {
  const [dayNo, setDayNo] = useState(nextDayNo);
  const [shootDate, setShootDate] = useState("");
  const [locationName, setLocationName] = useState("Advisors Hero Home");
  const [selectedScenes, setSelectedScenes] = useState<Set<string>>(new Set());
  const [searchScene, setSearchScene] = useState("");
  const [hideScheduled, setHideScheduled] = useState(false);
  const [hasSynced, setHasSynced] = useState(false);

  if (!open) return null;

  function toggleScene(id: string) {
    setSelectedScenes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const visibleScenes = MOCK_SCENES.filter((s) => {
    if (hideScheduled && s.assignedDay) return false;
    if (searchScene && !s.slugline.toLowerCase().includes(searchScene.toLowerCase())) return false;
    return true;
  });

  function handleCreate() {
    const sceneNums = Array.from(selectedScenes).map((id) => parseInt(id, 10));
    onCreateDay({
      listId,
      dayNo,
      shootDate: shootDate || new Date().toLocaleDateString("en-IN"),
      locationName,
      sceneNumbers: sceneNums,
      callSheetAdded: false,
      productionNote: "",
      totalCost: 0,
      resources: [],
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[820px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-blue-600">
                <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth={2} />
                <path d="M16 2v4M8 2v4M3 10h18" strokeWidth={2} strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Add Shooting Day</h2>
              <p className="text-xs text-gray-400">Schedule scenes and resources for a new production day</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setHasSynced(true)}
              className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-Sync from Breakdown
            </button>
            <button
              onClick={handleCreate}
              className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-5 py-2 rounded-lg transition cursor-pointer"
            >
              Create Day Schedule
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-sm cursor-pointer">
              Cancel
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left: basics */}
          <div className="w-60 border-r border-gray-100 p-5 overflow-y-auto flex-shrink-0">
            {/* Schedule basics */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Schedule Basics</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">Day No.</label>
                  <input
                    type="number"
                    value={dayNo}
                    onChange={(e) => setDayNo(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-gray-900 outline-none focus:border-blue-400 transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">Shoot Date</label>
                  <input
                    type="date"
                    value={shootDate}
                    onChange={(e) => setShootDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-400 transition"
                  />
                </div>
              </div>
            </div>

            {/* Call sheet */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Call Sheet</p>
              </div>

              <div className="space-y-1.5 text-xs text-gray-600 mb-2">
                <div className="flex justify-between">
                  <span>Regular</span>
                  <span className="font-medium">7am to 6pm</span>
                </div>
                <div className="flex justify-between">
                  <span>Afternoon</span>
                  <span className="font-medium">2pm to 10pm</span>
                </div>
              </div>
              <button className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer font-medium border border-dashed border-blue-300 rounded-lg px-3 py-1.5 w-full justify-center">
                <Plus className="w-3 h-3" /> Add Call Sheet
              </button>
            </div>

            {/* Locations */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center">
                  <MapPin className="w-3 h-3 text-orange-600" />
                </div>
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Locations</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 mb-2">
                <p className="text-xs font-semibold text-gray-700">{locationName}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Sindhu 1st Floor | 6, 7th main, 80 Feet Rd.</p>
                <button className="text-[10px] text-blue-500 hover:underline mt-0.5 cursor-pointer">
                  View on Map ↗
                </button>
              </div>
              <button className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer font-medium border border-dashed border-blue-300 rounded-lg px-3 py-1.5 w-full justify-center">
                <Plus className="w-3 h-3" /> Add Location
              </button>
            </div>
          </div>

          {/* Right: scene selection */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  Scene Selection
                  <span className="bg-blue-100 text-blue-600 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {selectedScenes.size} selected
                  </span>
                </h3>
                <p className="text-xs text-gray-400">Select scenes to add to this day&apos;s schedule</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <circle cx="11" cy="11" r="8" strokeWidth={2} />
                    <path d="m21 21-4.35-4.35" strokeWidth={2} />
                  </svg>
                  <input
                    value={searchScene}
                    onChange={(e) => setSearchScene(e.target.value)}
                    placeholder="Search scene #, slug, or tags..."
                    className="text-xs bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-36"
                  />
                </div>
                <button
                  onClick={() => setHideScheduled((v) => !v)}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                    hideScheduled ? "border-blue-300 bg-blue-50 text-blue-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Hide Scheduled
                </button>
              </div>
            </div>

            {!hasSynced ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
                <p className="text-sm text-gray-500 text-center">
                  Your are waiting! Start adding your day wise budget to bring your project to life.
                </p>
                <button
                  onClick={() => setHasSynced(true)}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-6 py-3 rounded-xl transition cursor-pointer"
                >
                  Start Sync from Breakdown
                </button>
              </div>
            ) : (
              <>
                {/* Scene table header */}
                <div className="grid grid-cols-[32px_40px_1fr_60px_60px_1fr_60px] gap-3 px-6 py-2 bg-gray-50 border-b border-gray-100">
                  <div />
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">#</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">Slugline</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">I/E</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">D/N</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">Location</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">Pages</p>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {visibleScenes.map((scene) => (
                    <div
                      key={scene.id}
                      onClick={() => toggleScene(scene.id)}
                      className={`grid grid-cols-[32px_40px_1fr_60px_60px_1fr_60px] gap-3 px-6 py-3 border-b border-gray-50 cursor-pointer transition items-center ${
                        selectedScenes.has(scene.id) ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedScenes.has(scene.id)}
                        onChange={() => toggleScene(scene.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="cursor-pointer"
                      />
                      <span className="text-sm font-semibold text-gray-700">{scene.id}</span>
                      <div>
                        <p className={`text-xs font-bold uppercase ${
                          selectedScenes.has(scene.id) ? "text-blue-700" : "text-gray-800"
                        }`}>
                          {scene.slugline}
                          {scene.assignedDay && (
                            <span className="ml-2 text-[10px] bg-orange-100 text-orange-600 font-semibold px-1.5 py-0.5 rounded-full normal-case">
                              {scene.assignedDay}
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{scene.description}</p>
                      </div>
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">
                        {scene.intExt}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">
                        {scene.dayNight}
                      </span>
                      <p className="text-xs text-gray-500">{scene.location || "Not assigned"}</p>
                      <p className="text-xs text-gray-500">{scene.pages}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
