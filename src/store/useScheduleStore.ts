import { create } from "zustand";
import type { ScheduleEvent, ScheduleTimeline } from "@/components/schedule/scheduleTypes";
import { TIMELINE_COLORS } from "@/components/schedule/scheduleConstants";
import { v4 as uuid } from "uuid";

interface ScheduleStore {
  timelines: ScheduleTimeline[];
  events: ScheduleEvent[];
  activeTimelineId: string | null;

  addTimeline: (name: string, type: "scripted" | "blank") => string;
  setActiveTimeline: (id: string) => void;

  addEvent: (event: Omit<ScheduleEvent, "id">) => void;
  updateEvent: (id: string, updates: Partial<ScheduleEvent>) => void;
  deleteEvent: (id: string) => void;
}

export const useScheduleStore = create<ScheduleStore>((set, get) => ({
  timelines: [],
  events: [],
  activeTimelineId: null,

  addTimeline(name, type) {
    const id = uuid();
    const color = TIMELINE_COLORS[get().timelines.length % TIMELINE_COLORS.length];
    set((s) => ({
      timelines: [...s.timelines, { id, name, type, color }],
      activeTimelineId: s.activeTimelineId ?? id,
    }));
    return id;
  },

  setActiveTimeline(id) {
    set({ activeTimelineId: id });
  },

  addEvent(event) {
    set((s) => ({ events: [...s.events, { ...event, id: uuid() }] }));
  },

  updateEvent(id, updates) {
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  },

  deleteEvent(id) {
    set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
  },
}));
