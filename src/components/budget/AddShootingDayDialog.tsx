"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, X, RefreshCw } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useBudgetStore } from "@/store/useBudgetStore";
import type { LocationInput } from "./budgetTypes";
import SyncScriptDialog from "@/components/schedule/stripboard/SyncScriptDialog";

interface AddShootingDayDialogProps {
  open: boolean;
  onClose: () => void;
  nextDayNo?: number;
  movieId: string;
}

const EMPTY_LOCATION: LocationInput = { location_name: "", full_addres: "", maplink: "", details: "" };

export default function AddShootingDayDialog({
  open,
  onClose,
  nextDayNo = 1,
  movieId,
}: AddShootingDayDialogProps) {
  const {
    activeListId,
    callSheets,
    breakdownScenes,
    fetchCallSheets,
    fetchBreakdownScenes,
    addShootingDay,
  } = useBudgetStore();

  const [dayNo, setDayNo] = useState(nextDayNo);
  const [shootDate, setShootDate] = useState("");
  const [selectedScenes, setSelectedScenes] = useState<Set<string>>(new Set());
  const [selectedCallSheets, setSelectedCallSheets] = useState<Set<string>>(new Set());
  const [locations, setLocations] = useState<LocationInput[]>([{ ...EMPTY_LOCATION }]);
  const [searchScene, setSearchScene] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [noBreakdown, setNoBreakdown] = useState(false);
  const [showSync, setShowSync] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setNoBreakdown(false);
    Promise.all([
      fetchCallSheets(),
      fetchBreakdownScenes(movieId),
    ]).finally(() => setLoading(false));
  }, [open, movieId]);

  useEffect(() => {
    if (!loading && open && breakdownScenes.length === 0) {
      setNoBreakdown(true);
    } else {
      setNoBreakdown(false);
    }
  }, [loading, breakdownScenes.length, open]);

  useEffect(() => {
    if (open) setDayNo(nextDayNo);
  }, [open, nextDayNo]);

  function toggleScene(id: string) {
    setSelectedScenes((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleCallSheet(id: string) {
    setSelectedCallSheets((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function updateLocation(index: number, field: keyof LocationInput, value: string) {
    setLocations((prev) => prev.map((l, i) => i === index ? { ...l, [field]: value } : l));
  }

  function addLocation() {
    setLocations((prev) => [...prev, { ...EMPTY_LOCATION }]);
  }

  function removeLocation(index: number) {
    setLocations((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCreate() {
    if (!activeListId || !dayNo) return;
    setCreating(true);
    try {
      await addShootingDay({
        movie_budget: activeListId,
        day_number: dayNo,
        shoot_date: shootDate || new Date().toISOString().slice(0, 10),
        call_sheets: Array.from(selectedCallSheets),
        locations: locations.filter((l) => l.location_name.trim()),
        scene: Array.from(selectedScenes),
      });
      onClose();
    } finally {
      setCreating(false);
    }
  }

  const visibleScenes = breakdownScenes.filter((s) => {
    if (!searchScene.trim()) return true;
    const q = searchScene.toLowerCase();
    return (
      s.scene_label.toLowerCase().includes(q) ||
      String(s.scene_number).includes(q) ||
      s.description.toLowerCase().includes(q)
    );
  });

  return (
    <>
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[90vw] max-w-6xl p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0 sm:max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pr-14 py-4 border-b border-gray-100">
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
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowSync(true)}
              variant="outline"
              className="flex items-center gap-1.5 px-4"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-Sync Script
            </Button>
            <Button
              onClick={handleCreate}
              disabled={creating || !activeListId || !dayNo}
              className="bg-gray-900 hover:bg-gray-800 px-5"
            >
              {creating ? "Creating…" : "Create Day Schedule"}
            </Button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left panel */}
          <div className="w-64 border-r border-gray-100 p-5 overflow-y-auto flex-shrink-0 space-y-6">
            {/* Schedule basics */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Schedule Basics</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">
                    Day No. <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={dayNo}
                    onChange={(e) => setDayNo(Number(e.target.value))}
                    className={`w-full border rounded-lg px-2 py-1.5 text-sm text-gray-900 outline-none focus:border-blue-400 transition ${!dayNo ? "border-red-300 bg-red-50" : "border-gray-200"}`}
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

            {/* Call sheets */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Call Sheet</p>
              {callSheets.length === 0 ? (
                <p className="text-xs text-gray-400">Loading…</p>
              ) : (
                <div className="space-y-1.5">
                  {callSheets.map((cs) => (
                    <label
                      key={cs.id}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer transition ${
                        selectedCallSheets.has(cs.id)
                          ? "border-blue-400 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCallSheets.has(cs.id)}
                        onChange={() => toggleCallSheet(cs.id)}
                        className="cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-700">{cs.name}</p>
                        <p className="text-[10px] text-gray-400">{cs.from_time.slice(0, 5)} – {cs.to_time.slice(0, 5)}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Locations */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                <MapPin className="w-3 h-3 inline mr-1" />Locations
              </p>
              <div className="space-y-3">
                {locations.map((loc, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3 relative">
                    {locations.length > 1 && (
                      <button
                        onClick={() => removeLocation(i)}
                        className="absolute top-2 right-2 text-gray-300 hover:text-red-400 cursor-pointer transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    <input
                      value={loc.location_name}
                      onChange={(e) => updateLocation(i, "location_name", e.target.value)}
                      placeholder="Location name"
                      className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-blue-400 mb-1.5 bg-white"
                    />
                    <input
                      value={loc.full_addres}
                      onChange={(e) => updateLocation(i, "full_addres", e.target.value)}
                      placeholder="Full address"
                      className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-blue-400 mb-1.5 bg-white"
                    />
                    <input
                      value={loc.maplink}
                      onChange={(e) => updateLocation(i, "maplink", e.target.value)}
                      placeholder="Map link (optional)"
                      className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 outline-none focus:border-blue-400 bg-white"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={addLocation}
                className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer font-medium border border-dashed border-blue-300 rounded-lg px-3 py-1.5 w-full justify-center mt-2"
              >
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
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <circle cx="11" cy="11" r="8" strokeWidth={2} />
                  <path d="m21 21-4.35-4.35" strokeWidth={2} />
                </svg>
                <input
                  value={searchScene}
                  onChange={(e) => setSearchScene(e.target.value)}
                  placeholder="Search scene #, slug..."
                  className="text-xs bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-36"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
                Loading scenes…
              </div>
            ) : noBreakdown ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <p className="text-sm text-gray-500">No breakdown found for this project.</p>
                <p className="text-xs text-gray-400">Go to the Breakdown section and sync your screenplay first.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-[32px_48px_1fr_56px_56px_60px] gap-3 px-6 py-2 bg-gray-50 border-b border-gray-100">
                  <div />
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">#</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">Slugline</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">I/E</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">D/N</p>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">Pages</p>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {visibleScenes.map((scene) => (
                    <div
                      key={scene.id}
                      onClick={() => toggleScene(scene.id)}
                      className={`grid grid-cols-[32px_48px_1fr_56px_56px_60px] gap-3 px-6 py-3 border-b border-gray-50 cursor-pointer transition items-center ${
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
                      <span className="text-sm font-bold text-blue-500">{scene.scene_number}</span>
                      <div>
                        <p className={`text-xs font-bold uppercase truncate ${selectedScenes.has(scene.id) ? "text-blue-700" : "text-gray-800"}`}>
                          {scene.scene_label || `Scene ${scene.scene_number}`}
                        </p>
                        {scene.description && (
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate">{scene.description}</p>
                        )}
                      </div>
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">{scene.int_ext}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">{scene.day_night}</span>
                      <span className="text-xs text-gray-500">{scene.pages}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <SyncScriptDialog
      open={showSync}
      onClose={() => setShowSync(false)}
      onSync={() => fetchBreakdownScenes(movieId)}
    />
    </>
  );
}
