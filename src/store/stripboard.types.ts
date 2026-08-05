export interface ApiCallSheet {
  id: string;
  name: string;
  code?: string;
  from_time: string;
  to_time: string;
}

export interface BreakdownScene {
  id: string;
  scene_number: number;
  scene_label: string;
  description: string;
  pages: string;
  shoot_locations: any[];
  shoot_location?: {
    id?: string;
    name?: string | null;
    set_name?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    pincode?: string | null;
    google_map_url?: string | null;
    icon?: string | null;
  } | null;
  setting: string;
  location: string;
  elements_count?: number;
  notes: string | null;
  characters?: string[];
  preview?: {
    heading?: string;
    characters?: string[];
    nodes?: any[];
  };
  is_present?: boolean;
  status: string;
  scene_heading?: string;
  time_of_day?: string;
  scene_description?: string;
  is_completed?: boolean;
  is_cancelled?: boolean;
  cancellation_type?: "scene" | "day" | string | null;
  shooting_day?: number | null;
  total_shooting_days?: number | null;
  shooting_days?: string | null;
}

export interface StripboardScenePlacement {
  id: string;
  breakdown: BreakdownScene;
  call_sheet?: ApiCallSheet | string | null;
}

export interface StripboardDay {
  id: string;
  day: number;
  day_progress: string;
  date: string;
  status: string;
  call_sheets: ApiCallSheet[];
  scenes: StripboardScenePlacement[];
  /** Total shoot days for the movie as of this day, per the backend — not this board's own day count. */
  total_days?: number;
}

export interface StripboardEventDetails {
  id: string;
  name: string;
}

export interface StripboardMaster {
  id: string;
  name?: string;
  event: string;
  event_details?: StripboardEventDetails | null;
  timelineId?: string;
  movie: string | null;
  stripboard: StripboardDay[];
  is_published: boolean;
}

export interface ScreenplayItem {
  id: string;
  title?: string;
  name?: string;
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
  status: "Completed" | "In Progress" | "Planned" | "Cancelled";
  callSheet: { type: string; start: string; end: string };
  casts: { name: string; character: string; pickupTime?: string; onsetTime?: string }[];
  crews: { name: string; role: string; dept: string; pickupTime?: string; onsetTime?: string }[];
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function stripboardDayToPageData(d: StripboardDay): ShootingDayPageData {
  const weekday = d.date ? DAYS_OF_WEEK[new Date(d.date).getDay()] : "";
  const rawStatus = (d.status ?? "planned").toLowerCase();
  const status: ShootingDayPageData["status"] =
    rawStatus === "completed" ? "Completed"
    : rawStatus.includes("progress") ? "In Progress"
    : rawStatus === "cancelled" ? "Cancelled"
    : "Planned";
  const cs = d.call_sheets[0];
  const locations = Array.from(
    new Set(d.scenes.map((s) => s.breakdown?.shoot_locations).flat().filter(Boolean) as string[])
  );
  return {
    id: d.id,
    dayNum: d.day,
    dayCode: `D${d.day}`,
    date: d.date,
    weekday,
    scenes: d.scenes.map((s) => {
      const label = s.breakdown?.scene_label ?? "";
      const isExt = /\bEXT\b/i.test(label);
      const isNight = /\bNIGHT\b/i.test(label);
      return {
        num: String(s.breakdown?.scene_number ?? ""),
        dn: isNight ? "Night" : "Day",
        ie: isExt ? "EXT" : "INT",
        desc: s.breakdown?.description || s.breakdown?.scene_label || "",
        pages: s.breakdown?.pages ?? "",
      };
    }),
    castCount: 0,
    extras: undefined,
    locations,
    status,
    callSheet: {
      type: cs?.name ?? "",
      start: cs?.from_time?.slice(0, 5) ?? "",
      end: cs?.to_time?.slice(0, 5) ?? "",
    },
    casts: [],
    crews: [],
  };
}

// ── Board-creation helper types ────────────────────────────────────────────────

export interface BoardInput {
  id?: string;
  day: number;
  date: string;
  call_sheets: { call_sheet: string }[];
}

// ── Call sheet form cache (persisted per day) ──────────────────────────────────

export interface CallSheetCastRow {
  id: string;
  castId?: string | null;
  character: string;
  artist: string;
  pickup: string;
  onSet: string;
  source?: string;
  image:string
}

export interface CallSheetCrewRow {
  id: string;
  elementId?: string;
  crewId?: string | null;
  dept: string;
  role: string;
  name: string;
  pickup: string;
  onSet: string;
  source?: string;
}

export interface CallSheetFormData {
  location: string;
  locationDetail: string;
  locationLink?: string;
  generalCall: string;
  readyToShoot: string;
  lunchStart: string;
  lunchEnd: string;
  estWrap: string;
  castRows: CallSheetCastRow[];
  crewRows: CallSheetCrewRow[];
  generalNotes: string;
  deptNotes: Record<string, string>;
  customDepts?: string[];
  directorName?: string;
  producerName?: string;
}

// ── Store interface ────────────────────────────────────────────────────────────

export interface StripBoardStore {
  callSheets: ApiCallSheet[];
  stripboardMasters: StripboardMaster[];
  activeStripboardId: string | null;
  breakdownScenes: BreakdownScene[];
  screenplays: ScreenplayItem[];

