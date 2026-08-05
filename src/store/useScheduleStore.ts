import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ScheduleEvent, ScheduleTimeline, ApiPhase, ApiCategory, PhaseKey, EventStatus } from "@/components/schedule/scheduleTypes";
import { TIMELINE_COLORS, PHASES } from "@/components/schedule/scheduleConstants";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";
import apiClient from "@/lib/api-client";
import { v4 as uuid } from "uuid";


const STATUS_FROM_API: Record<string, EventStatus> = {
  // snake_case variants
  "in_progress": "In Progress",
  "on_hold": "On Hold",
  "needs_review": "Needs Review",
  "completed": "Completed",
  // Hyphen variants (actual API returns "In-Progress")
  "In-Progress": "In Progress",
  "On-Hold": "On Hold",
  "Needs-Review": "Needs Review",
  "Completed": "Completed",
  // Already-correct variants
  "In Progress": "In Progress",
  "On Hold": "On Hold",
  "Needs Review": "Needs Review",
};

// Reverse map: display format → API format used in PATCH/POST bodies (snake_case)
const STATUS_TO_API: Record<string, string> = {
  "In Progress": "in_progress",
  "On Hold": "on_hold",
  "Needs Review": "needs_review",
  "Completed": "completed",
};

type EventWriteOptions = { includeDetails?: boolean; includeMembers?: boolean; includeTaskIds?: boolean; files?: File[] };

// Normalise any string into a known PhaseKey; fall back to the raw name so custom phases never bleed into "Development"
function toPhaseKey(name: string): PhaseKey {
  const match = PHASES.find(
    (p) => p.toLowerCase() === (name ?? "").toLowerCase()
  );
  return (match ?? name) as PhaseKey;
}

function phaseSortRank(phase: ApiPhase): number {
  return phase.order_index ?? 0;
}

function sortPhases(phases: ApiPhase[]): ApiPhase[] {
  return [...phases].sort((a, b) => {
    const rankDiff = phaseSortRank(a) - phaseSortRank(b);
    if (rankDiff !== 0) return rankDiff;
    const orderDiff = (a.order_index ?? 0) - (b.order_index ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return a.name.localeCompare(b.name);
  });
}

function categoryOrderKey(category: ApiCategory): string {
  return category.id || category.name.toLowerCase();
}

function reorderAppendedCategories(
  categories: ApiCategory[],
  appendedKeys: string[] = []
): ApiCategory[] {
  if (appendedKeys.length === 0) return categories;

  const appendedSet = new Set(appendedKeys.map((key) => key.toLowerCase()));
  const regular = categories.filter((category) => {
    const idKey = category.id.toLowerCase();
    const nameKey = category.name.toLowerCase();
    return !appendedSet.has(idKey) && !appendedSet.has(nameKey);
  });
  const appended = appendedKeys
    .map((key) => {
      const normalized = key.toLowerCase();
      return categories.find(
        (category) =>
          category.id.toLowerCase() === normalized ||
          category.name.toLowerCase() === normalized
      );
    })
    .filter(Boolean) as ApiCategory[];

  return [...regular, ...appended].map((category, index) => ({
    ...category,
    order_index: index,
  }));
}

// Puts user-appended phases at the end in creation order, then reassigns
// sequential order_index so phaseSortRank preserves that ordering on re-sort.
function reorderAppendedPhases(
  phases: ApiPhase[],
  appendedIds: string[] = [],
): ApiPhase[] {
  if (appendedIds.length === 0) return phases;
  const appendedSet = new Set(appendedIds.map((id) => id.toLowerCase()));
  const regular = phases.filter((p) => !appendedSet.has(p.id.toLowerCase()));
  const appended = appendedIds
    .map((id) => phases.find((p) => p.id.toLowerCase() === id.toLowerCase()))
    .filter(Boolean) as ApiPhase[];
  return [...regular, ...appended].map((p, index) => ({
    ...p,
    order_index: index,
  }));
}

// Build the nested event write payload in the format the Django endpoint accepts.
function buildEventFormData(
  event: Omit<ScheduleEvent, "id">,
  phaseId: string,
  categoryId: string,
  options?: EventWriteOptions,
): FormData {
  const fd = new FormData();
  fd.append("name", event.name);
  fd.append("phase", phaseId);
  fd.append("category", categoryId);
  fd.append("start_date", event.startDate);
  fd.append("end_date", event.endDate);
  fd.append("status", STATUS_TO_API[event.status] ?? event.status);
  if (options?.includeDetails ?? true) {
    fd.append("note", event.notes ?? "");

    event.tasks.filter((task) => task.text.trim()).forEach((task, index) => {
      // Note: API has a typo — "desciption" (missing 'r')
      fd.append(`tasks[${index}][desciption]`, task.text);
      fd.append(`tasks[${index}][is_completed]`, task.done ? "true" : "false");
      // Include server IDs only for update-in-place flows. Full edit saves use
      // replacement semantics, so task IDs are omitted after old rows are deleted.
      if ((options?.includeTaskIds ?? true) && !task.id.startsWith("local-")) {
        fd.append(`tasks[${index}][id]`, task.id);
      }
    });
  }

  const members = event.assignedMembers.filter((memberId) => isApiId(memberId));
  if ((options?.includeDetails ?? true) && (options?.includeMembers ?? true) && members.length > 0) {
    members.forEach((memberId, index) => {
      fd.append(`members[${index}][member]`, memberId);
    });
  }

  if ((options?.includeDetails ?? true) && options?.files?.length) {
    options.files.forEach((file, index) => {
      fd.append(`files[${index}]`, file, file.name);
    });
  }

  return fd;
}

function apiErrorDetail(e: any): any {
  return e?.response?.data ?? e?.data ?? e?.message;
}

function isApiId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) || /^\d+$/.test(value);
}

