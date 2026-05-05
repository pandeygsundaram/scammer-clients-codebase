import { create } from "zustand";
import { v4 as uuid } from "uuid";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD, DJANGO_SCHEDULE } from "@/lib/apiRoutes";

export interface StripScene {
  id: string;
  sceneNumber: number;
  slugLine: string;
  description: string;
  tags: string[];   // e.g. ["EXT", "DAY"]
  pages: string;    // e.g. "2/8"
  cast: string[];
  status: "pending" | "scheduled" | "shot";
}

export interface CallSheetBlock {
  id: string;
  type: "Regular" | "Afternoon" | "Night" | "Early Morning" | "Custom";
  startTime: string;
  endTime: string;
  enabled: boolean;
}

export interface ShootingDay {
  id: string;
  dayNumber: number;
  date: string;   // YYYY-MM-DD
  sceneIds: string[];
  callSheetBlocks: CallSheetBlock[];
  status: "Completed" | "In Progress" | "Planned";
  location?: string;
  locationAddress?: string;
  generalNotes?: string;
}

export interface ShootingDayPageData {
  id: string;
  dayNum: number;
  dayCode: string;
  date: string;
  weekday: string;
  scenes: { num: string; dn: string; ie: string; desc: string; pages: string }[];
  castCount: number;
  extras?: number;
  locations: string[];
  status: "Completed" | "In Progress" | "Planned";
  callSheet: { type: string; start: string; end: string };
}

export interface StripBoardEvent {
  id: string;
  name: string;
  phase: string;
  category: string;
}

const DEFAULT_BLOCKS: Omit<CallSheetBlock, "id">[] = [
  { type: "Regular",      startTime: "06:00 AM", endTime: "06:00 PM", enabled: true  },
  { type: "Afternoon",    startTime: "02:00 PM", endTime: "06:00 PM", enabled: false },
  { type: "Night",        startTime: "07:00 PM", endTime: "03:00 AM", enabled: false },
  { type: "Early Morning",startTime: "04:00 AM", endTime: "12:00 PM", enabled: false },
];

// Map from local dayId → real API board ID (set when board is created via API)
const boardIdMap: Record<string, string> = {};
// Map from local dayId+sceneId → drag-scene API ID (for delete)
const dragSceneIdMap: Record<string, string> = {};

interface StripBoardStore {
  events: StripBoardEvent[];
  activeEventId: string | null;
  scenes: StripScene[];
  shootingDays: ShootingDay[];
  scheduledDays: ShootingDayPageData[];
  hasBoard: boolean;
  loading: boolean;
  activeTimelineId: string | null;
  stripboardMasterId: string | null;

  initBoard: (scenes?: StripScene[]) => void;
  syncScenes: (newScenes: StripScene[]) => void;
  addEvent: (name: string, phase: string, category: string, timelineId?: string) => Promise<void> | void;
  setActiveEvent: (id: string) => void;

  addShootingDay: (date: string) => void;
  dropSceneToDay: (sceneId: string, dayId: string) => void;
  removeSceneFromDay: (sceneId: string, dayId: string) => void;
  toggleCallSheetBlock: (dayId: string, blockId: string) => void;
  updateDayLocation: (dayId: string, location: string, address: string) => void;
  updateDayNotes: (dayId: string, notes: string) => void;
  updateDayStatus: (dayId: string, status: ShootingDay["status"]) => void;

  publishCallSheet: (boardId: string, payload: Record<string, unknown>) => Promise<void>;

  fetchScheduledDays: (movieId: string) => Promise<void>;
  fetchBreakdownScenes: (screenplayId: string) => Promise<void>;
}

