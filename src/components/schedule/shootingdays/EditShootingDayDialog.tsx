"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useStripBoardStore, type ShootingDayPageData } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";

interface Props {
  day: ShootingDayPageData;
  onClose: () => void;
}

const STATUS_OPTIONS = ["Planned", "In Progress", "Completed"] as const;
const EMPTY_LOC = { location_name: "", full_addres: "", maplink: "" };

export default function EditShootingDayDialog({ day, onClose }: Props) {
  const { callSheets, breakdownScenes, screenplays, fetchCallSheets, fetchBreakdownScenes, fetchScreenplays, updateShootingDay } = useStripBoardStore();
  const { selectedMovie } = useAuditionStore();
  const movieId: string = (selectedMovie as any)?.movie?.id ?? (selectedMovie as any)?.id ?? "";

  const [shootDate, setShootDate] = useState(day.date);
  const [status, setStatus] = useState<typeof STATUS_OPTIONS[number]>(day.status);
  const [locations, setLocations] = useState(
    day.locations.length > 0
      ? day.locations.map((l) => ({ location_name: l, full_addres: "", maplink: "" }))
      : [{ ...EMPTY_LOC }]
  );
  const [selectedScenes, setSelectedScenes] = useState<Set<string>>(new Set());
  const [selectedCallSheets, setSelectedCallSheets] = useState<Set<string>>(new Set());
  const [searchScene, setSearchScene] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const jobs: Promise<any>[] = [fetchCallSheets()];
    if (screenplays.length === 0 && movieId) jobs.push(fetchScreenplays(movieId));
    Promise.all(jobs).then(() => {
      const screenplay = useStripBoardStore.getState().screenplays[0];
      if (screenplay) return fetchBreakdownScenes(screenplay.id);
    }).finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pre-select scenes that match current day scenes by scene_number
  useEffect(() => {
    if (breakdownScenes.length === 0) return;
    const currentNums = new Set(day.scenes.map((s) => String(s.num)));
    const preSelected = new Set(
      breakdownScenes.filter((s) => currentNums.has(String(s.scene_number))).map((s) => s.id)
    );
    setSelectedScenes(preSelected);
  }, [breakdownScenes, day.scenes]);

  // Pre-select call sheets by matching name/type
  useEffect(() => {
    if (callSheets.length === 0) return;
    const match = callSheets.find((cs) =>
      cs.name.toLowerCase().includes(day.callSheet.type.toLowerCase()) ||
      day.callSheet.type.toLowerCase().includes(cs.name.toLowerCase())
    );
    if (match) setSelectedCallSheets(new Set([match.id]));
  }, [callSheets, day.callSheet.type]);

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

  function updateLocation(i: number, field: keyof typeof EMPTY_LOC, value: string) {
    setLocations((prev) => prev.map((l, idx) => idx === i ? { ...l, [field]: value } : l));
  }

  async function handleSave() {
    setSaving(true);
    const ok = await updateShootingDay(day.id, {
      shoot_date: shootDate,
      status: status.toLowerCase().replace(" ", "_"),
      locations: locations.filter((l) => l.location_name.trim()),
      call_sheets: Array.from(selectedCallSheets),
      scene: Array.from(selectedScenes),
    });
    setSaving(false);
    if (ok) onClose();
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
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[90vw] max-w-6xl p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0 sm:max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pr-14 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-slate-600">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Edit Shooting Day {day.dayNum}</h2>
              <p className="text-xs text-gray-400">Update scenes, call sheet and location for this day</p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gray-900 hover:bg-gray-800 px-5"
          >
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left panel */}
          <div className="w-64 border-r border-gray-100 p-5 overflow-y-auto flex-shrink-0 space-y-6">
            {/* Schedule basics */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Schedule Basics</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">Day No.</label>
                  <div className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-gray-500 bg-gray-50">
                    {day.dayNum}
                  </div>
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
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as typeof STATUS_OPTIONS[number])}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-blue-400 transition bg-white"
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Call sheets */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Call Sheet</p>
              {loading ? (
                <p className="text-xs text-gray-400">Loading…</p>
              ) : callSheets.length === 0 ? (
                <p className="text-xs text-gray-400">No call sheets available</p>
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
                        onClick={() => setLocations((prev) => prev.filter((_, idx) => idx !== i))}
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
                onClick={() => setLocations((prev) => [...prev, { ...EMPTY_LOC }])}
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
                <p className="text-xs text-gray-400">Add or remove scenes from this shooting day</p>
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
            ) : breakdownScenes.length === 0 ? (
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
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">{(scene as any).int_ext ?? ""}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 w-fit">{(scene as any).day_night ?? ""}</span>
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
  );
}
