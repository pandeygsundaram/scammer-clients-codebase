"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, Plus, ChevronDown, Check, Square, Trash2, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { PHASES, PHASE_CATEGORIES } from "./scheduleConstants"; // PHASE_CATEGORIES kept as fallback for empty phases
import type { ScheduleEvent, EventStatus, PhaseKey, ScheduleTask, ApiPhase } from "./scheduleTypes";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";
import { useGetUserListQuery, useGetDepartmentListQuery } from "@/features/audition/lib/api/queries";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (event: Omit<ScheduleEvent, "id">, files?: File[]) => void | Promise<void>;
  onDelete?: () => void;
  initial?: ScheduleEvent | null;
  timelineName?: string;
  timelineId?: string | null;
  phases?: ApiPhase[];
  onOpenStripboard?: () => void;
  onSaveAndOpenStripboard?: (event: Omit<ScheduleEvent, "id">, files?: File[]) => Promise<void>;
  stripboardDropMode?: boolean;
}

interface CustomSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function CustomSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: CustomSelectProps) {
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
        disabled={disabled}
        onClick={() => {
          if (!disabled) setIsOpen((current) => !current);
        }}
        className={`w-full h-11 rounded-[6px] border px-3.5 text-sm flex items-center justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition ${
          disabled
            ? "cursor-not-allowed border-[#E1E7EF] bg-[#F4F6F8] text-[#64748B]"
            : "cursor-pointer border-[#D9E0EA] bg-white text-[#1F2937] hover:border-[#C5D0E0] hover:bg-[#FCFDFE]"
        }`}
      >
        <span className="truncate text-left">{selectedLabel}</span>
        {!disabled && (
          <ChevronDown
            className={`h-4 w-4 text-[#64748B] transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {isOpen && !disabled && (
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

const BADGE_PALETTE: Array<{ bg: string; text: string }> = [
  { bg: "#C3EBFD", text: "#4880FF" },
  { bg: "#DEBBFF", text: "#8200DB" },
  { bg: "#BBF7D0", text: "#16A34A" },
  { bg: "#FED7AA", text: "#EA580C" },
  { bg: "#FECACA", text: "#DC2626" },
  { bg: "#FEF08A", text: "#CA8A04" },
];

function getBadgeColors(role: string): { bg: string; text: string } {
  let hash = 0;
  for (let i = 0; i < role.length; i++) {
    hash = ((hash << 5) - hash) + role.charCodeAt(i);
    hash |= 0;
  }
  return BADGE_PALETTE[Math.abs(hash) % BADGE_PALETTE.length];
}

function dedupeStringList(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function dedupeTasks(tasks: ScheduleTask[]): ScheduleTask[] {
  const byText = new Map<string, ScheduleTask>();
  tasks.forEach((task) => {
    const text = task.text.replace(/\s+/g, " ").trim();
    if (!text) return;
    byText.set(text.toLowerCase(), { ...task, text });
  });
  return Array.from(byText.values());
}

const STATUSES: EventStatus[] = ["In Progress", "On Hold", "Needs Review", "Completed"];

function phaseSortRank(phase: ApiPhase): number {
  return phase.order_index ?? 0;
}

const STATUS_ACTIVE = "bg-blue-500 text-white border-blue-500";
const STATUS_IDLE = "bg-white text-gray-600 border-gray-200 hover:border-blue-300";

const today = format(new Date(), "yyyy-MM-dd");
const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB per file

function normalizePhaseName(value: string | undefined | null): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

function resolveStripboardProductionPhase(
  phases: ApiPhase[],
  initial?: ScheduleEvent | null,
): ApiPhase | undefined {
  if (initial?.phaseId) {
    const byId = phases.find((phase) => phase.id === initial.phaseId);
    if (byId) return byId;
  }

  if (initial?.phase) {
    const normalizedInitialPhase = normalizePhaseName(initial.phase);
    const byName = phases.find(
      (phase) => normalizePhaseName(phase.name) === normalizedInitialPhase,
    );
    if (byName) return byName;
  }

  return (
    phases.find((phase) => phase.has_stripboard === true) ??
    phases.find((phase) => {
      const normalizedName = normalizePhaseName(phase.name);
      return (
        normalizedName === "production/shooting" ||
        normalizedName === "production-shooting" ||
        (normalizedName.includes("production") &&
          normalizedName.includes("shooting"))
      );
    }) ??
    phases.find((phase) =>
      normalizePhaseName(phase.name).includes("production"),
    )
  );
}

export default function CreateEventDialog({
  open,
  onClose,
  onSave,
  initial,
  timelineId,
  phases = [],
  onOpenStripboard,
  onSaveAndOpenStripboard,
  stripboardDropMode = false,
}: Props) {
  const stripboardProductionPhase = useMemo(
    () => resolveStripboardProductionPhase(phases, initial),
    [phases, initial],
  );

  const defaultPhase = (
    stripboardDropMode
      ? stripboardProductionPhase?.name ??
        initial?.phase ??
        "Production/Shooting"
      : initial?.phase ?? phases[0]?.name ?? "Development"
  ) as PhaseKey;

  const defaultPhaseRecord = stripboardDropMode
    ? stripboardProductionPhase
    : phases.find(
        (apiPhase) =>
          apiPhase.name.toLowerCase() === defaultPhase.toLowerCase(),
      ) ?? phases[0];

  const defaultCategory =
    initial?.category ??
    defaultPhaseRecord?.categories[0]?.name ??
    PHASE_CATEGORIES[defaultPhase]?.[0] ??
    "";

  const [name, setName] = useState(stripboardDropMode ? "" : initial?.name ?? "");
  const [status, setStatus] = useState<EventStatus>(stripboardDropMode ? "In Progress" : initial?.status ?? "In Progress");
  const [phase, setPhase] = useState<PhaseKey>(defaultPhase);
  const [category, setCategory] = useState(defaultCategory);
  const [startDate, setStartDate] = useState(initial?.startDate ?? today);
  const [endDate, setEndDate] = useState(initial?.endDate ?? today);
  const [tasks, setTasks] = useState<ScheduleTask[]>(initial?.tasks ?? []);
  const [members, setMembers] = useState(dedupeStringList(initial?.assignedMembers ?? []));
  const [memberDetails, setMemberDetails] = useState<Record<string, { avatar: string; role: string; name: string }>>({});
  const [memberSearch, setMemberSearch] = useState("");
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [memberRoleFilter, setMemberRoleFilter] = useState("All");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [existingAttachments, setExistingAttachments] = useState<Array<{ name: string; fileType: string }>>(initial?.attachments ?? []);
  const [saving, setSaving] = useState(false);
  const [savingToStripboard, setSavingToStripboard] = useState(false);
  const [checkingUnpublishedEvent, setCheckingUnpublishedEvent] = useState(false);
  const [unpublishedEvent, setUnpublishedEvent] = useState<{ id: string; name: string } | null>(null);
  const [unpublishedEventError, setUnpublishedEventError] = useState<string | null>(null);
  const memberRef = useRef<HTMLDivElement | null>(null);

  // Department filter list: GET /api/department-list?paginate=false
  const { data: departmentListData } = useGetDepartmentListQuery();
  const departmentOptions: { id: string; name: string }[] = useMemo(
    () => (departmentListData?.data?.results ?? []).map((d: any) => ({ id: String(d.id), name: d.name ?? "" })),
    [departmentListData]
  );
  const roleOptions = useMemo(() => ["All", ...departmentOptions.map((d) => d.name)], [departmentOptions]);
  const selectedDepartmentId = useMemo(
    () => (memberRoleFilter === "All" ? undefined : departmentOptions.find((d) => d.name === memberRoleFilter)?.id),
    [memberRoleFilter, departmentOptions]
  );

  // Member list: GET /api/accounts/user-list/ (filtered server-side by department id when selected)
  const { data: memberData, isLoading: membersLoading } = useGetUserListQuery({ department: selectedDepartmentId });
  const memberResults: any[] = useMemo(() => {
    const raw = memberData?.data;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.results)) return raw.results;
    return [];
  }, [memberData]);

  const filteredMemberResults = useMemo(() => {
    const searchLower = memberSearch.trim().toLowerCase();
    if (!searchLower) return memberResults;
    return memberResults.filter((m) => {
      const label = (m?.full_name ?? m?.name ?? "").toString().toLowerCase();
      const subDepartment = (m?.sub_department ?? "").toString().toLowerCase();
      return label.includes(searchLower) || subDepartment.includes(searchLower);
    });
  }, [memberResults, memberSearch]);

  function getScheduleMemberId(member: any): string {
    return String(member?.id ?? "");
  }

  function isApiId(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) || /^\d+$/.test(value);
  }

  function getMemberAvatar(member: any): string {
    return typeof member?.image === "string" && member.image.trim().length > 0 ? member.image : "";
  }

  function getInitialMemberLabel(memberId: string): string | undefined {
    const index = initial?.assignedMembers?.findIndex((id) => id === memberId) ?? -1;
    const label = index >= 0 ? initial?.assignedMemberLabels?.[index]?.trim() : undefined;
    return label && !isApiId(label) ? label : undefined;
  }

  const isEdit = Boolean(initial?.id) && !stripboardDropMode;

  useEffect(() => {
    if (!initial && !stripboardDropMode) return;

    setName(stripboardDropMode ? "" : initial?.name ?? "");
    setStatus(
      stripboardDropMode
        ? "In Progress"
        : initial?.status ?? "In Progress"
    );
    const nextPhase = (
      stripboardDropMode
        ? stripboardProductionPhase?.name ?? defaultPhase
        : initial?.phase ?? defaultPhase
    ) as PhaseKey;

    setPhase(nextPhase);

    const nextPhaseCategories = categoriesForPhase(nextPhase);
    const requestedCategory = initial?.category ?? defaultCategory;

    setCategory(
      nextPhaseCategories.some(
        (categoryName) =>
          categoryName.toLowerCase() === requestedCategory.toLowerCase(),
      )
        ? requestedCategory
        : nextPhaseCategories[0] ?? "",
    );
    setStartDate(initial?.startDate ?? today);
    setEndDate(initial?.endDate ?? today);
    setTasks(stripboardDropMode ? [] : initial?.tasks ?? []);
    setMembers(
      stripboardDropMode
        ? []
        : dedupeStringList(initial?.assignedMembers ?? [])
    );
    setNotes(stripboardDropMode ? "" : initial?.notes ?? "");
    setAttachments([]);
    setExistingAttachments(
      stripboardDropMode ? [] : initial?.attachments ?? []
    );
    setMemberDetails(() => {
      if (stripboardDropMode || !initial) return {};

      const next: Record<
        string,
        { avatar: string; role: string; name: string }
      > = {};

      dedupeStringList(initial.assignedMembers ?? []).forEach((memberId) => {
        const index = initial.assignedMembers.findIndex(
          (id) => id === memberId
        );
        const label = initial.assignedMemberLabels?.[index]?.trim();

        if (label && !isApiId(label)) {
          next[memberId] = {
            avatar: "",
            role: "",
            name: label,
          };
        }
      });

      return next;
    });
  }, [
    initial,
    defaultPhase,
    defaultCategory,
    stripboardDropMode,
    stripboardProductionPhase,
  ]);

  useEffect(() => {
    if (memberResults.length === 0 || members.length === 0) return;
    setMemberDetails((prev) => {
      const next = { ...prev };
      memberResults.forEach((member) => {
        const memberId = getScheduleMemberId(member);
        if (!memberId || !members.includes(memberId)) return;
        const label = member?.full_name ?? member?.name ?? next[memberId]?.name ?? "Unnamed";
        const avatar = getMemberAvatar(member);
        const role = (member?.sub_department ?? "").toString().trim();
        next[memberId] = { avatar, role, name: label };
      });
      return next;
    });
  }, [memberResults, members]);

  const hasApiPhases = phases.length > 0;
  const orderedApiPhases = useMemo(
    () => [...phases].sort((a, b) => {
      const rankDiff = phaseSortRank(a) - phaseSortRank(b);
      if (rankDiff !== 0) return rankDiff;
      const orderDiff = (a.order_index ?? 0) - (b.order_index ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return a.name.localeCompare(b.name);
    }),
    [phases]
  );

  const phaseNames: PhaseKey[] = hasApiPhases
    ? (orderedApiPhases.map((p) => p.name) as PhaseKey[])
    : PHASES;

  const phaseOptions = useMemo(
    () => phaseNames.map((p) => ({ value: p, label: p })),
    [phaseNames]
  );
  const categoryOptions = useMemo(
    () => categoriesForPhase(phase).map((c) => ({ value: c, label: c })),
    [phase]
  );

  const activeApiPhase = useMemo(
    () => phases.find((p) => p.name.toLowerCase() === phase.toLowerCase()),
    [phases, phase]
  );
  const hasStripboard = activeApiPhase?.has_stripboard ?? false;

  useEffect(() => {
    let cancelled = false;

    if (stripboardDropMode || isEdit || !hasStripboard) {
      setCheckingUnpublishedEvent(false);
      setUnpublishedEvent(null);
      setUnpublishedEventError(null);
      return () => {
        cancelled = true;
      };
    }

    if (!timelineId) {
      setCheckingUnpublishedEvent(false);
      setUnpublishedEvent(null);
      setUnpublishedEventError(
        "Could not verify existing event. Please try again.",
      );
      return () => {
        cancelled = true;
      };
    }

    setCheckingUnpublishedEvent(true);
    setUnpublishedEvent(null);
    setUnpublishedEventError(null);

    apiClient
      .get(DJANGO_SCHEDULE.unpublishedEvents(timelineId))
      .then((response: any) => {
        if (cancelled) return;

        const data = response?.data?.data ?? response?.data ?? response;
        if (data?.id) {
          setUnpublishedEvent({
            id: String(data.id),
            name: String(data.name ?? "").trim(),
          });
        } else {
          setUnpublishedEvent(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setUnpublishedEvent(null);
        setUnpublishedEventError(
          "Could not verify existing event. Please try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setCheckingUnpublishedEvent(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasStripboard,
    activeApiPhase?.id,
    isEdit,
    stripboardDropMode,
    timelineId,
    open,
  ]);

  const stripboardEventCreationBlocked =
    !stripboardDropMode &&
    !isEdit &&
    hasStripboard &&
    (checkingUnpublishedEvent ||
      Boolean(unpublishedEvent) ||
      Boolean(unpublishedEventError));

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
    setTasks((t) => [...t, { id: `local-${uuid()}`, text: "", done: false }]);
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
    const memberId = getScheduleMemberId(m);
    if (!memberId) return;
    const label = m?.full_name ?? m?.name ?? "Unnamed";
    const avatar = getMemberAvatar(m);
    const role = (m?.sub_department ?? "").toString().trim();
    if (members.includes(memberId)) {
      setMemberDetails((prev) => ({ ...prev, [memberId]: { avatar, role, name: label } }));
    } else {
      setMembers((prev) => dedupeStringList([...prev, memberId]));
      setMemberDetails((prev) => ({ ...prev, [memberId]: { avatar, role, name: label } }));
    }
    setMemberSearch("");
    setMemberRoleFilter("All");
  }

  function removeMember(memberId: string) {
    setMembers((prev) => dedupeStringList(prev.filter((m) => m !== memberId)));
    setMemberDetails((prev) => { const next = { ...prev }; delete next[memberId]; return next; });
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
    const selectedMembers = dedupeStringList(members);
    const selectedMemberLabels = selectedMembers.map((memberId) => (
      memberDetails[memberId]?.name ?? getInitialMemberLabel(memberId) ?? memberId
    ));
    return {
      name: name.trim(),
      status,
      phase,
      phaseId: apiPhase?.id,
      category,
      categoryId: apiCategory?.id,
      startDate,
      endDate,
      tasks: dedupeTasks(tasks),
      assignedMembers: selectedMembers,
      assignedMemberLabels: selectedMemberLabels,
      notes,
      attachments: [
        ...existingAttachments,
        ...attachments.map((f) => ({ name: f.name, fileType: f.name.split(".").pop()?.toUpperCase() ?? "FILE" })),
      ],
    };
  }

  async function handleSave() {
    if (!name.trim()) return;
    try {
      setSaving(true);
      await onSave(buildEventPayload(), attachments);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndOpenStripboard() {
    if (!name.trim() || !onSaveAndOpenStripboard) return;
    setSavingToStripboard(true);
    await onSaveAndOpenStripboard(buildEventPayload(), attachments);
    setSavingToStripboard(false);
    onClose();
  }

  const disableAdditionalFields =
    stripboardDropMode || hasStripboard;

  const dayDiff = Math.max(
    0,
    Math.ceil(
      (new Date(endDate).getTime() -
        new Date(startDate).getTime()) /
        86400000
    )
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[100vw] max-w-[580px] p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0 [&>button:last-of-type]:hidden">
        <VisuallyHidden>
          <DialogTitle>{isEdit ? "Edit Event" : "Create New Event"}</DialogTitle>
        </VisuallyHidden>
        <div className="px-8 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-[24px] font-semibold leading-8 tracking-[-0.6px] text-[#2A3439]">
                {isEdit ? "Edit Event" : "Create New Event"}
              </h2>
              <p className="text-[14px] font-medium leading-5 text-[rgba(86,97,102,0.6)]">
                Schedule a new production sequence for Studio Alpha.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition flex-shrink-0 cursor-pointer"
            >
              <X className="w-6 h-6 text-[#A9B4B9]" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 px-8 py-6 space-y-5">
          <div className="flex flex-col gap-2">
            <label
              className="text-[11px] font-bold uppercase text-[rgba(86,97,102,0.5)] tracking-[1.1px] leading-4"
              style={{ fontFamily: "Manrope, sans-serif" }}
            >
              Event Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Act 1 Chase Sequence Prep"
              className="w-full text-[30px] font-bold leading-9 text-[#2A3439] placeholder:text-[rgba(86,97,102,0.25)] outline-none bg-transparent"
              style={{ fontFamily: "Inter, sans-serif" }}
            />
            <div className="w-full h-[2px] rounded-full bg-[#E1E9EE]" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Status</label>
            <div className="flex items-center gap-2 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3 py-1 rounded-[6px] border text-[12px] font-semibold transition cursor-pointer ${status === s ? STATUS_ACTIVE : STATUS_IDLE}`}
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
              disabled={stripboardDropMode}
            />
            <CustomSelect
              label="Category"
              value={category}
              options={categoryOptions}
              onChange={setCategory}
            />
          </div>

          {!stripboardDropMode && !isEdit && hasStripboard && checkingUnpublishedEvent && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-medium text-blue-700">
              Checking for an existing unpublished event...
            </div>
          )}

          {!stripboardDropMode && !isEdit && hasStripboard && unpublishedEvent && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium leading-relaxed text-amber-800">
              Event
              {unpublishedEvent.name ? ` “${unpublishedEvent.name}”` : ""} is already created.
              Publish it before creating a new event.
            </div>
          )}

