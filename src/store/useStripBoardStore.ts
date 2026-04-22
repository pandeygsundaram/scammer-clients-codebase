import { create } from "zustand";
import { v4 as uuid } from "uuid";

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

interface StripBoardStore {
  events: StripBoardEvent[];
  activeEventId: string | null;
  scenes: StripScene[];
  shootingDays: ShootingDay[];
  hasBoard: boolean;

  initBoard: (scenes?: StripScene[]) => void;
  addEvent: (name: string, phase: string, category: string) => void;
  setActiveEvent: (id: string) => void;

  addShootingDay: (date: string) => void;
  dropSceneToDay: (sceneId: string, dayId: string) => void;
  removeSceneFromDay: (sceneId: string, dayId: string) => void;
  toggleCallSheetBlock: (dayId: string, blockId: string) => void;
  updateDayLocation: (dayId: string, location: string, address: string) => void;
  updateDayNotes: (dayId: string, notes: string) => void;
  updateDayStatus: (dayId: string, status: ShootingDay["status"]) => void;
}

export const useStripBoardStore = create<StripBoardStore>((set, get) => ({
  events: [],
  activeEventId: null,
  scenes: [],
  shootingDays: [],
  hasBoard: false,

  initBoard(scenes = []) {
    set({ hasBoard: true, scenes });
  },

  addEvent(name, phase, category) {
    const id = uuid();
    set((s) => ({
      events: [...s.events, { id, name, phase, category }],
      activeEventId: s.activeEventId ?? id,
    }));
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