function resolveTimelineForEvent(
  timelines: ScheduleTimeline[],
  timelineId: string | null,
): ScheduleTimeline | undefined {
  return timelines.find((timeline) => timeline.id === timelineId);
}

function resolvePhaseAndCategory(
  timeline: ScheduleTimeline | undefined,
  event: Omit<ScheduleEvent, "id">,
): {
  phaseId: string;
  categoryId: string;
  categoryName: string;
} {
  const apiPhase = timeline?.phases?.find((phase) => phase.name.toLowerCase() === event.phase.toLowerCase());
  const apiCategory = apiPhase?.categories.find((category) => category.name.toLowerCase() === event.category.toLowerCase());

  return {
    phaseId: event.phaseId ?? apiPhase?.id ?? "",
    categoryId: event.categoryId ?? apiCategory?.id ?? "",
    categoryName: event.category.trim(),
  };
}

// Assigned-member shape (confirmed from live API responses):
// { id: "<assignmentId>", member: { id, name, department, sub_department, image } }
function resolveAssignedMemberId(member: any): string {
  return String(member?.member?.id ?? "");
}

function resolveAssignedMemberLabel(member: any): string {
  return String(member?.member?.name ?? "").trim();
}

function resolveAssignedMemberRole(member: any): string {
  return String(member?.member?.sub_department ?? member?.member?.department ?? "").trim();
}

function resolveAssignedMemberAvatar(member: any): string {
  return typeof member?.member?.image === "string" ? member.member.image : "";
}

function hasHumanMemberLabels(event: Pick<ScheduleEvent, "assignedMemberLabels">): boolean {
  return (event.assignedMemberLabels ?? []).some((label) => label.trim() && !isApiId(label.trim()));
}

function dedupeEventsById(events: ScheduleEvent[]): ScheduleEvent[] {
  const order: string[] = [];
  const byId = new Map<string, ScheduleEvent>();
  events.forEach((event) => {
    if (!event?.id) return;
    if (!byId.has(event.id)) order.push(event.id);
    byId.set(event.id, event);
  });
  return order.map((id) => byId.get(id)!).filter(Boolean);
}

function normalizeTasks(tasks: any[]): ScheduleEvent["tasks"] {
  const byKey = new Map<string, ScheduleEvent["tasks"][number]>();
  tasks.forEach((task: any) => {
    const source = task?.task ?? task;
    const rawId = source?.id != null ? String(source.id) : "";
    const text = String(
      source?.desciption
      ?? source?.description
      ?? source?.text
      ?? task?.desciption
      ?? task?.description
      ?? task?.text
      ?? ""
    ).replace(/\s+/g, " ").trim();
    const normalized = {
      id: rawId || `local-${uuid()}`,
      text,
      done: Boolean(
        task?.is_completed
        ?? task?.done
        ?? source?.is_completed
        ?? source?.done
        ?? false
      ),
    };
    if (!normalized.text) return;
    const key = normalized.text.toLowerCase();
    byKey.set(key, byKey.has(key) ? { ...byKey.get(key)!, ...normalized } : normalized);
  });
  return Array.from(byKey.values());
}

function resolveAssignedMemberAssignmentId(member: any): string {
  if (!member || typeof member !== "object") return "";
  return member.id != null && member.member != null ? String(member.id) : "";
}

function normalizeAssignedMembers(members: any[]): Pick<ScheduleEvent, "assignedMembers" | "assignedMemberLabels" | "assignedMemberRoles" | "assignedMemberAvatars" | "assignedMemberAssignmentIds"> {
  const byId = new Map<string, string>();
  const rolesById = new Map<string, string>();
  const avatarsById = new Map<string, string>();
  const assignmentIds: Record<string, string> = {};
  members.forEach((member: any) => {
    const id = resolveAssignedMemberId(member).trim();
    if (!id) return;
    const label = resolveAssignedMemberLabel(member);
    const role = resolveAssignedMemberRole(member);
    const avatar = resolveAssignedMemberAvatar(member);
    const assignmentId = resolveAssignedMemberAssignmentId(member);
    if (assignmentId) assignmentIds[id] = assignmentId;
    // Always keep the member ID even when no human-readable label is found —
    // dropping the ID here silently unassigns the person on the next PATCH,
    // since assignedMembers is exactly what gets sent back as members[i][member].
    if (!byId.has(id)) {
      byId.set(id, label && !isApiId(label) ? label : "");
      rolesById.set(id, role);
      avatarsById.set(id, avatar);
    }
  });
  return {
    assignedMembers: Array.from(byId.keys()),
    assignedMemberRoles: Array.from(byId.keys()).map((id) => rolesById.get(id) ?? ""),
    assignedMemberAvatars: Array.from(byId.keys()).map((id) => avatarsById.get(id) ?? ""),
    assignedMemberLabels: Array.from(byId.values()),
    assignedMemberAssignmentIds: assignmentIds,
  };
}

