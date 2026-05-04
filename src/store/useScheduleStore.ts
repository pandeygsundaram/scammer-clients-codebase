import { create } from "zustand";
import type { ScheduleEvent, ScheduleTimeline } from "@/components/schedule/scheduleTypes";
import { TIMELINE_COLORS } from "@/components/schedule/scheduleConstants";
import { v4 as uuid } from "uuid";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";

// Module-level cache: timelineId → phaseName → { phaseId, cats: catName → catId }
const phaseCache: Record<string, Record<string, { phaseId: string; cats: Record<string, string> }>> = {};

async function resolveCategoryId(timelineId: string, phaseName: string, catName: string): Promise<string | null> {
  if (!timelineId) return null;
  if (!phaseCache[timelineId]) phaseCache[timelineId] = {};
  const cached = phaseCache[timelineId][phaseName];
  if (cached?.cats[catName]) return cached.cats[catName];

  try {
    let phaseId = cached?.phaseId;
    if (!phaseId) {
      const pr: any = await apiClient.post(DJANGO_SCHEDULE.phases(), {
        timeline: timelineId,
        name: phaseName,
        categories: [],
      });
      phaseId = String((pr?.data ?? pr)?.id ?? "");
      if (!phaseId) return null;
      phaseCache[timelineId][phaseName] = { phaseId, cats: {} };
    }

    const cr: any = await apiClient.post(DJANGO_SCHEDULE.categories(), {
      phase: phaseId,
      name: catName,
    });
    const catId = String((cr?.data ?? cr)?.id ?? "");
    if (!catId) return null;
    phaseCache[timelineId][phaseName].cats[catName] = catId;
    return catId;
  } catch {
    return null;
  }
}

interface ScheduleStore {
  timelines: ScheduleTimeline[];
  events: ScheduleEvent[];
  activeTimelineId: string | null;
  loading: boolean;
  error: string | null;

  // Load from API
  fetchTimelines: (movieId: string) => Promise<void>;
  fetchEvents: (categoryId?: string) => Promise<void>;

  setActiveTimeline: (id: string) => void;

  addTimeline: (name: string, type: "scripted" | "blank", movieId?: string) => Promise<string>;
  deleteTimeline: (id: string) => Promise<void>;