  callSheetForms: Record<string, CallSheetFormData>;
  sceneCallSheetMap: Record<string, string>;
  placedSceneMap: Record<string, boolean>;
  dayDateMap: Record<string, string>;
  customCallSheetMap: Record<string, ApiCallSheet[]>;
  daySelectedApiCallSheetMap: Record<string, string[]>;
  daySelectedCustomCallSheetMap: Record<string, string[]>;

  scheduledDays: ShootingDayPageData[];
  timelineShootingDays: StripboardDay[];
  timelineShootingDaysLoading: boolean;

  loading: boolean;
  scenesLoading: boolean;
  error: string | null;
  hasBoard: boolean;
  alreadyPublished: boolean;
  currentMovieId: string | null;

  saveCallSheetForm: (dayId: string, data: CallSheetFormData) => void;
  toggleCallSheetOnDay: (dayId: string, sheet: ApiCallSheet) => Promise<boolean>;
  fetchScheduledDays: (movieId: string, timelineId?: string) => Promise<void>;
  fetchShootingDaysByTimeline: (timelineId: string) => Promise<void>;
  fetchCallSheets: (force?: boolean) => Promise<void>;
  resetMasterBreakdowns: (
  stripboardMasterId: string,
  screenplayId: string
  ) => Promise<boolean>;
  fetchStripboards: (movieId: string, force?: boolean) => Promise<void>;
  fetchStripboardDetail: (id: string) => Promise<void>;
  fetchScreenplays: (movieId: string) => Promise<void>;
  fetchBreakdownScenes: (screenplayId: string, stripboardMasterId?: string) => Promise<void>;
  createStripboard: (eventId: string, boards: BoardInput[], name?: string) => Promise<string | null>;
  addDay: (stripboardMasterId: string, boards: BoardInput[]) => Promise<void>;
  dragScene: (
    breakdownId: string,
    stripBoardDayId: string,
    order: number,
    sceneData?: BreakdownScene,
  ) => Promise<boolean>;
  removeScene: (placementId: string, sceneId: string, dayId: string) => Promise<void>;
  switchSceneCallSheet: (placementId: string, dayId: string, callSheetId: string) => Promise<boolean>;
  updateShootingDay: (dayId: string, payload: {
    shoot_date?: string; date?: string; status?: string;
    locations?: { location_name: string; full_addres?: string; maplink?: string }[];
    call_sheets?: string[]; scene?: string[];
  }) => Promise<boolean>;
  saveLocation: (dayId: string, data: { location_name: string; full_addres?: string; maplink?: string }) => Promise<boolean>;
  clearLocation: (dayId: string) => Promise<boolean>;
  publishDay: (dayId: string) => Promise<boolean>;
  publishStripboard: (stripboardMasterId: string, payload?: any[]) => Promise<boolean>;
  setActiveStripboard: (id: string) => void;
  deleteStripboard: (masterId: string) => Promise<boolean>;
  deleteDay: (masterId: string, dayId: string) => Promise<boolean>;
  reset: () => void;
}