function normalizeAttachments(raw: any[]): Array<{ name: string; fileType: string; url?: string }> {
  return (raw ?? [])
    .filter((a: any) => a && (a.name || a.file_name || a.filename || a.file))
    .map((a: any) => {
      // The events endpoint returns uploaded files as { id, file: "<url>" } —
      // no name field, so derive the display name from the URL's last path segment.
      const url = a.file ?? a.url ?? undefined;
      const urlName = typeof url === "string" ? decodeURIComponent(url.split("/").pop() ?? "") : "";
      const name = a.name ?? a.file_name ?? a.filename ?? urlName;
      return {
        name,
        fileType:
          a.file_type ?? a.fileType ?? a.extension ??
          name.split(".").pop()?.toUpperCase() ??
          "FILE",
        url,
      };
    });
}

// Parse a single event object from the API into our ScheduleEvent shape
function parseApiEvent(e: any): ScheduleEvent {
  const phaseName = e.phase?.name ?? e.phase_name ?? "";
  const phaseId = e.phase?.id ?? (typeof e.phase === "string" ? e.phase : "");
  const catName = e.category?.name ?? e.category_name ?? (typeof e.category === "string" ? e.category : "");
  const catId = e.category?.id ?? (typeof e.category === "string" ? e.category : "");
  const normalizedMembers = normalizeAssignedMembers(e.members ?? []);
  return {
    id: String(e.id),
    name: e.name ?? "",
    phase: toPhaseKey(phaseName),
    phaseId,
    category: catName,
    categoryId: catId,
    status: STATUS_FROM_API[e.status] ?? "In Progress",
    startDate: e.start_date ?? e.startDate ?? "",
    endDate: e.end_date ?? e.endDate ?? "",
    tasks: normalizeTasks(e.tasks ?? []),
    assignedMembers: normalizedMembers.assignedMembers,
    assignedMemberLabels: normalizedMembers.assignedMemberLabels,
    assignedMemberRoles: normalizedMembers.assignedMemberRoles,
    assignedMemberAvatars: normalizedMembers.assignedMemberAvatars,
    assignedMemberAssignmentIds: normalizedMembers.assignedMemberAssignmentIds,
    notes: e.note ?? e.notes ?? "",
    attachments: normalizeAttachments(e.attachments ?? e.files ?? e.documents ?? []),
  };
}

interface ScheduleStore {
  timelines: ScheduleTimeline[];
  events: ScheduleEvent[];
  activeTimelineId: string | null;
  currentMovieId: string | null; // tracks which movie we've loaded for
  loading: boolean;
  eventsLoading: boolean;
  error: string | null;
  categoryAppendOrder: Record<string, string[]>;
  phaseAppendOrder: Record<string, string[]>;
  pendingEventUpdates: string[]; // event IDs currently being saved — blocks stale fetches from overwriting optimistic data

  // Timeline API
  fetchTimelines: (movieId: string) => Promise<void>;
  createTimeline: (name: string, isScripted: boolean, movieId: string, color?: string) => Promise<string>;
  fetchTimelineDetail: (id: string) => Promise<void>;
  setActiveTimeline: (id: string) => void;

  // Phase / Category API
  createPhase: (timelineId: string, name: string, categories?: string[]) => Promise<ApiPhase | null>;
  renamePhase: (phaseId: string, name: string) => Promise<void>;
  deletePhase: (phaseId: string, timelineId: string) => Promise<void>;
  createCategory: (phaseId: string, name: string) => Promise<ApiCategory | null>;
  renameCategory: (categoryId: string, phaseId: string, name: string) => Promise<void>;
  deleteCategory: (categoryId: string, phaseId: string) => Promise<void>;

  // Event API
  fetchEventDetail: (eventId: string) => Promise<ScheduleEvent | null>;
  saveEvent: (event: Omit<ScheduleEvent, "id">, timelineId: string, files?: File[]) => Promise<string>;
  createStripboardEvent: (event: Omit<ScheduleEvent, "id">) => Promise<string>;
  updateEventApi: (id: string, event: Omit<ScheduleEvent, "id">, options?: EventWriteOptions) => Promise<void>;
  deleteEventApi: (id: string) => Promise<void>;

  // Local-only resize/drag helpers (no API — purely visual)
  updateEvent: (id: string, updates: Partial<ScheduleEvent>) => void;
}