export const useStripBoardStore = create<StripBoardStore>((set, get) => ({
  events: [],
  activeEventId: null,
  scenes: [],
  shootingDays: [],
  scheduledDays: [],
  hasBoard: false,
  loading: false,
  activeTimelineId: null,
  stripboardMasterId: null,

  initBoard(scenes = []) {
    set({ hasBoard: true, scenes });
  },

  syncScenes(newScenes) {
    set((s) => ({ scenes: newScenes, hasBoard: s.hasBoard || newScenes.length > 0 }));
  },

  async addEvent(name, phase, category, timelineId) {
    const localId = uuid();
    set((s) => ({
      events: [...s.events, { id: localId, name, phase, category }],
      activeEventId: s.activeEventId ?? localId,
    }));

    const tid = timelineId ?? get().activeTimelineId;
    if (!tid) return;

    try {
      const phaseRes: any = await apiClient.post(DJANGO_SCHEDULE.phases(), {
        timeline: tid, name: phase, categories: [],
      });
      const phaseId = String((phaseRes?.data ?? phaseRes)?.id ?? "");
      if (!phaseId) return;

      const catRes: any = await apiClient.post(DJANGO_SCHEDULE.categories(), {
        phase: phaseId, name: category,
      });
      const catId = String((catRes?.data ?? catRes)?.id ?? "");
      if (!catId) return;

      const evRes: any = await apiClient.post(DJANGO_SCHEDULE.stripBoardEvents(), {
        name, phase: phaseId, category: catId,
      });
      const eventId = String((evRes?.data ?? evRes)?.id ?? "");
      if (!eventId) return;

      const today = new Date().toISOString().slice(0, 10);
      const sbRes: any = await apiClient.post(DJANGO_STRIPBOARD.boards(), {
        event: eventId,
        boards: [{ day: 1, date: today, call_sheets: [{ name: "Morning Call", from_time: "06:00", to_time: "18:00" }] }],
      });
      const masterId = String((sbRes?.data ?? sbRes)?.id ?? "");
      const firstBoard = (sbRes?.data ?? sbRes)?.stripboard?.[0];
      const boardId = firstBoard ? String(firstBoard.id) : "";

      if (masterId) set({ stripboardMasterId: masterId, activeTimelineId: tid });
      if (boardId) {
        set((s) => {
          const day = s.shootingDays[0];
          if (day) boardIdMap[day.id] = boardId;
          return {};
        });
      }
    } catch {
      // board created locally — API errors are non-fatal
    }
  },

  setActiveEvent(id) {
    set({ activeEventId: id });
  },

  addShootingDay(date) {
    const { shootingDays } = get();
    const dayNumber = shootingDays.length + 1;
    set((s) => ({
      shootingDays: [
        ...s.shootingDays,
        {
          id: uuid(),
          dayNumber,
          date,
          sceneIds: [],
          callSheetBlocks: DEFAULT_BLOCKS.map((b) => ({ ...b, id: uuid() })),
          status: "Planned",
        },
      ],
    }));
  },

  dropSceneToDay(sceneId, dayId) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId && !d.sceneIds.includes(sceneId)
          ? { ...d, sceneIds: [...d.sceneIds, sceneId] }
          : d
      ),
      scenes: s.scenes.map((sc) =>
        sc.id === sceneId ? { ...sc, status: "scheduled" } : sc
      ),
    }));

    const apiBoardId = boardIdMap[dayId];
    if (!apiBoardId) return;

    apiClient.post(DJANGO_STRIPBOARD.dragScene(), {
      breakdown: sceneId,
      strip_board: apiBoardId,
      order: get().shootingDays.find((d) => d.id === dayId)?.sceneIds.length ?? 1,
    }).then((res: any) => {
      const dragId = String((res?.data ?? res)?.id ?? "");
      if (dragId) dragSceneIdMap[`${dayId}:${sceneId}`] = dragId;
    }).catch(() => {});
  },

  removeSceneFromDay(sceneId, dayId) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId ? { ...d, sceneIds: d.sceneIds.filter((id) => id !== sceneId) } : d
      ),
      scenes: s.scenes.map((sc) =>
        sc.id === sceneId ? { ...sc, status: "pending" } : sc
      ),
    }));

    const dragId = dragSceneIdMap[`${dayId}:${sceneId}`];
    if (dragId) {
      apiClient.delete(DJANGO_STRIPBOARD.dragSceneDelete(dragId)).catch(() => {});
      delete dragSceneIdMap[`${dayId}:${sceneId}`];
    }
  },

  toggleCallSheetBlock(dayId, blockId) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId
          ? {
              ...d,
              callSheetBlocks: d.callSheetBlocks.map((b) =>
                b.id === blockId ? { ...b, enabled: !b.enabled } : b
              ),
            }
          : d
      ),
    }));
  },

  updateDayLocation(dayId, location, address) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId ? { ...d, location, locationAddress: address } : d
      ),
    }));
  },

  updateDayNotes(dayId, notes) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId ? { ...d, generalNotes: notes } : d
      ),
    }));
  },

  updateDayStatus(dayId, status) {
    set((s) => ({
      shootingDays: s.shootingDays.map((d) =>
        d.id === dayId ? { ...d, status } : d
      ),
    }));

    const apiBoardId = boardIdMap[dayId] ?? dayId;
    apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
      id: apiBoardId,
      status: status.toLowerCase().replace(" ", "_"),
    }).catch(() => {});
  },

  async publishCallSheet(boardId, payload) {
    const fd = new FormData();
    fd.append(`stripboards[0][id]`, boardId);
    Object.entries(payload).forEach(([k, v]) => {
      if (typeof v === "string") fd.append(`stripboards[0][${k}]`, v);
    });
    try {
      await apiClient.post(DJANGO_STRIPBOARD.preview(), fd);
    } catch {
      // non-fatal
    }
  },

  async fetchScheduledDays(movieId) {
    set({ loading: true });
    try {
      // Use timeline ID if we have it (backend needs ?timeline=), fall back to movie
      const { useScheduleStore } = await import("@/store/useScheduleStore");
      const timelineId = useScheduleStore.getState().activeTimelineId;
      const params = timelineId ? { timeline: timelineId } : { movie: movieId };
      const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDays(), { params });
      const data: any[] = res?.data?.results ?? res?.results ?? (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
      const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const scheduledDays: ShootingDayPageData[] = data.map((d: any) => {
        const date = d.date ?? d.shoot_date ?? "";
        const weekday = date ? DAYS_OF_WEEK[new Date(date).getDay()] : "";
        const dayNum = d.day_number ?? d.dayNum ?? 1;
        const rawStatus = (d.status ?? "planned") as string;
        const status: ShootingDayPageData["status"] =
          rawStatus.toLowerCase() === "completed" ? "Completed"
          : rawStatus.toLowerCase().includes("progress") ? "In Progress"
          : "Planned";
        return {
          id: String(d.id),
          dayNum,
          dayCode: `D${dayNum}`,
          date,
          weekday,
          scenes: (d.scenes ?? []).map((s: any) => ({
            num: String(s.scene_number ?? s.num ?? ""),
            dn: s.day_night ?? s.dn ?? "Day",
            ie: s.int_ext ?? s.ie ?? "INT",
            desc: s.description ?? s.desc ?? "",
            pages: s.pages ?? "",
          })),
          castCount: d.cast_count ?? d.castCount ?? 0,
          extras: d.extras ?? undefined,
          locations: d.locations ?? (d.location ? [d.location] : []),
          status,
          callSheet: {
            type: d.call_sheet_type ?? "Regular",
            start: d.call_sheet_start ?? "7am",
            end: d.call_sheet_end ?? "7pm",
          },
        };
      });
      set({ scheduledDays, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  async fetchBreakdownScenes(screenplayId) {
    try {
      const res: any = await apiClient.get(DJANGO_STRIPBOARD.breakdownListing(), { params: { screenplay: screenplayId } });
      const data: any[] = res?.data ?? res?.results ?? (Array.isArray(res) ? res : []);
      const scenes: StripScene[] = data.map((s: any) => ({
        id: String(s.id),
        sceneNumber: s.scene_number ?? s.sceneNumber ?? 0,
        slugLine: s.slug_line ?? s.slugLine ?? s.scene_heading ?? "",
        description: s.description ?? s.action ?? "",
        tags: [s.int_ext ?? "INT", s.day_night ?? "DAY"].filter(Boolean),
        pages: s.pages ?? s.page_count ?? "",
        cast: (s.cast ?? []).map((c: any) => String(c.id ?? c)),
        status: "pending" as const,
      }));
      if (scenes.length) set({ scenes, hasBoard: true });
    } catch {
      // keep existing scenes
    }
  },
}));

// Sample scenes for demo / blank board
export const SAMPLE_SCENES: StripScene[] = [
  { id: uuid(), sceneNumber: 21, slugLine: "DESERT HWY – EXT",       description: "Action sequence awaiting schedule #21", tags: ["EXT","DAY"],   pages: "1/8", cast: ["1","2"], status: "pending" },
  { id: uuid(), sceneNumber: 22, slugLine: "CYBERDYNE – INT",         description: "Action sequence awaiting schedule #22", tags: ["INT","DAY"],   pages: "2/8", cast: ["1","2"], status: "pending" },
  { id: uuid(), sceneNumber: 23, slugLine: "STEEL MILL – EXT",        description: "Action sequence awaiting schedule #23", tags: ["INT","NIGHT"], pages: "3/8", cast: ["1","2"], status: "pending" },
  { id: uuid(), sceneNumber: 24, slugLine: "DINER – EXT",             description: "Action sequence awaiting schedule #24", tags: ["EXT","NIGHT"], pages: "1/8", cast: ["1"],     status: "pending" },
  { id: uuid(), sceneNumber: 25, slugLine: "CITY PARK – EXT",         description: "Action sequence awaiting schedule #25", tags: ["EXT","DAY"],   pages: "1/8", cast: ["2"],     status: "pending" },
  { id: uuid(), sceneNumber: 26, slugLine: "HOSPITAL – INT",          description: "Action sequence awaiting schedule #26", tags: ["INT","DAY"],   pages: "1/8", cast: ["1","3"], status: "pending" },
  { id: uuid(), sceneNumber: 27, slugLine: "BUNKER – EXT",            description: "Action sequence awaiting schedule #27", tags: ["EXT","DAY"],   pages: "2/8", cast: ["2","3"], status: "pending" },
  { id: uuid(), sceneNumber: 28, slugLine: "FREEWAY – INT",           description: "Action sequence awaiting schedule #28", tags: ["INT","NIGHT"], pages: "1/8", cast: ["1"],     status: "pending" },
];