          {!stripboardDropMode && !isEdit && hasStripboard && unpublishedEventError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
              {unpublishedEventError}
            </div>
          )}

          {hasStripboard && !stripboardDropMode && (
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
                {!stripboardDropMode && (
                  <button
                    type="button"
                    onClick={
                      onSaveAndOpenStripboard
                        ? handleSaveAndOpenStripboard
                        : () => {
                            onClose();
                            onOpenStripboard?.();
                          }
                    }
                    disabled={savingToStripboard || !name.trim() || stripboardEventCreationBlocked}
                    className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-green-800 bg-green-200 hover:bg-green-300 disabled:opacity-50 px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <rect x="3.5" y="4" width="17" height="5" rx="2.5" strokeWidth={2.2} />
                      <rect x="3.5" y="10" width="15" height="5" rx="2.5" strokeWidth={2.2} />
                      <rect x="3.5" y="16" width="11" height="4.5" rx="2.25" strokeWidth={2.2} />
                    </svg>
                    {savingToStripboard ? "Saving…" : "Save & Open Stripboard →"}
                  </button>
                )}
              </div>
            </div>
          )}

          <fieldset
            disabled={disableAdditionalFields}
            className={`space-y-5 border-0 p-0 m-0 min-w-0 ${
              disableAdditionalFields
                ? "opacity-50 pointer-events-none"
                : ""
            }`}
          >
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
            <button
              type="button"
              onClick={addTask}
              className="w-full flex items-center gap-2 border border-dashed border-gray-200 rounded-xl px-3 py-2.5 text-left hover:border-[#A5A6F6] hover:bg-[#F8F9FF] transition"
            >
              <Plus className="w-4 h-4 text-[#A5A6F6]" />
              <span className="text-sm text-[#7C7DEB]">Add task</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Assigned Members</label>
            <div ref={memberRef} className="relative flex flex-col gap-2">

              {/* Selected member chips — above the search bar */}
              {members.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                  {members.map((m) => {
                    const details = memberDetails[m];
                    const avatar = details?.avatar ?? "";
                    const role = details?.role ?? "";
                    const initialLabel = getInitialMemberLabel(m);
                    const displayName = details?.name ?? initialLabel ?? (isApiId(m) ? "User" : m);
                    return (
                      <div
                        key={m}
                        className="flex items-center min-w-0 rounded-[6px] bg-white border border-[rgba(169,180,185,0.1)] shadow-[0px_1px_2px_rgba(0,0,0,0.05)]"
                        style={{ padding: "4px 12px 4px 4px", gap: 8 }}
                      >
                        {/* Avatar — 24×24, border-radius 12 */}
                        <div className="flex-shrink-0 overflow-hidden bg-gray-100 flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: 12 }}>
                          {avatar
                            ? <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
                            : <span className="text-[10px] font-semibold text-gray-500" style={{ lineHeight: 1 }}>{displayName[0]}</span>
                          }
                        </div>
                        {/* Name — truncates within the grid cell, Inter 600 12px */}
                        <span
                          className="min-w-0 flex-1 truncate flex items-center text-[#2A3439]"
                          style={{ fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 12, lineHeight: "16px", height: 16 }}
                        >
                          {displayName}
                        </span>
                        {/* Role badge — auto width, 10px tall, dynamic colors */}
                        {role && (() => {
                          const colors = getBadgeColors(role);
                          return (
                            <div
                              className="flex-shrink-0 overflow-hidden flex items-center"
                              style={{ height: 10, minWidth: 24, borderRadius: 2, background: colors.bg, paddingLeft: 3, paddingRight: 3 }}
                            >
                              <span
                                className="whitespace-nowrap block"
                                style={{ fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 8, lineHeight: "8px", letterSpacing: "0.117188px", color: colors.text }}
                              >
                                {role}
                              </span>
                            </div>
                          );
                        })()}
                        {/* Remove — 11×11, #A9B4B9 */}
                        <button
                          type="button"
                          onClick={() => removeMember(m)}
                          className="flex-shrink-0 flex items-center justify-center cursor-pointer hover:opacity-60 transition"
                          style={{ width: 11, height: 11 }}
                        >
                          <X style={{ width: 11, height: 11, color: "#A9B4B9" }} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Search bar */}
              <div className="relative">
                <div className="flex items-center gap-2 border border-[#E4E4E7] rounded-lg px-3 py-2 bg-[#FAFAFA]">
                  <svg className="w-[14px] h-[14px] flex-shrink-0" style={{ color: "#9F9FA9" }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <input
                    type="text"
                    value={memberSearch}
                    onFocus={() => setShowMemberDropdown(true)}
                    onChange={(e) => {
                      setMemberSearch(e.target.value);
                      setShowMemberDropdown(true);
                    }}
                    placeholder="Search cast or crew by name or role..."
                    className="text-sm bg-transparent outline-none flex-1"
                    style={{ color: "#717182", fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {showMemberDropdown && (
                  <div
                    className="absolute z-40 top-full mt-1 w-full bg-white overflow-hidden"
                    style={{ borderRadius: 14, border: "1px solid #E4E4E7", boxShadow: "0px 20px 25px -5px rgba(0,0,0,0.1), 0px 8px 10px -6px rgba(0,0,0,0.1)" }}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between" style={{ padding: "13px 13px 0 13px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <p style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 16, lineHeight: "14px", color: "#18181B" }}>Add Cast &amp; Crew Member</p>
                        <p style={{ fontFamily: "Inter, sans-serif", fontWeight: 400, fontSize: 12, lineHeight: "15px", color: "#1A1A1C", marginTop: 4 }}>Search by name or role</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowMemberDropdown(false)}
                        className="flex items-center justify-center rounded-full hover:bg-gray-100 transition flex-shrink-0"
                        style={{ width: 28, height: 28 }}
                      >
                        <X className="w-4 h-4" style={{ color: "#0A0A0A" }} />
                      </button>
                    </div>

                    {/* Inner search */}
                    <div style={{ padding: "12px 13px 0 13px" }}>
                      <div className="relative flex items-center" style={{ height: 32, borderRadius: 8, border: "1px solid #E4E4E7", background: "#FAFAFA", paddingLeft: 32, paddingRight: 12 }}>
                        <svg className="absolute" style={{ left: 10, top: "50%", transform: "translateY(-50%)", width: 14, height: 14, color: "#9F9FA9" }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        <input
                          type="text"
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          placeholder="Search..."
                          className="w-full bg-transparent outline-none"
                          style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "#717182" }}
                        />
                      </div>
                    </div>

                    {/* Filter badges */}
                    <div className="flex items-center overflow-x-auto" style={{ padding: "12px 13px 0 13px", gap: "6px" }}>
                      {roleOptions.map((role) => {
                        const isActive = memberRoleFilter === role;
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setMemberRoleFilter(role)}
                            className="flex-shrink-0 flex items-center justify-center transition cursor-pointer"
                            style={{
                              padding: "4px 10px",
                              height: 27,
                              borderRadius: 10,
                              border: isActive ? "1px solid #030213" : "1px solid #E4E4E7",
                              background: isActive ? "#030213" : "#FFFFFF",
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 500,
                              fontSize: 11,
                              lineHeight: "16px",
                              color: isActive ? "#FFFFFF" : "#52525C",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {role}
                          </button>
                        );
                      })}
                    </div>

                    {/* Member list */}
                    <div className="flex flex-col overflow-y-auto" style={{ padding: "12px 13px 13px 13px", gap: "5.75px", maxHeight: 324 }}>
                      {membersLoading ? (
                        <div className="py-3 text-xs" style={{ color: "#9F9FA9" }}>Loading...</div>
                      ) : filteredMemberResults.length === 0 ? (
                        <div className="py-3 text-xs" style={{ color: "#9F9FA9" }}>No members found</div>
                      ) : (
                        filteredMemberResults.map((m) => {
                          const label = m?.full_name ?? m?.name ?? "Unnamed";
                          const memberId = getScheduleMemberId(m);
                          if (!memberId) return null;
                          const role = m?.sub_department ?? "";
                          const avatar = getMemberAvatar(m);
                          const isSelected = members.includes(memberId);
                          return (
                            <div
                              key={String(m?.id ?? label)}
                              className="flex items-center justify-between flex-shrink-0"
                              style={{ padding: "6px 12px", minHeight: 47, background: "#FFFFFF", border: "1px solid #F4F4F5", borderRadius: 10, boxShadow: "0px 1px 2px rgba(0,0,0,0.02)" }}
                            >
                              {/* Left: avatar + name + role */}
                              <div className="flex items-center min-w-0" style={{ gap: 10 }}>
                                <div
                                  className="flex-shrink-0 overflow-hidden flex items-center justify-center"
                                  style={{ width: 28, height: 28, borderRadius: "50%", background: "#FAFAFA", boxShadow: "0px 0px 0px 1px #F4F4F5" }}
                                >
                                  {avatar
                                    ? <img src={avatar} alt={label} className="w-full h-full object-cover" />
                                    : <span style={{ fontSize: 10, fontWeight: 600, color: "#6B7280" }}>{label[0]}</span>
                                  }
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate" style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 13, lineHeight: "16px", color: "#18181B" }}>{label}</div>
                                  {role ? <div className="truncate" style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 11, lineHeight: "16px", color: "#52525C", marginTop: 1 }}>{role}</div> : null}
                                </div>
                              </div>

                              {/* Right: action icons */}
                              <div className="flex items-center flex-shrink-0" style={{ gap: 4 }}>
                                {/* AVAILABLE badge — only when selected */}
                                {isSelected && (
                                  <div style={{ paddingRight: 8 }}>
                                    <div style={{ background: "#F0FDF4", borderRadius: 4, padding: "2px 8px", display: "flex", alignItems: "center" }}>
                                      <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 10, lineHeight: "15px", letterSpacing: "0.5px", textTransform: "uppercase", color: "#16A34A" }}>
                                        SELECTED
                                      </span>
                                    </div>
                                  </div>
                                )}
                                {/* Circle add/check button */}
                                <div style={{ paddingLeft: 12 }}>
                                  <button
                                    type="button"
                                    onClick={() => !isSelected && addMember(m)}
                                    style={{ width: 16.67, height: 16.67, borderRadius: "50%", background: isSelected ? "#2E72D2" : "#D1D5DB", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: isSelected ? "default" : "pointer", flexShrink: 0 }}
                                  >
                                    {isSelected
                                      ? <Check style={{ width: 9, height: 9, color: "#FFFFFF" }} strokeWidth={3} />
                                      : <Plus style={{ width: 9, height: 9, color: "#FFFFFF" }} strokeWidth={3} />
                                    }
                                  </button>
                                </div>
                                {/* Trash remove button */}
                                <div style={{ paddingLeft: 12 }}>
                                  <button
                                    type="button"
                                    onClick={() => isSelected ? removeMember(memberId) : undefined}
                                    style={{ cursor: isSelected ? "pointer" : "default", padding: 0, border: "none", background: "none", display: "flex", alignItems: "center", width: 13.33, height: 15 }}
                                  >
                                    <Trash2 style={{ width: 13.33, height: 15, color: isSelected ? "#EF4444" : "#D1D5DB" }} strokeWidth={1.5} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">File Attachments</label>
            <label className="w-full border border-dashed border-gray-200 rounded-lg py-4 px-4 flex flex-col items-center justify-center gap-2 hover:border-blue-300 transition cursor-pointer">
              <span className="flex items-center gap-2 text-sm font-medium text-gray-400">
                <Upload className="w-4 h-4" />
                Upload files
              </span>
              <span
                style={{
                  width: 363,
                  height: 24,
                  fontFamily: "Inter, sans-serif",
                  fontStyle: "normal",
                  fontWeight: 400,
                  fontSize: 10,
                  lineHeight: "12px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  color: "#45464D",
                  flex: "none",
                  flexGrow: 0,
                }}
              >
                <span>Drag and drop high-res images here or <span className="font-semibold">browse files.</span></span>
                <span>Max. size 10MB per file.</span>
              </span>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (!files.length) return;
                  const oversized = files.filter((f) => f.size > MAX_ATTACHMENT_SIZE_BYTES);
                  const accepted = files.filter((f) => f.size <= MAX_ATTACHMENT_SIZE_BYTES);
                  setAttachmentError(
                    oversized.length
                      ? `${oversized.map((f) => f.name).join(", ")} exceed${oversized.length === 1 ? "s" : ""} the 10MB limit and ${oversized.length === 1 ? "was" : "were"} not added.`
                      : null
                  );
                  if (accepted.length) setAttachments((prev) => [...prev, ...accepted]);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            {attachmentError && (
              <p className="mt-1.5 text-xs text-red-500">{attachmentError}</p>
            )}
            {(existingAttachments.length > 0 || attachments.length > 0) && (
              <div className="mt-2 space-y-1.5">
                {existingAttachments.map((file, idx) => (
                  <div key={`existing-${idx}`} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                    <span className="text-xs text-gray-700 truncate pr-2">{file.name}</span>
                    <span className="text-xs text-gray-400 uppercase mr-2">{file.fileType}</span>
                    <button
                      type="button"
                      onClick={() => setExistingAttachments((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-gray-400 hover:text-red-500 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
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
          </fieldset>
        </div>

        <div className="flex items-center justify-end px-8 py-4 border-t border-[rgba(169,180,185,0.1)] bg-white gap-6 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[14px] font-extrabold leading-[18px] tracking-[1.2px] uppercase text-[rgba(86,97,102,0.6)] hover:text-[rgba(86,97,102,0.9)] transition"
            style={{ fontFamily: "Manrope, sans-serif" }}
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!name.trim() || saving || stripboardEventCreationBlocked}
            className="flex items-center justify-center h-[46px] px-10 bg-[#005BC4] shadow-[0px_8px_16px_rgba(0,91,196,0.3)] rounded-xl text-white text-[14px] font-extrabold leading-[18px] tracking-[1.8px] uppercase disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition hover:bg-[#004FA8]"
            style={{ fontFamily: "Manrope, sans-serif" }}
          >
            {saving ? "SAVING..." : isEdit ? "UPDATE EVENT" : "CREATE EVENT"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}