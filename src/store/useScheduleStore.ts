import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ScheduleEvent, ScheduleTimeline, ApiPhase, ApiCategory, PhaseKey, EventStatus } from "@/components/schedule/scheduleTypes";
import { TIMELINE_COLORS, PHASES } from "@/components/schedule/scheduleConstants";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";
import apiClient from "@/lib/api-client";
import { v4 as uuid } from "uuid";


const STATUS_FROM_API: Record<string, EventStatus> = {
  // snake_case variants
  "in_progress":   "In Progress",
  "on_hold":       "On Hold",
  "needs_review":  "Needs Review",
  "completed":     "Completed",
  // Hyphen variants (actual API returns "In-Progress")
  "In-Progress":   "In Progress",
  "On-Hold":       "On Hold",
  "Needs-Review":  "Needs Review",
  "Completed":     "Completed",
  // Already-correct variants
  "In Progress":   "In Progress",
  "On Hold":       "On Hold",
  "Needs Review":  "Needs Review",
};

// Normalise any string into a known PhaseKey; fall back to the raw name so custom phases never bleed into "Development"
function toPhaseKey(name: string): PhaseKey {
  const match = PHASES.find(
    (p) => p.toLowerCase() === (name ?? "").toLowerCase()
  );
  return (match ?? name) as PhaseKey;
}

function phaseSortRank(phase: ApiPhase): number {
  const canonicalIndex = PHASES.findIndex((name) => name.toLowerCase() === phase.name.toLowerCase());
  return canonicalIndex >= 0 ? canonicalIndex : PHASES.length + (phase.order_index ?? 0);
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

// Build a JSON payload from an event + resolved IDs.
// `status` is intentionally excluded — the API rejects all known string
// formats ("in_progress", "In-Progress", "In Progress") with a 400.
// The backend owns the status value; we only send data we can reliably write.
function buildEventJson(
  event: Omit<ScheduleEvent, "id">,
  phaseId: string,
  categoryId: string,
): Record<string, any> {
  const payload: Record<string, any> = {
    name: event.name,
    phase: phaseId,
    category: categoryId,
    start_date: event.startDate,
    end_date: event.endDate,
    note: event.notes ?? "",
  };

  const tasks = event.tasks.filter((task) => task.text.trim());
  if (tasks.length > 0) {
    // Note: API has a typo — "desciption" (missing 'r')
    payload.tasks = tasks.map((task) => ({
      desciption: task.text,
      is_completed: task.done,
    }));
  }

  const members = event.assignedMembers.filter((memberId) => isApiId(memberId));
  if (members.length > 0) {
    payload.members = members.map((memberId) => ({ member: memberId }));
  }

  return payload;
}

function apiErrorDetail(e: any): any {
  return e?.response?.data ?? e?.data ?? e?.message;
}

function isApiId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) || /^\d+$/.test(value);
}