export const useScheduleStore = create<ScheduleStore>()(
  persist(
    (set, get) => ({
      timelines: [],
      events: [],
      activeTimelineId: null,
      currentMovieId: null,
      loading: false,
      eventsLoading: false,
      error: null,
      categoryAppendOrder: {},
      phaseAppendOrder: {},
      pendingEventUpdates: [],

      // ── Timelines ─────────────────────────────────────────────────────────────

      async fetchTimelines(movieId) {
        set({ loading: true, error: null, currentMovieId: movieId });
        try {
          let page = 1;
          let allData: any[] = [];
          while (true) {
            const res: any = await apiClient.get(DJANGO_SCHEDULE.timelines(), {
              params: { movie: movieId, page },
            });
            const payload = res?.data ?? res;
            const results: any[] = Array.isArray(payload)
              ? payload
              : Array.isArray(payload?.results)
                ? payload.results
                : [];
            allData = [...allData, ...results];
            const hasNext = payload?.page?.next != null || !!payload?.links?.next || !!payload?.next;
            if (!hasNext || results.length === 0) break;
            page++;
            if (page > 20) break;
          }
          const timelines: ScheduleTimeline[] = allData.map((t: any, i: number) => ({
            id: String(t.id),
            name: t.name ?? "Untitled",
            type: t.is_scripted ? "scripted" : "blank",
            color: TIMELINE_COLORS[i % TIMELINE_COLORS.length],
          }));
          const firstId = timelines[0]?.id ?? null;
          const existingId = get().activeTimelineId;
          // Keep the previously selected timeline if it still exists, otherwise use the first
          const activeTimelineId = (existingId && timelines.some((t) => t.id === existingId))
            ? existingId
            : firstId;
          set((s) => ({
            timelines,
            activeTimelineId,
            // Preserve locally-cached events when staying on the same timeline so that
            // task/member edits survive page reloads (they live in localStorage via partialize).
            // fetchTimelineDetail will merge server data over them immediately after.
            events: activeTimelineId === s.activeTimelineId ? s.events : [],
            loading: false,
          }));
          if (activeTimelineId) {
            get().fetchTimelineDetail(activeTimelineId);
          }
        } catch (e: any) {
          set({ loading: false, error: e?.message ?? "Failed to fetch timelines" });
        }
      },

      async createTimeline(name, isScripted, movieId, color) {
        try {
          const res: any = await apiClient.post(DJANGO_SCHEDULE.timelines(), {
            movie: movieId,
            name,
            is_scripted: isScripted,
          });
          const id = String(res?.id ?? res?.data?.id ?? uuid());
          const resolvedColor = color ?? TIMELINE_COLORS[get().timelines.length % TIMELINE_COLORS.length];
          const timeline: ScheduleTimeline = { id, name, type: isScripted ? "scripted" : "blank", color: resolvedColor };
          // Make the new timeline active and clear events — a brand-new timeline has none
          set((s) => ({
            timelines: [...s.timelines, timeline],
            activeTimelineId: id,
            events: [],
          }));
          get().fetchTimelineDetail(id);
          return id;
        } catch (e: any) {
          const id = uuid();
          const resolvedColor = color ?? TIMELINE_COLORS[get().timelines.length % TIMELINE_COLORS.length];
          set((s) => ({
            timelines: [...s.timelines, { id, name, type: isScripted ? "scripted" : "blank", color: resolvedColor }],
            activeTimelineId: id,
            events: [],
          }));
          console.error("createTimeline API error:", e?.message);
          return id;
        }
      },

      async fetchTimelineDetail(id) {
        try {
          const res: any = await apiClient.get(DJANGO_SCHEDULE.timeline(id));
          // API wraps response: { status_code, status, message, data: { id, name, phases, ... } }
          const detail = res?.data?.data ?? res?.data ?? res;
          const rawPhases: any[] = detail?.phases ?? [];
          const { categoryAppendOrder, phaseAppendOrder } = get();
          const phases: ApiPhase[] = reorderAppendedPhases(
            sortPhases(rawPhases.map((p: any, index: number) => ({
              id: String(p.id),
              name: p.name ?? "",
              order_index: p.order_index ?? index,
              has_stripboard: Boolean(p.has_stripboard),
              categories: reorderAppendedCategories(
                (p.categories ?? []).map((c: any, categoryIndex: number) => ({
                  id: String(c.id),
                  name: c.name ?? "",
                  order_index: c.order_index ?? categoryIndex,
                })),
                categoryAppendOrder[String(p.id)]
              ),
            }))),
            phaseAppendOrder[id] ?? [],
          );
          set((s) => ({
            timelines: s.timelines.map((t) => (t.id === id ? { ...t, phases } : t)),
          }));

          // Extract events embedded in phases[].categories[].events[]
          const embeddedEvents: ScheduleEvent[] = [];
          rawPhases.forEach((p: any) => {
            (p.categories ?? []).forEach((c: any) => {
              (c.events ?? []).forEach((e: any) => {
                embeddedEvents.push(parseApiEvent({
                  ...e,
                  phase: { id: String(p.id), name: p.name },
                  category: { id: String(c.id), name: c.name },
                }));
              });
            });
          });
          // Merge server events with local optimistic data instead of replacing.
          // Events being actively saved (in pendingEventUpdates) are kept as-is
          // so in-flight task/member changes are never overwritten by a stale GET.
          set((s) => {
            const existingById = new Map(s.events.map((e) => [e.id, e]));
            const merged = embeddedEvents.map((serverEvent) => {
              const existing = existingById.get(serverEvent.id);
              if (!existing) return serverEvent;
              if ((s.pendingEventUpdates ?? []).includes(serverEvent.id)) return existing;
              return {
                ...serverEvent,
                // Notes/status: prefer server value when present; fall back to locally-cached
                // value because the timeline-detail API sometimes omits these from embedded events.
                notes: serverEvent.notes || existing.notes || "",
                status: serverEvent.status || existing.status || "In Progress",
                tasks: (() => {
                  if (!serverEvent.tasks?.length) return existing.tasks ?? [];
                  const serverIds = new Set(serverEvent.tasks.map((t) => t.id));
                  const serverTexts = new Set(
                    serverEvent.tasks
                      .map((t) => t.text.replace(/\s+/g, " ").trim().toLowerCase())
                      .filter(Boolean)
                  );
                  const localOnly = (existing.tasks ?? []).filter(
                    (t) =>
                      !serverIds.has(t.id) &&
                      !/^\d+$/.test(t.id) &&
                      t.text &&
                      !serverTexts.has(t.text.replace(/\s+/g, " ").trim().toLowerCase())
                  );
                  return [...serverEvent.tasks, ...localOnly];
                })(),
                assignedMembers: (() => {
                  if (!serverEvent.assignedMembers?.length) return existing.assignedMembers ?? [];
                  const serverIds = new Set(serverEvent.assignedMembers);
                  const localOnly = (existing.assignedMembers ?? []).filter(
                    (mid) => !serverIds.has(mid)
                  );
                  return [...serverEvent.assignedMembers, ...localOnly];
                })(),
                assignedMemberLabels: hasHumanMemberLabels(serverEvent)
                  ? serverEvent.assignedMemberLabels
                  : existing.assignedMemberLabels ?? [],
                attachments: serverEvent.attachments?.length
                  ? serverEvent.attachments
                  : existing.attachments ?? [],
              };
            });
            return { events: dedupeEventsById(merged), eventsLoading: false };
          });
        } catch (e) {
          console.error("fetchTimelineDetail error:", e);
          set({ eventsLoading: false });
        }
      },

      setActiveTimeline(id) {
        set({ activeTimelineId: id, events: [], eventsLoading: true });
        get().fetchTimelineDetail(id);
      },

      async createPhase(timelineId, name, categories = []) {
        try {
          const body: Record<string, any> = { timeline: timelineId, name };
          if (categories.length > 0) {
            body.categories = categories.map((n) => ({ name: n }));
          }
          const res: any = await apiClient.post(DJANGO_SCHEDULE.phases(), body);
          const raw = res?.data?.data ?? res?.data ?? res;
          const existingPhases = get().timelines.find((t) => t.id === timelineId)?.phases ?? [];
          const maxOrderIndex = existingPhases.length > 0
            ? Math.max(...existingPhases.map((p) => p.order_index ?? 0))
            : -1;
          const newPhase: ApiPhase = {
            id: String(raw.id),
            name: raw.name ?? name,
            order_index: raw.order_index ?? (maxOrderIndex + 1),
            categories: (raw.categories ?? []).map((c: any, categoryIndex: number) => ({
              id: String(c.id),
              name: c.name ?? "",
              order_index: c.order_index ?? categoryIndex,
            })),
          };
          // Record creation order so fetchTimelineDetail places it at the end
          set((s) => ({
            phaseAppendOrder: {
              ...s.phaseAppendOrder,
              [timelineId]: [...(s.phaseAppendOrder[timelineId] ?? []), newPhase.id],
            },
            timelines: s.timelines.map((t) =>
              t.id === timelineId
                ? { ...t, phases: sortPhases([...(t.phases ?? []), newPhase]) }
                : t
            ),
          }));
          await get().fetchTimelineDetail(timelineId);
          return newPhase;
        } catch (e: any) {
          console.error("createPhase error:", e?.message);
          return null;
        }
      },

      async createCategory(phaseId, name) {
        try {
          const res: any = await apiClient.post(DJANGO_SCHEDULE.categories(), { phase: phaseId, name });
          const raw = res?.data?.data ?? res?.data ?? res;
          const existingCats = get().timelines
            .flatMap((t) => t.phases ?? [])
            .find((p) => p.id === phaseId)?.categories ?? [];
          const maxCatIndex = existingCats.length > 0
            ? Math.max(...existingCats.map((c) => c.order_index ?? 0))
            : -1;
          const rawOrderIndex =
            typeof raw.order_index === "number" && raw.order_index > maxCatIndex
              ? raw.order_index
              : undefined;
          const newCat: ApiCategory = {
            id: String(raw.id),
            name: raw.name ?? name,
            order_index: rawOrderIndex ?? (maxCatIndex + 1),
          };
          // Optimistic: append category to the matching phase in every timeline
          set((s) => ({
            categoryAppendOrder: {
              ...s.categoryAppendOrder,
              [phaseId]: [
                ...(s.categoryAppendOrder[phaseId] ?? []).filter(
                  (key) => key.toLowerCase() !== categoryOrderKey(newCat).toLowerCase()
                ),
                categoryOrderKey(newCat),
              ],
            },
            timelines: s.timelines.map((t) => ({
              ...t,
              phases: (t.phases ?? []).map((p) =>
                p.id === phaseId
                  ? { ...p, categories: [...p.categories, newCat] }
                  : p
              ),
            })),
          }));
          return newCat;
        } catch (e: any) {
          console.error("createCategory error:", e?.message);
          return null;
        }
      },

      async renamePhase(phaseId, name) {
        // Optimistic
        set((s) => ({
          timelines: s.timelines.map((t) => ({
            ...t,
            phases: (t.phases ?? []).map((p) => p.id === phaseId ? { ...p, name } : p),
          })),
        }));
        try {
          await apiClient.patch(DJANGO_SCHEDULE.phase(phaseId), { name });
        } catch (e: any) {
          console.error("renamePhase error:", e?.message);
        }
      },

      async deletePhase(phaseId, timelineId) {
        // Optimistic
        set((s) => ({
          phaseAppendOrder: {
            ...s.phaseAppendOrder,
            [timelineId]: (s.phaseAppendOrder[timelineId] ?? []).filter((id) => id !== phaseId),
          },
          timelines: s.timelines.map((t) =>
            t.id === timelineId
              ? { ...t, phases: (t.phases ?? []).filter((p) => p.id !== phaseId) }
              : t
          ),
        }));
        try {
          await apiClient.delete(DJANGO_SCHEDULE.phase(phaseId));
        } catch (e: any) {
          console.error("deletePhase error:", e?.message);
        }
      },

      async renameCategory(categoryId, phaseId, name) {
        // Optimistic
        set((s) => ({
          timelines: s.timelines.map((t) => ({
            ...t,
            phases: (t.phases ?? []).map((p) =>
              p.id === phaseId
                ? { ...p, categories: p.categories.map((c) => c.id === categoryId ? { ...c, name } : c) }
                : p
            ),
          })),
        }));
        try {
          await apiClient.patch(DJANGO_SCHEDULE.category(categoryId), { name });
        } catch (e: any) {
          console.error("renameCategory error:", e?.message);
        }
      },

      async deleteCategory(categoryId, phaseId) {
        // Optimistic
        set((s) => ({
          categoryAppendOrder: {
            ...s.categoryAppendOrder,
            [phaseId]: (s.categoryAppendOrder[phaseId] ?? []).filter(
              (key) => key.toLowerCase() !== categoryId.toLowerCase()
            ),
          },
          timelines: s.timelines.map((t) => ({
            ...t,
            phases: (t.phases ?? []).map((p) =>
              p.id === phaseId
                ? { ...p, categories: p.categories.filter((c) => c.id !== categoryId) }
                : p
            ),
          })),
        }));
        try {
          await apiClient.delete(DJANGO_SCHEDULE.category(categoryId));
        } catch (e: any) {
          console.error("deleteCategory error:", e?.message);
        }
      },

      // ── Events ────────────────────────────────────────────────────────────────

      async fetchEventDetail(eventId) {
        // While updateEventApi is in flight, the store already has the optimistic data.
        // Fetching from server now would return stale data and undo the optimistic update.
        if ((get().pendingEventUpdates ?? []).includes(eventId)) {
          return get().events.find((e) => e.id === eventId) ?? null;
        }
        try {
          const res: any = await apiClient.get(DJANGO_SCHEDULE.event(eventId));
          const raw = res?.data?.data ?? res?.data ?? res;
          const existing = get().events.find((event) => event.id === eventId);
          const parsed = parseApiEvent({
            ...raw,
            phase: raw?.phase ?? (existing?.phaseId ? { id: existing.phaseId, name: existing.phase } : undefined),
            category: raw?.category ?? (existing?.categoryId ? { id: existing.categoryId, name: existing.category } : undefined),
          });
          const event = {
            ...existing,
            ...parsed,
            phase: parsed.phase || existing?.phase || parsed.phase,
            phaseId: parsed.phaseId || existing?.phaseId,
            category: parsed.category || existing?.category || parsed.category,
            categoryId: parsed.categoryId || existing?.categoryId,
            // Prefer server values when present; fall back to locally-cached values
            // because the GET response occasionally omits these fields for older events.
            notes: parsed.notes || existing?.notes || "",
            status: parsed.status || existing?.status || "In Progress",
            tasks: (() => {
              // Server tasks are truth for known records; preserve local-only tasks
              // (non-numeric UUID IDs) whose text isn't covered by a server task.
              // This prevents optimistic new tasks from disappearing when the backend
              // hasn't persisted them yet, without creating duplicates when it has.
              if (!parsed.tasks?.length) return existing?.tasks ?? [];
              const serverIds = new Set(parsed.tasks.map((t) => t.id));
              const serverTexts = new Set(
                parsed.tasks
                  .map((t) => t.text.replace(/\s+/g, " ").trim().toLowerCase())
                  .filter(Boolean)
              );
              const localOnly = (existing?.tasks ?? []).filter(
                (t) =>
                  !serverIds.has(t.id) &&
                  !/^\d+$/.test(t.id) &&
                  t.text &&
                  !serverTexts.has(t.text.replace(/\s+/g, " ").trim().toLowerCase())
              );
              return [...parsed.tasks, ...localOnly];
            })(),
            assignedMembers: (() => {
              if (!parsed.assignedMembers?.length) return existing?.assignedMembers ?? [];
              const serverIds = new Set(parsed.assignedMembers);
              const localOnly = (existing?.assignedMembers ?? []).filter(
                (mid) => !serverIds.has(mid)
              );
              return [...parsed.assignedMembers, ...localOnly];
            })(),
            assignedMemberLabels: hasHumanMemberLabels(parsed)
              ? parsed.assignedMemberLabels
              : existing?.assignedMemberLabels ?? [],
            attachments: parsed.attachments?.length
              ? parsed.attachments
              : existing?.attachments ?? [],
          };
          set((state) => ({
            events: dedupeEventsById(
              state.events.some((existingEvent) => existingEvent.id === eventId)
                ? state.events.map((existingEvent) => (existingEvent.id === eventId ? event : existingEvent))
                : [...state.events, event]
            ),
          }));
          return event;
        } catch (e: any) {
          console.error("fetchEventDetail error:", e?.message, JSON.stringify(apiErrorDetail(e)));
          return null;
        }
      },

      async saveEvent(event, timelineId, files) {
        const activeId = get().activeTimelineId ?? timelineId;
        let activeTimeline = resolveTimelineForEvent(get().timelines, activeId);
        if (!activeTimeline?.phases?.length && activeId) {
          await get().fetchTimelineDetail(activeId);
          activeTimeline = resolveTimelineForEvent(get().timelines, activeId);
        }

        const { phaseId, categoryId: resolvedCategoryId, categoryName: resolvedCategoryName } = resolvePhaseAndCategory(activeTimeline, event);
        let categoryId = resolvedCategoryId;
        let categoryName = resolvedCategoryName;

        // Optimistic local add so the Gantt updates immediately
        const tempId = uuid();
        set((s) => ({
          events: dedupeEventsById([...s.events, { ...event, id: tempId, phaseId, categoryId }]),
        }));

        try {
          if (!phaseId) throw new Error(`Missing phase id for "${event.phase}"`);
          if (!categoryId) {
            categoryName = categoryName || "General";
            const categoryRes: any = await apiClient.post(DJANGO_SCHEDULE.categories(), {
              phase: phaseId,
              name: categoryName,
            });
            const rawCategory = categoryRes?.data?.data ?? categoryRes?.data ?? categoryRes;
            categoryId = String(rawCategory?.id ?? "");
            if (!categoryId) throw new Error(`Missing category id for "${categoryName}"`);
            const newCategoryKey = categoryId || categoryName.toLowerCase();
            set((s) => ({
              categoryAppendOrder: {
                ...s.categoryAppendOrder,
                [phaseId]: [
                  ...(s.categoryAppendOrder[phaseId] ?? []).filter(
                    (key) => key.toLowerCase() !== newCategoryKey.toLowerCase()
                  ),
                  newCategoryKey,
                ],
              },
              timelines: s.timelines.map((t) => ({
                ...t,
                phases: (t.phases ?? []).map((p) =>
                  p.id === phaseId
                    ? {
                      ...p,
                      categories: [
                        ...p.categories,
                        {
                          id: categoryId,
                          name: rawCategory?.name ?? categoryName,
                          order_index: rawCategory?.order_index ?? p.categories.length,
                        },
                      ],
                    }
                    : p
                ),
              })),
              events: s.events.map((e) =>
                e.id === tempId ? { ...e, category: categoryName, categoryId } : e
              ),
            }));
          }

          const eventPayload = { ...event, category: categoryName };
          const payload = buildEventFormData(eventPayload, phaseId, categoryId, { files });
          const res: any = await apiClient.post(DJANGO_SCHEDULE.events(), payload);
          // API wraps: { status_code, status, message, data: { id, ... } }
          const realId = String(res?.data?.data?.id ?? res?.data?.id ?? res?.id ?? tempId);
          // Replace temp ID with the real server ID
          set((s) => ({
            events: dedupeEventsById(s.events.map((e) =>
              e.id === tempId ? { ...e, id: realId } : e
            )),
          }));
          await get().fetchTimelineDetail(timelineId);
          return realId;
        } catch (e: any) {
          console.error("saveEvent API error:", e?.message, JSON.stringify(apiErrorDetail(e)));
          set((s) => ({ events: s.events.filter((event) => event.id !== tempId) }));
          return tempId;
        }
      },

      async createStripboardEvent(event) {
        const phaseId = event.phaseId?.trim() ?? "";
        const categoryId = event.categoryId?.trim() ?? "";

        if (!phaseId) {
          throw new Error(`Missing phase id for "${event.phase}"`);
        }
        if (!categoryId) {
          throw new Error(`Missing category id for "${event.category}"`);
        }

        try {
          const res: any = await apiClient.post(
            DJANGO_SCHEDULE.stripBoardEvents(),
            {
              name: event.name.trim(),
              phase: phaseId,
              category: categoryId,
            },
          );

          const created = res?.data?.data ?? res?.data ?? res;
          const eventId = String(created?.id ?? "");

          if (!eventId) {
            throw new Error("Stripboard event API did not return an event id.");
          }

          return eventId;
        } catch (e: any) {
          console.error(
            "createStripboardEvent API error:",
            e?.message,
            JSON.stringify(apiErrorDetail(e)),
          );
          throw e;
        }
      },

      async updateEventApi(id, event, options) {
        const previousEvent = get().events.find((existing) => existing.id === id);
        // Mark in-flight before the optimistic update so fetchEventDetail and
        // fetchTimelineDetail skip this event while the PATCH is in progress.
        set((s) => ({
          pendingEventUpdates: [...(s.pendingEventUpdates ?? []), id],
          events: dedupeEventsById(s.events.map((e) => (e.id === id ? { ...e, ...event } : e))),
        }));

        const clearPending = () =>
          set((s) => ({ pendingEventUpdates: (s.pendingEventUpdates ?? []).filter((pid) => pid !== id) }));

        const activeId = get().activeTimelineId;
        let activeTimeline = resolveTimelineForEvent(get().timelines, activeId);
        if (!activeTimeline?.phases?.length && activeId) {
          await get().fetchTimelineDetail(activeId);
          activeTimeline = resolveTimelineForEvent(get().timelines, activeId);
        }

        const { phaseId: resolvedPhaseId, categoryId: resolvedCategoryId, categoryName: resolvedCategoryName } = resolvePhaseAndCategory(activeTimeline, event);
        // Fall back to the existing event's stored IDs when the timeline phase list
        // doesn't include this event's phase name yet (e.g. right after creation).
        const phaseId = resolvedPhaseId || previousEvent?.phaseId || "";
        let categoryId = resolvedCategoryId || previousEvent?.categoryId || "";
        let categoryName = resolvedCategoryName;

        try {
          if (!phaseId) throw new Error(`Missing phase id for "${event.phase}"`);
          if (!categoryId) {
            categoryName = categoryName || "General";
            const categoryRes: any = await apiClient.post(DJANGO_SCHEDULE.categories(), {
              phase: phaseId,
              name: categoryName,
            });
            const rawCategory = categoryRes?.data?.data ?? categoryRes?.data ?? categoryRes;
            categoryId = String(rawCategory?.id ?? "");
            if (!categoryId) throw new Error(`Missing category id for "${categoryName}"`);
            const newCategoryKey = categoryId || categoryName.toLowerCase();
            set((s) => ({
              categoryAppendOrder: {
                ...s.categoryAppendOrder,
                [phaseId]: [
                  ...(s.categoryAppendOrder[phaseId] ?? []).filter(
                    (key) => key.toLowerCase() !== newCategoryKey.toLowerCase()
                  ),
                  newCategoryKey,
                ],
              },
            }));
          }

          const eventPayload = { ...event, category: categoryName };
          // Do NOT send task IDs in PATCH — some backends reject the request entirely
          // when unknown/extra task fields are present, which would prevent even notes
          // from being saved. We preserve tasks optimistically in the store; the merge
          // logic in fetchEventDetail handles server reconciliation on re-open.
          const payload = buildEventFormData(eventPayload, phaseId, categoryId, {
            ...options,
            includeTaskIds: false,
          });
          const savedEvent = { ...eventPayload, phaseId, categoryId };
          set((s) => ({
            events: dedupeEventsById(s.events.map((e) => (e.id === id ? { ...e, ...savedEvent } : e))),
          }));
          const patchRes: any = await apiClient.patch(DJANGO_SCHEDULE.event(id), payload);

          const rawSaved = patchRes?.data?.data ?? patchRes?.data ?? patchRes;
          if (rawSaved?.id) {
            const parsedSaved = parseApiEvent({
              ...rawSaved,
              phase: rawSaved?.phase ?? { id: phaseId, name: event.phase },
              category: rawSaved?.category ?? { id: categoryId, name: categoryName },
            });
            set((s) => ({
              events: dedupeEventsById(s.events.map((existing) => (
                existing.id === id
                  ? {
                    ...existing,
                    ...parsedSaved,
                    phase: parsedSaved.phase || event.phase,
                    phaseId: parsedSaved.phaseId || phaseId,
                    category: parsedSaved.category || categoryName,
                    categoryId: parsedSaved.categoryId || categoryId,
                    // Always prefer the user's submitted data over the PATCH response —
                    // the backend may omit nested resources or return stale rows.
                    notes: event.notes ?? parsedSaved.notes,
                    tasks: event.tasks,
                    assignedMembers: event.assignedMembers,
                    attachments: event.attachments ?? existing.attachments ?? [],
                    assignedMemberLabels: event.assignedMemberLabels?.length
                      ? event.assignedMemberLabels
                      : hasHumanMemberLabels(parsedSaved)
                        ? parsedSaved.assignedMemberLabels
                        : existing.assignedMemberLabels ?? [],
                    assignedMemberRoles: parsedSaved.assignedMemberRoles?.length
                      ? parsedSaved.assignedMemberRoles
                      : existing.assignedMemberRoles ?? [],
                    assignedMemberAvatars: parsedSaved.assignedMemberAvatars?.length
                      ? parsedSaved.assignedMemberAvatars
                      : existing.assignedMemberAvatars ?? [],
                  }
                  : existing
              ))),
            }));
          }
          clearPending();
        } catch (e: any) {
          clearPending();
          if (previousEvent) {
            set((s) => ({
              events: dedupeEventsById(s.events.map((existing) => (existing.id === id ? previousEvent : existing))),
            }));
          }
          console.error("updateEventApi error:", e?.message, JSON.stringify(apiErrorDetail(e)));
        }
      },

      async deleteEventApi(id) {
        const previousEvent = get().events.find((event) => event.id === id);
        // Optimistic remove
        set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
        try {
          await apiClient.delete(DJANGO_SCHEDULE.event(id));
        } catch (e: any) {
          if (previousEvent) {
            set((s) => ({ events: dedupeEventsById([...s.events, previousEvent]) }));
          }
          console.error("deleteEventApi error:", e?.message);
        }
      },

      // Local-only: used for drag-resize on the Gantt (no API call needed per drag tick)
      updateEvent(id, updates) {
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        }));
      },
    }),
    {
      name: "schedule-storage",
      // Persist events alongside shape data so task/member edits survive page reloads.
      // The backend PATCH only saves scalar fields (name, dates, notes); tasks and members
      // are optimistic-only and must be stored locally to survive between sessions.
      // fetchTimelineDetail merges server data over cached events on every mount,
      // so stale cache is always reconciled with the latest server state.
      partialize: (state) => ({
        timelines: state.timelines,
        activeTimelineId: state.activeTimelineId,
        currentMovieId: state.currentMovieId,
        categoryAppendOrder: state.categoryAppendOrder,
        phaseAppendOrder: state.phaseAppendOrder,
        events: state.events,
      }),
    }
  )
);
