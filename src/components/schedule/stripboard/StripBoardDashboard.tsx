"use client";

import { useState, useRef } from "react";
import { format, parseISO, addDays } from "date-fns";
import { RefreshCw, Plus, ChevronDown, Check, GripVertical, X } from "lucide-react";
import toast from "react-hot-toast";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import type { StripScene, ShootingDay } from "@/store/useStripBoardStore";
import NewStripEventDialog from "./NewStripEventDialog";
import CallTimePopup from "./CallTimePopup";
import SyncScriptDialog from "./SyncScriptDialog";
import CallSheetOverlay from "./CallSheetOverlay";

const TAG_COLORS: Record<string, string> = {
  EXT: "bg-orange-100 text-orange-600",
  INT: "bg-blue-100 text-blue-600",
  DAY: "bg-yellow-100 text-yellow-700",
  NIGHT: "bg-indigo-100 text-indigo-600",
};

const TAB_FILTERS = ["ALL", "PENDING", "SHOT"] as const;
type TabFilter = typeof TAB_FILTERS[number];

export default function StripBoardDashboard() {
  const {
    scenes, shootingDays, events, activeEventId,
    addEvent, setActiveEvent, addShootingDay,
    dropSceneToDay, removeSceneFromDay,
    toggleCallSheetBlock,
  } = useStripBoardStore();

  const [tab, setTab] = useState<TabFilter>("ALL");
  const [leftFilter, setLeftFilter] = useState("");
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [showEventDropdown, setShowEventDropdown] = useState(false);
  const [showSync, setShowSync] = useState(false);
  const [callTimeForDay, setCallTimeForDay] = useState<string | null>(null);
  const [callTimeAnchor, setCallTimeAnchor] = useState<{ top: number; left: number } | null>(null);
  const [callSheetDay, setCallSheetDay] = useState<number | null>(null); // index
  const [publishedDays, setPublishedDays] = useState<Set<string>>(new Set());

  // Drag state
  const draggingScene = useRef<StripScene | null>(null);
  const [draggingOverDay, setDraggingOverDay] = useState<string | null>(null);

  const activeEvent = events.find((e) => e.id === activeEventId);

  const filteredScenes = scenes.filter((s) => {
    if (tab === "PENDING" && s.status !== "pending") return false;
    if (tab === "SHOT" && s.status !== "shot") return false;
    if (leftFilter.trim() && !s.slugLine.toLowerCase().includes(leftFilter.toLowerCase())) return false;
    return true;
  });

  const shotCount = scenes.filter((s) => s.status === "shot").length;
  const scheduledCount = scenes.filter((s) => s.status === "scheduled").length;
  const pendingCount = scenes.filter((s) => s.status === "pending").length;

  function handleDragStart(scene: StripScene) {
    draggingScene.current = scene;
  }

  function handleDrop(dayId: string) {
    if (!draggingScene.current) return;
    if (!activeEventId) {
      draggingScene.current = null;
      setDraggingOverDay(null);
      toast.error("Please select an event first before scheduling scenes.");
      return;
    }
    dropSceneToDay(draggingScene.current.id, dayId);
    draggingScene.current = null;
    setDraggingOverDay(null);
  }

  function handleAddDay() {
    const lastDay = shootingDays[shootingDays.length - 1];
    const nextDate = lastDay
      ? format(addDays(parseISO(lastDay.date), 1), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd");
    addShootingDay(nextDate);
  }

  function handlePublish(dayId: string) {
    setPublishedDays((s) => new Set([...s, dayId]));
  }

  const callSheetDayObj = callSheetDay !== null ? shootingDays[callSheetDay] : null;

  return (
    <div className="flex flex-col bg-[#F5F6FA] h-full">
      {/* ── Project sub-header ── */}
      <div className="bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-gray-900 flex items-center justify-center flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" fill="white"/>
                <rect x="8" y="1" width="5" height="5" rx="1" fill="white"/>
                <rect x="1" y="8" width="5" height="5" rx="1" fill="white"/>
                <rect x="8" y="8" width="5" height="5" rx="1" fill="white"/>
              </svg>
            </div>
            <span className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              B PROJECT: {activeEvent?.name ?? "Untitled"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span><span className="font-semibold text-gray-800">{shotCount}</span> · Shot</span>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span><span className="font-semibold text-gray-800">{scheduledCount}</span> · Scheduled</span>
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
            <span><span className="font-semibold text-gray-800">{pendingCount}</span> · Pending</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSync(true)}
            className="flex items-center gap-1.5 border border-blue-300 text-blue-500 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-Sync Script
          </button>
          <button
            onClick={() => shootingDays.length > 0 && setCallSheetDay(0)}
            className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            Publish Shooting Call Sheet
          </button>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Left — Script Breakdown ── */}
        <div className="w-[280px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
          {/* Left header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Script Breakdown</span>
              <span className="text-xs text-gray-400">{scenes.length} scenes</span>
            </div>

            {/* Event toggle */}
            <div className="relative mb-2">
              <button
                onClick={() => setShowEventDropdown((v) => !v)}
                className="flex items-center gap-2 w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <span className="flex-1 text-left text-sm font-medium">{activeEvent?.name ?? "Select Event"}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>
              {showEventDropdown && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowEventDropdown(false)} />
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-lg z-40 py-1 overflow-hidden">
                    {events.map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => { setActiveEvent(ev.id); setShowEventDropdown(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-sm text-gray-700 cursor-pointer"
                      >
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="flex-1 text-left">{ev.name}</span>
                        {ev.id === activeEventId && <Check className="w-3.5 h-3.5 text-blue-500" />}
                      </button>
                    ))}
                    <button
                      onClick={() => { setShowEventDropdown(false); setShowNewEvent(true); }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-sm text-blue-500 cursor-pointer border-t border-gray-100"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Event
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Tabs */}
            <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
              {TAB_FILTERS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${tab === t ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"}`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="mt-2 flex items-center gap-2 border border-gray-200 rounded-lg px-2.5 py-1.5">
              <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text"
                value={leftFilter}
                onChange={(e) => setLeftFilter(e.target.value)}
                placeholder="Search scenes..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
          </div>

          {/* Scene list */}
          <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
            {filteredScenes.map((scene) => (
              <div
                key={scene.id}
                draggable
                onDragStart={() => handleDragStart(scene)}
                className="border-b border-gray-50 px-3 py-2.5 hover:bg-gray-50 cursor-grab active:cursor-grabbing group"
              >
                <div className="flex items-start gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-300 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] font-bold text-gray-400">{scene.sceneNumber}</span>
                      <span className="text-xs font-semibold text-gray-800 truncate">{scene.slugLine}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 truncate mb-1">{scene.description}</p>
                    <div className="flex items-center gap-1 flex-wrap">
                      {scene.tags.map((tag) => (
                        <span key={tag} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${TAG_COLORS[tag] ?? "bg-gray-100 text-gray-500"}`}>
                          {tag}
                        </span>
                      ))}
                      <span className="text-[10px] text-gray-400 ml-auto">{scene.pages}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredScenes.length === 0 && (
              <div className="flex items-center justify-center h-20 text-xs text-gray-400">No scenes found</div>
            )}
          </div>
        </div>

        {/* ── Right — Shooting Schedule ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Right sub-header */}
          <div className="bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
              </svg>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Shooting Schedule</span>
            </div>
            {/* Tag filter pills */}
            <div className="flex items-center gap-1.5">
              {["INT/DAY", "INT/NIGHT", "EXT/DAY", "EXT/NIGHT"].map((f) => (
                <span key={f} className="text-[10px] font-semibold px-2 py-1 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 cursor-pointer">
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Day columns */}
          <div className="flex-1 overflow-x-auto overflow-y-auto">
            <div className="flex h-full gap-0" style={{ minWidth: shootingDays.length * 280 + 120 }}>
              {shootingDays.map((day, idx) => (
                <ShootingDayColumn
                  key={day.id}
                  day={day}
                  scenes={scenes}
                  isDraggingOver={draggingOverDay === day.id}
                  onDragOver={(e) => { e.preventDefault(); setDraggingOverDay(day.id); }}
                  onDragLeave={() => setDraggingOverDay(null)}
                  onDrop={() => handleDrop(day.id)}
                  onRemoveScene={(sceneId) => removeSceneFromDay(sceneId, day.id)}
                  onCallTime={(e) => {
                    if (callTimeForDay === day.id) { setCallTimeForDay(null); setCallTimeAnchor(null); return; }
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    setCallTimeAnchor({ top: rect.bottom + 6, left: rect.left });
                    setCallTimeForDay(day.id);
                  }}
                  onViewCallSheet={() => setCallSheetDay(idx)}
                  isPublished={publishedDays.has(day.id)}
                />
              ))}

              {/* Add Day button */}
              <div className="w-[120px] flex-shrink-0 flex items-start justify-center pt-6 px-3">
                <button
                  onClick={handleAddDay}
                  className="flex flex-col items-center gap-2 text-gray-400 hover:text-blue-500 transition cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 group-hover:border-blue-400 flex items-center justify-center transition">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">Add Day</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Call Time Popup (fixed so it isn't clipped by overflow container) ── */}
      {callTimeForDay && (() => {
        const popupDay = shootingDays.find((d) => d.id === callTimeForDay);
        return popupDay && callTimeAnchor ? (
          <div className="fixed inset-0 z-40" onClick={() => { setCallTimeForDay(null); setCallTimeAnchor(null); }}>
            <div
              className="absolute"
              style={{
                top: callTimeAnchor.top,
                left: Math.min(callTimeAnchor.left, window.innerWidth - 528),
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <CallTimePopup
                day={popupDay}
                onToggleBlock={(blockId) => toggleCallSheetBlock(popupDay.id, blockId)}
                onClose={() => { setCallTimeForDay(null); setCallTimeAnchor(null); }}
              />
            </div>
          </div>
        ) : null;
      })()}

      {/* ── Dialogs ── */}
      {showNewEvent && (
        <NewStripEventDialog
          open
          onClose={() => setShowNewEvent(false)}
          onCreate={(name, phase, category) => addEvent(name, phase, category)}
        />
      )}

      {showSync && (
        <SyncScriptDialog
          open
          onClose={() => setShowSync(false)}
          onSync={() => {}}
        />
      )}

      {callSheetDayObj && (
        <CallSheetOverlay
          day={callSheetDayObj}
          dayIndex={callSheetDay! + 1}
          totalDays={shootingDays.length}
          onClose={() => setCallSheetDay(null)}
          onPublish={() => handlePublish(callSheetDayObj.id)}
          onPrev={() => setCallSheetDay((i) => Math.max(0, (i ?? 0) - 1))}
          onNext={() => setCallSheetDay((i) => Math.min(shootingDays.length - 1, (i ?? 0) + 1))}
        />
      )}
    </div>
  );
}

/* ── Single shooting day column ── */
interface ColProps {
  day: ShootingDay;
  scenes: StripScene[];
  isDraggingOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onRemoveScene: (id: string) => void;
  onCallTime: (e: React.MouseEvent) => void;
  onViewCallSheet: () => void;
  isPublished: boolean;
}

function ShootingDayColumn({
  day, scenes, isDraggingOver, onDragOver, onDragLeave, onDrop,
  onRemoveScene, onCallTime, onViewCallSheet, isPublished,
}: ColProps) {
  const dayScenes = day.sceneIds.map((id) => scenes.find((s) => s.id === id)).filter(Boolean) as StripScene[];
  const totalPagesNum = dayScenes.reduce((acc, s) => acc + (parseInt(s.pages) || 0), 0);
  const enabledBlocks = day.callSheetBlocks.filter((b) => b.enabled);

  const dateLabel = format(parseISO(day.date), "EEE, MMM d");

  const statusColors: Record<ShootingDay["status"], string> = {
    Completed: "bg-green-100 text-green-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Planned: "bg-gray-100 text-gray-600",
  };

  return (
    <div
      className={`w-[280px] flex-shrink-0 border-r border-gray-100 flex flex-col transition ${isDraggingOver ? "bg-blue-50" : "bg-white"}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Day header */}
      <div className="px-3 py-2.5 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {day.dayNumber}
          </div>
          <span className="text-sm font-semibold text-gray-800">{dateLabel}</span>
          <span className="ml-auto text-[10px] text-gray-400">total pages: {totalPagesNum}/8</span>
        </div>

        {/* Call sheet blocks */}
        <div className="space-y-1">
          {enabledBlocks.map((block) => (
            <div key={block.id} className="flex items-center gap-1.5 text-[11px]">
              <span className={`px-2 py-0.5 rounded font-semibold uppercase ${
                block.type === "Regular" ? "bg-blue-100 text-blue-600" :
                block.type === "Night" ? "bg-indigo-100 text-indigo-600" :
                block.type === "Afternoon" ? "bg-orange-100 text-orange-600" :
                "bg-yellow-100 text-yellow-600"
              }`}>{block.type}</span>
              <span className="text-gray-400">{block.startTime.replace(":00","")} – {block.endTime.replace(":00","")}</span>
            </div>
          ))}
        </div>

        {/* Actions row */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={(e) => onCallTime(e)}
            className="text-[11px] font-semibold text-blue-500 hover:text-blue-600 cursor-pointer transition px-2 py-0.5 border border-blue-200 rounded-lg hover:bg-blue-50"
          >
            Set Call Time
          </button>
          <button
            onClick={onViewCallSheet}
            className={`ml-auto text-[11px] font-semibold cursor-pointer transition px-2 py-0.5 border rounded-lg ${
              isPublished
                ? "border-green-300 text-green-600 bg-green-50"
                : "border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500"
            }`}
          >
            {isPublished ? "✓ Published" : "View ▾"}
          </button>
        </div>
      </div>

      {/* Scene cards */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2" style={{ scrollbarWidth: "thin" }}>
        {dayScenes.map((scene) => (
          <div key={scene.id} className="bg-white border border-gray-200 rounded-xl p-2.5 group hover:border-blue-300 transition">
            <div className="flex items-start justify-between gap-1">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold text-blue-500">{scene.sceneNumber}</span>
                  <span className="text-xs font-semibold text-gray-800 truncate">{scene.slugLine}</span>
                </div>
                <p className="text-[11px] text-gray-400 truncate">{scene.description}</p>
                <div className="flex items-center gap-1 mt-1 flex-wrap">
                  {scene.tags.map((tag) => (
                    <span key={tag} className={`text-[10px] font-semibold px-1 py-0.5 rounded ${TAG_COLORS[tag] ?? "bg-gray-100 text-gray-500"}`}>
                      {tag}
                    </span>
                  ))}
                  <span className="text-[10px] text-gray-400 ml-auto">{scene.pages}</span>
                </div>
              </div>
              <button
                onClick={() => onRemoveScene(scene.id)}
                className="opacity-0 group-hover:opacity-100 cursor-pointer text-gray-300 hover:text-red-500 transition flex-shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {isDraggingOver && (
          <div className="border-2 border-dashed border-blue-300 rounded-xl h-16 flex items-center justify-center text-xs text-blue-400 font-medium">
            Drop scene here
          </div>
        )}

        {dayScenes.length === 0 && !isDraggingOver && (
          <div className="h-16 flex items-center justify-center text-xs text-gray-300 border-2 border-dashed border-gray-200 rounded-xl">
            Drag scenes here
          </div>
        )}
      </div>
    </div>
  );
}
