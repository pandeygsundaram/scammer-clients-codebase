"use client";

import { useState } from "react";
import { X, Trash2, Copy, CheckCircle, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { PHASES, PHASE_CATEGORIES } from "./scheduleConstants"; // PHASE_CATEGORIES kept as fallback for empty phases
import type { ScheduleEvent, EventStatus, PhaseKey, ScheduleTask, ApiPhase } from "./scheduleTypes";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, "id">) => void;
  onDelete?: () => void;
  initial?: ScheduleEvent | null;
  timelineName?: string;
  phases?: ApiPhase[];
  onOpenStripboard?: () => void;
}

const STATUSES: EventStatus[] = ["In Progress", "On Hold", "Needs Review", "Completed"];

const STATUS_ACTIVE = "bg-blue-500 text-white border-blue-500";
const STATUS_IDLE = "bg-white text-gray-600 border-gray-200 hover:border-blue-300";

const today = format(new Date(), "yyyy-MM-dd");

export default function CreateEventDialog({ open, onClose, onSave, onDelete, initial, timelineName, phases = [], onOpenStripboard }: Props) {
  const defaultPhase = (initial?.phase ?? phases[0]?.name ?? "Development") as PhaseKey;
  const defaultCategory = initial?.category ?? phases[0]?.categories[0]?.name ?? PHASE_CATEGORIES["Development"]?.[0] ?? "";

  const [name, setName] = useState(initial?.name ?? "");
  const [status, setStatus] = useState<EventStatus>(initial?.status ?? "In Progress");
  const [phase, setPhase] = useState<PhaseKey>(defaultPhase);
  const [category, setCategory] = useState(defaultCategory);
  const [startDate, setStartDate] = useState(initial?.startDate ?? today);
  const [endDate, setEndDate] = useState(initial?.endDate ?? today);
  const [tasks, setTasks] = useState<ScheduleTask[]>(initial?.tasks ?? []);
  const [newTask, setNewTask] = useState("");
  const [members, setMembers] = useState(initial?.assignedMembers ?? []);
  const [memberSearch, setMemberSearch] = useState("");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const isEdit = !!initial;

  // Use API phases when available, fall back to hardcoded constants
  const hasApiPhases = phases.length > 0;
  const phaseNames: PhaseKey[] = hasApiPhases
    ? (phases.map((p) => p.name) as PhaseKey[])
    : PHASES;

  function categoriesForPhase(p: PhaseKey): string[] {
    if (hasApiPhases) {
      const apiPhase = phases.find((ap) => ap.name.toLowerCase() === p.toLowerCase());
      if (apiPhase && apiPhase.categories.length > 0) {
        return apiPhase.categories.map((c) => c.name);
      }
    }
    return PHASE_CATEGORIES[p] ?? [];
  }

  function handlePhaseChange(p: PhaseKey) {
    setPhase(p);
    const cats = categoriesForPhase(p);
    setCategory(cats[0] ?? "");
  }

  function addTask() {
    if (!newTask.trim()) return;
    setTasks((t) => [...t, { id: uuid(), text: newTask.trim(), done: false }]);
    setNewTask("");
  }

  function toggleTask(id: string) {
    setTasks((t) => t.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  function removeTask(id: string) {
    setTasks((t) => t.filter((task) => task.id !== id));
  }

  function handleSave() {
    if (!name.trim()) return;
    const apiPhase    = phases.find((p) => p.name.toLowerCase() === phase.toLowerCase());
    const apiCategory = apiPhase?.categories.find((c) => c.name.toLowerCase() === category.toLowerCase());
    onSave({
      name: name.trim(),
      status,
      phase,
      phaseId:    apiPhase?.id,
      category,
      categoryId: apiCategory?.id,
      startDate,
      endDate,
      tasks,
      assignedMembers: members,
      notes,
    });
    onClose();
  }

  const dayDiff = Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0">
        <VisuallyHidden>
          <DialogTitle>{isEdit ? "Edit Event" : "Create New Event"}</DialogTitle>
        </VisuallyHidden>
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{isEdit ? "Edit Event" : "Create New Event"}</h2>
              {timelineName && (
                <p className="text-xs text-gray-400 mt-0.5">{phase} · {timelineName}</p>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
          {/* Event name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Event Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Act 1 Chase Sequence Prep"
              className="w-full border-b border-gray-200 pb-2 text-base text-gray-800 placeholder:text-gray-300 outline-none focus:border-blue-400 transition bg-transparent"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Status</label>
            <div className="flex items-center gap-2 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3 py-1 rounded-lg border text-sm font-medium transition cursor-pointer ${status === s ? STATUS_ACTIVE : STATUS_IDLE}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Phase + Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Production Phase</label>
              <select
                value={phase}
                onChange={(e) => handlePhaseChange(e.target.value as PhaseKey)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-400 transition bg-white cursor-pointer"
              >
                {phaseNames.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-400 transition bg-white cursor-pointer"
              >
                {categoriesForPhase(phase).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Stripboard info box — only for Production phase */}
          {phase === "Production" && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex gap-3">
              <div className="flex-shrink-0 bg-green-100 rounded-lg p-2 h-fit">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-green-800">Plan shooting in Stripboard</p>
                <p className="text-xs text-green-700 mt-0.5 leading-relaxed">
                  Stripboard is specifically for organising your shooting schedule — arrange scenes into shooting days, manage day breaks, and optimise your shoot order.
                </p>
                <button
                  onClick={() => { onClose(); onOpenStripboard?.(); }}
                  className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-100 hover:bg-green-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Open Stripboard →
                </button>
              </div>
            </div>
          )}

          {/* Timeframe */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Timeframe</label>
            <div className="flex items-center gap-3 border border-gray-200 rounded-xl p-3">
              <div className="flex-1">
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">Start</p>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="text-sm font-semibold text-gray-800 outline-none bg-transparent cursor-pointer"
                />
              </div>
              <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              <div className="flex-1">
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">End</p>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="text-sm font-semibold text-gray-800 outline-none bg-transparent cursor-pointer"
                />
              </div>
              <div className="bg-gray-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                {dayDiff} DAYS
              </div>
            </div>
          </div>

          {/* Tasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tasks</label>
              <span className="text-xs text-gray-400">{tasks.length} tasks · {tasks.filter((t) => t.done).length} done</span>
            </div>
            <div className="space-y-1.5 mb-2">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-2 group">
                  <button onClick={() => toggleTask(task.id)} className="cursor-pointer flex-shrink-0">
                    <CheckCircle className={`w-4 h-4 ${task.done ? "text-green-500" : "text-gray-300"}`} />
                  </button>
                  <span className={`text-sm flex-1 ${task.done ? "line-through text-gray-400" : "text-gray-700"}`}>{task.text}</span>
                  <button onClick={() => removeTask(task.id)} className="opacity-0 group-hover:opacity-100 cursor-pointer text-gray-400 hover:text-red-500 transition">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border border-dashed border-gray-200 rounded-lg px-3 py-2">
              <Plus className="w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="Add task"
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 flex-1"
              />
            </div>
          </div>

          {/* Assigned Members */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Assigned Members</label>
            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search cast or crew by name or role..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 flex-1"
              />
            </div>
          </div>

          {/* File Attachments */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">File Attachments</label>
            <button className="w-full border border-dashed border-gray-200 rounded-lg py-3 text-sm text-gray-400 flex items-center justify-center gap-2 hover:border-blue-300 hover:text-blue-500 transition cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Upload files
            </button>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes, context or instructions for this event..."
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-blue-400 transition resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-white">
          <div className="flex items-center gap-2">
            {isEdit && onDelete && (
              <Button onClick={onDelete} variant="outline" className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            )}
            <Button variant="outline">
              <Copy className="w-4 h-4" />
              Duplicate
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={onClose} variant="ghost">Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={!name.trim()}
              className="bg-gray-900 hover:bg-gray-800"
            >
              <CheckCircle className="w-4 h-4" />
              Save Event
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