// Parse a single event object from the API into our ScheduleEvent shape
function parseApiEvent(e: any): ScheduleEvent {
  const phaseName = e.phase?.name ?? e.phase_name ?? "";
  const phaseId   = e.phase?.id   ?? (typeof e.phase === "string" ? e.phase : "");
  const catName   = e.category?.name ?? e.category_name ?? (typeof e.category === "string" ? e.category : "");
  const catId     = e.category?.id   ?? (typeof e.category === "string" ? e.category : "");
  return {
    id:              String(e.id),
    name:            e.name ?? "",
    phase:           toPhaseKey(phaseName),
    phaseId,
    category:        catName,
    categoryId:      catId,
    status:          STATUS_FROM_API[e.status] ?? "In Progress",
    startDate:       e.start_date  ?? e.startDate  ?? "",
    endDate:         e.end_date    ?? e.endDate    ?? "",
    tasks: (e.tasks ?? []).map((t: any) => ({
      id:   String(t.id ?? uuid()),
      text: t.desciption ?? t.description ?? t.text ?? "", // API typo
      done: t.is_completed ?? t.done ?? false,
    })),
    // members[n].member is the user object — extract the user ID
    assignedMembers: (e.members ?? []).map(
      (m: any) => m.member?.id ?? m.member ?? m.id ?? String(m)
    ),
    notes: e.note ?? e.notes ?? "",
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
  fetchEvents: (timelineId: string, phaseIds?: Set<string>) => Promise<void>;
  saveEvent: (event: Omit<ScheduleEvent, "id">, timelineId: string) => Promise<string>;
  updateEventApi: (id: string, event: Omit<ScheduleEvent, "id">) => Promise<void>;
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
      set({ timelines, activeTimelineId, events: [], loading: false });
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
      set({ events: embeddedEvents, eventsLoading: false });
      await get().fetchEvents(id, new Set(phases.map((p) => p.id)));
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

  async fetchEvents(_timelineId: string, phaseIds?: Set<string>) {
    set({ eventsLoading: true });
    try {
      // Paginate through all pages so we never miss events on page 2+
      let page = 1;
      let allRaw: any[] = [];
      while (true) {
        const res: any = await apiClient.get(DJANGO_SCHEDULE.events(), {
          params: { page },
        });
        const payload = res?.data ?? res;
        const results: any[] = Array.isArray(payload?.results)
          ? payload.results
          : Array.isArray(payload)
            ? payload
            : [];
        allRaw = [...allRaw, ...results];
        // Stop when there is no next page
        const hasNext = payload?.page?.next != null || !!payload?.links?.next;
        if (!hasNext || results.length === 0) break;
        page++;
        if (page > 50) break; // hard safety cap
      }

      const allEvents: ScheduleEvent[] = allRaw.map(parseApiEvent);

      // Filter to only events whose phase belongs to this timeline.
      // The events endpoint returns all timelines' events; phase IDs are unique per timeline.
      const events = phaseIds && phaseIds.size > 0
        ? allEvents.filter((e) => phaseIds.has(e.phaseId ?? ""))
        : allEvents;

      set({ events, eventsLoading: false });
    } catch (e: any) {
      console.error("fetchEvents error:", e?.message);
      set({ eventsLoading: false });
    }
  },

  async saveEvent(event, timelineId) {
    // Resolve phase/category IDs from the active timeline's phases
    const { timelines, activeTimelineId } = get();
    const activeTimeline = timelines.find((t) => t.id === (activeTimelineId ?? timelineId));
    const apiPhase    = activeTimeline?.phases?.find((p) => p.name.toLowerCase() === event.phase.toLowerCase());
    const apiCategory = apiPhase?.categories.find((c) => c.name.toLowerCase() === event.category.toLowerCase());

    const phaseId = event.phaseId ?? apiPhase?.id ?? "";
    let categoryId = event.categoryId ?? apiCategory?.id ?? "";
    let categoryName = event.category.trim();

    // Optimistic local add so the Gantt updates immediately
    const tempId = uuid();
    set((s) => ({
      events: [...s.events, { ...event, id: tempId, phaseId, categoryId }],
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
      const payload = buildEventJson(eventPayload, phaseId, categoryId);
      const res: any = await apiClient.post(DJANGO_SCHEDULE.events(), payload);
      // API wraps: { status_code, status, message, data: { id, ... } }
      const realId = String(res?.data?.data?.id ?? res?.data?.id ?? res?.id ?? tempId);
      // Replace temp ID with the real server ID
      set((s) => ({
        events: s.events.map((e) =>
          e.id === tempId ? { ...e, id: realId } : e
        ),
      }));
      await get().fetchTimelineDetail(timelineId);
      return realId;
    } catch (e: any) {
      console.error("saveEvent API error:", e?.message, JSON.stringify(apiErrorDetail(e)));
      set((s) => ({ events: s.events.filter((event) => event.id !== tempId) }));
      return tempId;
    }
  },

  async updateEventApi(id, event) {
    // Optimistic update
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...event } : e)),
    }));

    const { timelines, activeTimelineId } = get();
    const activeTimeline = timelines.find((t) => t.id === activeTimelineId);
    const apiPhase    = activeTimeline?.phases?.find((p) => p.name.toLowerCase() === event.phase.toLowerCase());
    const apiCategory = apiPhase?.categories.find((c) => c.name.toLowerCase() === event.category.toLowerCase());
    const phaseId = event.phaseId ?? apiPhase?.id ?? "";
    let categoryId = event.categoryId ?? apiCategory?.id ?? "";
    let categoryName = event.category.trim();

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
      const payload = buildEventJson(eventPayload, phaseId, categoryId);
      const savedEvent = { ...eventPayload, phaseId, categoryId };
      set((s) => ({
        events: s.events.map((e) => (e.id === id ? { ...e, ...savedEvent } : e)),
      }));
      await apiClient.patch(DJANGO_SCHEDULE.event(id), payload);
      if (activeTimelineId) await get().fetchTimelineDetail(activeTimelineId);
    } catch (e: any) {
      console.error("updateEventApi error:", e?.message, JSON.stringify(apiErrorDetail(e)));
    }
  },

  async deleteEventApi(id) {
    // Optimistic remove
    set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
    try {
      await apiClient.delete(DJANGO_SCHEDULE.event(id));
    } catch (e: any) {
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
      // Persist only the shape data — not loading flags or functions.
      // Events are always re-fetched on mount so we don't persist stale event data.
      partialize: (state) => ({
        timelines:       state.timelines,
        activeTimelineId: state.activeTimelineId,
        currentMovieId:  state.currentMovieId,
        categoryAppendOrder: state.categoryAppendOrder,
        phaseAppendOrder:    state.phaseAppendOrder,
      }),
    }
  )
);
