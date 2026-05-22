"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, Trash2, CheckCircle, Plus, ChevronDown, Check, Square } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { PHASES, PHASE_CATEGORIES } from "./scheduleConstants"; // PHASE_CATEGORIES kept as fallback for empty phases
import type { ScheduleEvent, EventStatus, PhaseKey, ScheduleTask, ApiPhase } from "./scheduleTypes";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";
import { useGetTalentsQuery } from "@/features/audition/lib/api/queries";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, "id">) => void;
  onDelete?: () => void;
  initial?: ScheduleEvent | null;
  timelineName?: string;
  phases?: ApiPhase[];
  onOpenStripboard?: () => void;
  onSaveAndOpenStripboard?: (event: Omit<ScheduleEvent, "id">) => Promise<void>;
}

interface CustomSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

function CustomSelect({ label, value, options, onChange }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const selectedLabel = useMemo(
    () => options.find((o) => o.value === value)?.label ?? options[0]?.label ?? "Select",
    [value, options]
  );

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full h-11 rounded-xl border border-[#D9E0EA] bg-white px-3.5 text-sm text-[#1F2937] flex items-center justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#C5D0E0] hover:bg-[#FCFDFE] transition"
      >
        <span className="truncate text-left">{selectedLabel}</span>
        <ChevronDown className={`h-4 w-4 text-[#64748B] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full rounded-2xl border border-white/70 bg-white/90 backdrop-blur-md p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
          <div className="max-h-64 overflow-auto">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full h-9 px-2.5 text-sm rounded-[10px] transition flex items-center gap-2 ${
                    isSelected ? "text-[#111827]" : "text-[#334155]"
                  } hover:bg-[#3B82F6] hover:text-white`}
                >
                  <span className="w-3.5 flex items-center justify-center flex-shrink-0">
                    {isSelected && <Check className="w-3.5 h-3.5 opacity-90" />}
                  </span>
                  <span className="truncate text-left">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const STATUSES: EventStatus[] = ["In Progress", "On Hold", "Needs Review", "Completed"];

const STATUS_ACTIVE = "bg-blue-500 text-white border-blue-500";
const STATUS_IDLE = "bg-white text-gray-600 border-gray-200 hover:border-blue-300";

const today = format(new Date(), "yyyy-MM-dd");

export default function CreateEventDialog({ open, onClose, onSave, onDelete, initial, timelineName, phases = [], onOpenStripboard, onSaveAndOpenStripboard }: Props) {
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
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [memberRoleFilter, setMemberRoleFilter] = useState("All");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [savingToStripboard, setSavingToStripboard] = useState(false);
  const memberRef = useRef<HTMLDivElement | null>(null);

  const { data: memberData, isLoading: membersLoading } = useGetTalentsQuery({
    page: 1,
    search: memberSearch || undefined,
  });
  const memberResults: any[] = memberData?.data?.results ?? [];
  const roleOptions = useMemo(() => {
    const roles = Array.from(new Set(
      memberResults
        .map((m) => (m?.user?.department ?? m?.user_type ?? "").toString().trim())
        .filter(Boolean)
    ));
    return ["All", ...roles];
  }, [memberResults]);

  const filteredMemberResults = useMemo(() => {
    if (memberRoleFilter === "All") return memberResults;
    return memberResults.filter((m) => {
      const role = (m?.user?.department ?? m?.user_type ?? "").toString().trim();
      return role === memberRoleFilter;
    });
  }, [memberResults, memberRoleFilter]);

  function getMemberAvatar(member: any): string {
    const candidates = [
      member?.profile_image,
      member?.profile_picture,
      member?.avatar,
      member?.image,
      member?.photo,
      member?.user?.profile_image,
      member?.user?.profile_picture,
      member?.user?.avatar,
      member?.user?.image,
      member?.user?.photo,
    ].filter((v) => typeof v === "string" && v.trim().length > 0) as string[];

    return candidates[0] ?? "";
  }

  const isEdit = !!initial;

  const hasApiPhases = phases.length > 0;
  const orderedApiPhases = useMemo(
    () => [...phases].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
    [phases]
  );

  const phaseNames: PhaseKey[] = hasApiPhases
    ? (orderedApiPhases.map((p) => p.name) as PhaseKey[])
    : PHASES;

  const phaseOptions = useMemo(
    () => phaseNames.map((p) => ({ value: p, label: p === "Production" ? "Production/Shooting" : p })),
    [phaseNames]
  );
  const categoryOptions = useMemo(
    () => categoriesForPhase(phase).map((c) => ({ value: c, label: c })),
    [phase]
  );

  function categoriesForPhase(p: PhaseKey): string[] {
    if (hasApiPhases) {
      const apiPhase = phases.find((ap) => ap.name.toLowerCase() === p.toLowerCase());
      if (apiPhase && apiPhase.categories.length > 0) {
        return [...apiPhase.categories]
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((c) => c.name);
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

  function updateTaskText(id: string, text: string) {
    setTasks((t) => t.map((task) => task.id === id ? { ...task, text } : task));
  }

  function removeTask(id: string) {
    setTasks((t) => t.filter((task) => task.id !== id));
  }

  function addMember(m: any) {
    const label = m?.screen_name ?? m?.name ?? "Unnamed";
    setMembers((prev) => (prev.includes(label) ? prev : [...prev, label]));
    setShowMemberDropdown(false);
    setMemberSearch("");
    setMemberRoleFilter("All");
  }

  function removeMember(name: string) {
    setMembers((prev) => prev.filter((m) => m !== name));
  }

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (memberRef.current && !memberRef.current.contains(e.target as Node)) {
        setShowMemberDropdown(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function buildEventPayload() {
    const apiPhase = phases.find((p) => p.name.toLowerCase() === phase.toLowerCase());
    const apiCategory = apiPhase?.categories.find((c) => c.name.toLowerCase() === category.toLowerCase());
    return {
      name: name.trim(),
      status,
      phase,
      phaseId: apiPhase?.id,
      category,
      categoryId: apiCategory?.id,
      startDate,
      endDate,
      tasks,
      assignedMembers: members,
      notes,
      attachments,
    };
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave(buildEventPayload());
    onClose();
  }

  async function handleSaveAndOpenStripboard() {
    if (!name.trim() || !onSaveAndOpenStripboard) return;
    setSavingToStripboard(true);
    await onSaveAndOpenStripboard(buildEventPayload());
    setSavingToStripboard(false);
    onClose();
  }

  const dayDiff = Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[100vw] max-w-[1240px] p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0">
        <VisuallyHidden>
          <DialogTitle>{isEdit ? "Edit Event" : "Create New Event"}</DialogTitle>
        </VisuallyHidden>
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

        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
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

          <div className="grid grid-cols-2 gap-4">
            <CustomSelect
              label="Production Phase"
              value={phase}
              options={phaseOptions}
              onChange={(next) => handlePhaseChange(next as PhaseKey)}
            />
            <CustomSelect
              label="Category"
              value={category}
              options={categoryOptions}
              onChange={setCategory}
            />
          </div>

          {phase === "Production" && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex gap-3">
              <div className="flex-shrink-0 bg-green-100 rounded-lg p-2 h-fit">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3.5" y="4" width="17" height="5" rx="2.5" strokeWidth={2.2} />
                  <rect x="3.5" y="10" width="15" height="5" rx="2.5" strokeWidth={2.2} />
                  <rect x="3.5" y="16" width="11" height="4.5" rx="2.25" strokeWidth={2.2} />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-green-800">Plan shooting in Stripboard</p>
                <p className="text-xs text-green-700 mt-0.5 leading-relaxed">
                  Stripboard is specifically for organising your shooting schedule — arrange scenes into shooting days, manage day breaks, and optimise your shoot order.
                </p>
                <button
                  onClick={onSaveAndOpenStripboard ? handleSaveAndOpenStripboard : () => { onClose(); onOpenStripboard?.(); }}
                  disabled={savingToStripboard || !name.trim()}
                  className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-green-800 bg-green-200 hover:bg-green-300 disabled:opacity-50 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3.5" y="4" width="17" height="5" rx="2.5" strokeWidth={2.2} />
                    <rect x="3.5" y="10" width="15" height="5" rx="2.5" strokeWidth={2.2} />
                    <rect x="3.5" y="16" width="11" height="4.5" rx="2.25" strokeWidth={2.2} />
                  </svg>
                  {savingToStripboard ? "Saving…" : "Save & Open Stripboard →"}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Timeframe</label>
            <div className="flex items-center gap-3 border border-gray-200 rounded-xl p-3">
              <div className="flex-1">
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">Start</p>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-sm font-semibold text-gray-800 outline-none bg-transparent cursor-pointer" />
              </div>
              <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              <div className="flex-1">
                <p className="text-[10px] font-semibold text-gray-400 uppercase mb-1">End</p>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="text-sm font-semibold text-gray-800 outline-none bg-transparent cursor-pointer" />
              </div>
              <div className="bg-[#EEF2FF] text-[#5B5CEB] text-xs font-semibold px-4 py-2 rounded-xl tracking-wide">{dayDiff} DAYS</div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tasks</label>
              <span className="text-xs text-gray-400">{tasks.length} tasks · {tasks.filter((t) => t.done).length} done</span>
            </div>
            <div className="space-y-2 mb-2">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-2 group border border-gray-200 rounded-xl px-3 py-2.5">
                  <button type="button" onClick={() => toggleTask(task.id)} className="cursor-pointer flex-shrink-0">
                    {task.done ? (
                      <span className="w-5 h-5 rounded-[5px] bg-[#5B5CEB] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                      </span>
                    ) : (
                      <Square className="w-5 h-5 text-gray-300" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={task.text}
                    onChange={(e) => updateTaskText(task.id, e.target.value)}
                    placeholder="Type task name..."
                    className={`text-sm flex-1 bg-transparent outline-none ${task.done ? "line-through text-gray-400" : "text-gray-700"}`}
                  />
                  <button type="button" onClick={() => removeTask(task.id)} className="cursor-pointer text-gray-300 hover:text-red-500 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border border-dashed border-gray-200 rounded-xl px-3 py-2.5">
              <Plus className="w-4 h-4 text-[#A5A6F6]" />
              <input type="text" value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTask()} placeholder="Add task" className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-[#A5A6F6] flex-1" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Assigned Members</label>
            <div ref={memberRef} className="relative">
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input
                  type="text"
                  value={memberSearch}
                  onFocus={() => setShowMemberDropdown(true)}
                  onChange={(e) => {
                    setMemberSearch(e.target.value);
                    setShowMemberDropdown(true);
                  }}
                  placeholder="Search cast or crew by name or role..."
                  className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 flex-1"
                />
              </div>

              {showMemberDropdown && (
                <div className="absolute z-40 mt-2 w-full rounded-3xl border border-gray-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.16)] overflow-hidden">
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <p className="text-base font-semibold text-gray-900">Add Crew Member</p>
                      <button type="button" onClick={() => setShowMemberDropdown(false)} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Search by name or role</p>
                    <div className="mt-3 flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
                      <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                        placeholder="Search..."
                        className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 flex-1"
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                      {roleOptions.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setMemberRoleFilter(role)}
                          className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap border transition ${
                            memberRoleFilter === role
                              ? "bg-[#0F172A] text-white border-[#0F172A]"
                              : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto p-3 space-y-2">
                    {membersLoading ? (
                      <div className="px-3 py-2 text-xs text-gray-400">Loading...</div>
                    ) : filteredMemberResults.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-gray-400">No members found</div>
                    ) : (
                      filteredMemberResults.map((m) => {
                        const label = m?.screen_name ?? m?.name ?? "Unnamed";
                        const role = m?.user?.department ?? m?.user_type ?? "";
                        const avatar = getMemberAvatar(m);
                        const isSelected = members.includes(label);
                        return (
                          <div key={String(m?.id ?? label)} className="w-full px-3 py-2 text-left rounded-2xl border border-gray-200 bg-white flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                                {avatar ? <img src={avatar} alt={label} className="w-full h-full object-cover" /> : <span className="text-sm font-semibold text-gray-500">{label[0]}</span>}
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-gray-900 truncate">{label}</div>
                                {role ? <div className="text-sm text-gray-500 truncate mt-0.5">{role}</div> : null}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => addMember(m)}
                              disabled={isSelected}
                              className="w-9 h-9 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {members.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {members.map((m) => (
                    <span key={m} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700">
                      {m}
                      <button type="button" onClick={() => removeMember(m)} className="text-gray-400 hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">File Attachments</label>
            <label className="w-full border border-dashed border-gray-200 rounded-lg py-3 text-sm text-gray-400 flex items-center justify-center gap-2 hover:border-blue-300 hover:text-blue-500 transition cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              Upload files
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (!files.length) return;
                  setAttachments((prev) => [...prev, ...files]);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            {attachments.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {attachments.map((file, idx) => (
                  <div key={`${file.name}-${idx}`} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                    <span className="text-xs text-gray-700 truncate pr-2">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-gray-400 hover:text-red-500 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add notes, context or instructions for this event..." rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:border-blue-400 transition resize-none" />
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-2.5">
            <Button
              onClick={isEdit ? onDelete : undefined}
              disabled={!isEdit || !onDelete}
              variant="outline"
              className="h-10 rounded-2xl border border-[#F3C2C2] bg-white px-6 text-[#EF4444] hover:bg-[#FFF5F5] hover:text-[#EF4444] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
          <div className="flex items-center gap-2.5">
            <Button onClick={onClose} variant="outline" className="h-10 rounded-2xl border border-[#D8DEE8] bg-white px-7 text-[#475569] hover:bg-[#F8FAFC]">Cancel</Button>
            <Button onClick={handleSave} disabled={!name.trim()} className="h-10 rounded-2xl bg-[#0B1437] px-7 text-white hover:bg-[#0A1331]">
              <CheckCircle className="w-4 h-4" />
              Save Event
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