  addEvent: (event: Omit<ScheduleEvent, "id">, movieId?: string) => Promise<void>;
  updateEvent: (id: string, updates: Partial<ScheduleEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

export const useScheduleStore = create<ScheduleStore>((set, get) => ({
  timelines: [],
  events: [],
  activeTimelineId: null,
  loading: false,
  error: null,

  async fetchTimelines(movieId) {
    set({ loading: true, error: null });
    try {
      const res: any = await apiClient.get(DJANGO_SCHEDULE.timelines(), { params: { movie: movieId } });
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      const timelines: ScheduleTimeline[] = data.map((t: any, i: number) => ({
        id: String(t.id),
        name: t.name,
        type: t.is_scripted ? "scripted" : "blank",
        color: TIMELINE_COLORS[i % TIMELINE_COLORS.length],
      }));
      set((s) => ({
        timelines,
        activeTimelineId: s.activeTimelineId ?? (timelines[0]?.id ?? null),
        loading: false,
      }));
    } catch (e: any) {
      set({ loading: false, error: e?.message ?? "Failed to fetch timelines" });
    }
  },

  async fetchEvents(categoryId) {
    try {
      const params = categoryId ? { category: categoryId } : {};
      const res: any = await apiClient.get(DJANGO_SCHEDULE.events(), { params });
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      const events: ScheduleEvent[] = data.map((e: any) => ({
        id: String(e.id),
        name: e.name,
        phase: e.phase ?? e.category?.phase ?? "",
        category: e.category ?? "",
        status: e.status ?? "not-started",
        startDate: e.start_date ?? e.startDate ?? "",
        endDate: e.end_date ?? e.endDate ?? "",
        tasks: e.tasks ?? [],
        assignedMembers: e.members ?? [],
        notes: e.note ?? "",
      }));
      set({ events });
    } catch {
      // silent — events are non-critical for initial render
    }
  },

  setActiveTimeline(id) {
    set({ activeTimelineId: id });
  },

  async addTimeline(name, type, movieId) {
    const color = TIMELINE_COLORS[get().timelines.length % TIMELINE_COLORS.length];
    if (!movieId) {
      const id = uuid();
      set((s) => ({
        timelines: [...s.timelines, { id, name, type, color }],
        activeTimelineId: s.activeTimelineId ?? id,
      }));
      return id;
    }
    try {
      const res: any = await apiClient.post(DJANGO_SCHEDULE.timelines(), {
        name,
        movie: movieId,
        is_scripted: type === "scripted",
      });
      // Response shape: { data: { id, movie, name, is_scripted } }
      const t = res?.data ?? res;
      const id = t?.id ? String(t.id) : uuid();
      set((s) => ({
        timelines: [...s.timelines, { id, name: t?.name ?? name, type, color }],
        activeTimelineId: s.activeTimelineId ?? id,
      }));
      return id;
    } catch {
      const id = uuid();
      set((s) => ({
        timelines: [...s.timelines, { id, name, type, color }],
        activeTimelineId: s.activeTimelineId ?? id,
      }));
      return id;
    }
  },

  async deleteTimeline(id) {
    try {
      await apiClient.delete(DJANGO_SCHEDULE.timeline(id));
    } catch {
      // best-effort
    }
    set((s) => ({
      timelines: s.timelines.filter((t) => t.id !== id),
      activeTimelineId: s.activeTimelineId === id ? (s.timelines[0]?.id ?? null) : s.activeTimelineId,
    }));
  },

  async addEvent(event, movieId) {
    try {
      // Resolve real phase/category UUIDs before posting
      const activeTimelineId = get().activeTimelineId;
      let categoryId: string | null = null;
      if (activeTimelineId && event.phase && event.category) {
        categoryId = await resolveCategoryId(activeTimelineId, String(event.phase), String(event.category));
      }

      const fd = new FormData();
      fd.append("name", event.name);
      fd.append("start_date", event.startDate);
      fd.append("end_date", event.endDate);
      if (event.notes) fd.append("note", event.notes);
      if (movieId) fd.append("movie", movieId);
      if (categoryId) fd.append("category", categoryId);
      const res: any = await apiClient.post(DJANGO_SCHEDULE.events(), fd);
      const e = res?.data ?? res;
      const newEvent: ScheduleEvent = {
        id: String(e.id),
        name: e.name ?? event.name,
        phase: event.phase,
        category: event.category,
        status: e.status ?? event.status,
        startDate: e.start_date ?? event.startDate,
        endDate: e.end_date ?? event.endDate,
        tasks: [],
        assignedMembers: [],
        notes: event.notes ?? "",
      };
      set((s) => ({ events: [...s.events, newEvent] }));
    } catch {
      set((s) => ({ events: [...s.events, { ...event, id: uuid() }] }));
    }
  },

  async updateEvent(id, updates) {
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
    try {
      await apiClient.patch(DJANGO_SCHEDULE.event(id), {
        ...(updates.name !== undefined && { name: updates.name }),
        ...(updates.startDate !== undefined && { start_date: updates.startDate }),
        ...(updates.endDate !== undefined && { end_date: updates.endDate }),
        ...(updates.status !== undefined && { status: updates.status }),
        ...(updates.notes !== undefined && { note: updates.notes }),
        ...(updates.category !== undefined && { category: updates.category }),
      });
    } catch {
      // already applied optimistically
    }
  },

  async deleteEvent(id) {
    set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
    try {
      await apiClient.delete(DJANGO_SCHEDULE.event(id));
    } catch {
      // best-effort
    }
  },
}));
