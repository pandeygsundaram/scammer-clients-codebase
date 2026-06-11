import { create } from "zustand";
import { persist } from "zustand/middleware";
import apiClient from "@/lib/api-client";
import {
  DJANGO_BASE,
  DJANGO_BREAKDOWN,
  DJANGO_SCREENPLAY,
  DJANGO_STRIPBOARD,
  DJANGO_SCHEDULE,
} from "@/lib/apiRoutes";

const stripboardDetailRequests = new Map<string, Promise<void>>();

// ── API types ──────────────────────────────────────────────────────────────────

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
  shoot_location: string | null;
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
  // Set to true when this scene is placed in a day (returned by API)
  is_present?: boolean;
}

export interface StripboardScenePlacement {
  id: string;          // placement ID (drag-scene id) — used for DELETE
  breakdown: BreakdownScene;
  call_sheet?: ApiCallSheet | string | null;
}

export interface StripboardDay {
  id: string;
  day: number;
  day_progress: string;
  date: string;        // YYYY-MM-DD
  status?: string;     // "completed" | "pending" etc.
  call_sheets: ApiCallSheet[];
  scenes: StripboardScenePlacement[];
}

export interface StripboardMaster {
  id: string;
  name?: string;
  event: string;       // schedule event ID
  timelineId?: string; // resolved from event.phase.timeline
  movie: string | null;
  stripboard: StripboardDay[];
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
  status: "Completed" | "In Progress" | "Planned";
  callSheet: { type: string; start: string; end: string };
  casts: { name: string; character: string; pickupTime?: string; onsetTime?: string }[];
  crews: { name: string; role: string; dept: string; pickupTime?: string; onsetTime?: string }[];
}

// ── Convert StripboardDay → ShootingDayPageData ───────────────────────────────

const DAYS_OF_WEEK = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export function stripboardDayToPageData(d: StripboardDay): ShootingDayPageData {
  const weekday = d.date ? DAYS_OF_WEEK[new Date(d.date).getDay()] : "";
  const rawStatus = (d.status ?? "planned").toLowerCase();
  const status: ShootingDayPageData["status"] =
    rawStatus === "completed" ? "Completed"
    : rawStatus.includes("progress") ? "In Progress"
    : "Planned";
  const cs = d.call_sheets[0];
  const locations = Array.from(
    new Set(d.scenes.map((s) => s.breakdown?.shoot_location).filter(Boolean) as string[])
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

export interface CallSheetCastRow { id: string; character: string; artist: string; pickup: string; onSet: string; }
export interface CallSheetCrewRow { id: string; dept: string; role: string; name: string; pickup: string; onSet: string; }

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

interface StripBoardStore {
  // Remote data
  callSheets: ApiCallSheet[];
  stripboardMasters: StripboardMaster[];
  activeStripboardId: string | null;
  breakdownScenes: BreakdownScene[];
  screenplays: ScreenplayItem[];

  // Cached call sheet form data, keyed by day ID
  callSheetForms: Record<string, CallSheetFormData>;
  sceneCallSheetMap: Record<string, string>;
  placedSceneMap: Record<string, boolean>;
  dayDateMap: Record<string, string>;
  customCallSheetMap: Record<string, ApiCallSheet[]>;
  daySelectedApiCallSheetMap: Record<string, string[]>;
  daySelectedCustomCallSheetMap: Record<string, string[]>;

  // Shooting days page data
  scheduledDays: ShootingDayPageData[];

  // Shooting days fetched by timeline selector
  timelineShootingDays: StripboardDay[];
  timelineShootingDaysLoading: boolean;

  // UI state
  loading: boolean;
  scenesLoading: boolean;
  error: string | null;
  hasBoard: boolean;           // true once a board exists for this movie
  currentMovieId: string | null;

  // ── Actions ──
  saveCallSheetForm: (dayId: string, data: CallSheetFormData) => void;
  addCustomCallSheetToDay: (dayId: string, sheet: Omit<ApiCallSheet, "id">) => void;
  toggleCallSheetOnDay: (dayId: string, sheet: ApiCallSheet) => Promise<boolean>;
  fetchScheduledDays: (movieId: string, timelineId?: string) => Promise<void>;
  fetchShootingDaysByTimeline: (timelineId: string) => Promise<void>;
  fetchCallSheets: () => Promise<void>;
  fetchStripboards: (movieId: string) => Promise<void>;
  fetchStripboardDetail: (id: string) => Promise<void>;
  fetchScreenplays: (movieId: string) => Promise<void>;
  fetchBreakdownScenes: (screenplayId: string, stripboardMasterId?: string) => Promise<void>;
  createStripboard: (eventId: string, boards: BoardInput[], name?: string) => Promise<string | null>;
  addDay: (stripboardMasterId: string, boards: BoardInput[]) => Promise<void>;
  dragScene: (breakdownId: string, stripBoardDayId: string, order: number, sceneData?: BreakdownScene) => Promise<void>;
  removeScene: (placementId: string, sceneId: string, dayId: string) => Promise<void>;
  switchSceneCallSheet: (placementId: string, dayId: string, callSheetId: string) => Promise<boolean>;
  updateShootingDay: (dayId: string, payload: { shoot_date?: string; date?: string; status?: string; locations?: { location_name: string; full_addres?: string; maplink?: string }[]; call_sheets?: string[]; scene?: string[] }) => Promise<boolean>;
  saveLocation: (dayId: string, data: { location_name: string; full_addres?: string; maplink?: string }) => Promise<boolean>;
  clearLocation: (dayId: string) => Promise<boolean>;
  publishDay: (dayId: string) => Promise<boolean>;
  publishStripboard: (stripboardMasterId: string, payload?: any[]) => Promise<boolean>;
  setActiveStripboard: (id: string) => void;
  deleteStripboard: (masterId: string) => Promise<boolean>;
  reset: () => void;
}

// ── Parsers ────────────────────────────────────────────────────────────────────

function normalizeBreakdownListingItem(raw: any): any {
  if (!raw || typeof raw !== "object") return raw;

  const nested =
    raw.breakdown_details ??
    raw.breakdown_detail ??
    raw.breakdown_data ??
    (raw.breakdown && typeof raw.breakdown === "object" ? raw.breakdown : null);

  if (nested && typeof nested === "object") {
    return {
      ...nested,
      ...raw,
      id: raw.id ?? nested.id,
      scene_number: raw.scene_number ?? nested.scene_number,
      scene_label: raw.scene_label ?? nested.scene_label ?? nested.scene_heading,
      description: raw.description ?? nested.description ?? nested.scene_description,
      pages: raw.pages ?? nested.pages,
      time_of_day: raw.time_of_day ?? nested.time_of_day ?? raw.day_night ?? nested.day_night,
      shoot_location: raw.shoot_location ?? nested.shoot_location,
      scene_description: raw.scene_description ?? nested.scene_description,
    };
  }

  return raw;
}

function shootLocationName(value: any): string | null {
  if (!value) return null;
  if (typeof value === "object") {
    return value.name ?? value.set_name ?? value.location_name ?? null;
  }
  if (typeof value === "string" && value.trim()) return value.trim();
  return null;
}

function parseBreakdownSetting(source: any): string {
  const value = source?.time_of_day ?? source?.day_night ?? source?.dayNight;
  if (value == null || value === "") return "-";
  return String(value).trim() || "-";
}

function parseBreakdownLocation(source: any): string {
  return (
    shootLocationName(source?.shoot_location) ||
    (typeof source?.scene_description === "string" ? source.scene_description.trim() : "") ||
    (typeof source?.scene_heading === "string" ? source.scene_heading.trim() : "") ||
    (typeof source?.description === "string" ? source.description.trim() : "") ||
    "-"
  );
}

function mergeBreakdownField(incoming?: string, existing?: string): string {
  const pick = (value?: string) => (value && value !== "-" ? value : undefined);
  return pick(incoming) ?? pick(existing) ?? incoming ?? existing ?? "-";
}

function extractBreakdownListing(res: any): any[] {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.results)) return res.results;
  if (Array.isArray(res?.data?.results)) return res.data.results;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return asApiList(res);
}

export async function fetchBreakdownListingRaw(
  screenplayId: string,
  stripboardMasterId?: string
): Promise<any[]> {
  const stripboardParams: Record<string, string> = { screenplay: screenplayId };
  if (stripboardMasterId) stripboardParams.stripboard_master = stripboardMasterId;

  const stripboardUrls = [
    DJANGO_STRIPBOARD.breakdownListing(),
    `${DJANGO_BASE}/api/stripboard/breakdown-listinig/`,
  ];

  for (const url of stripboardUrls) {
    try {
      const res = await apiClient.get(url, { params: stripboardParams });
      const list = extractBreakdownListing(res);
      if (list.length > 0) return list;
    } catch {
      // Stripboard listing may not be deployed — fall through to breakdown API.
    }
  }

  const breakdownUrls = [
    DJANGO_BREAKDOWN.byScreenplay(screenplayId),
    DJANGO_BREAKDOWN.byScreenplayV2(screenplayId),
  ];

  for (const url of breakdownUrls) {
    try {
      const res = await apiClient.get(url);
      return extractBreakdownListing(res);
    } catch {
      // try next source
    }
  }

  return [];
}

export function parseBreakdownScene(s: any): BreakdownScene {
  if (typeof s === "string") {
    return {
      id: s,
      scene_number: 0,
      scene_label: "",
      description: "",
      pages: "",
      shoot_location: null,
      setting: "-",
      location: "-",
      elements_count: 0,
      notes: null,
      characters: [],
      preview: undefined,
      is_present: true,
    };
  }

  const source = normalizeBreakdownListingItem(s);

  return {
    id: String(source.id),
    scene_number: source.scene_number ?? 0,
    scene_label: source.scene_label ?? source.scene_heading ?? source.description ?? "",
    description: source.description ?? "",
    pages: source.pages ?? "",
    shoot_location: shootLocationName(source.shoot_location),
    setting: parseBreakdownSetting(source),
    location: parseBreakdownLocation(source),
    elements_count: source.elements_count ?? 0,
    notes: source.notes ?? null,
    characters: source.characters ?? source.preview?.characters ?? [],
    preview: source.preview,
    is_present: source.is_present ?? false,
  };
}

function parseSceneCallSheet(value: any): ApiCallSheet | string | null {
  const raw =
    value?.call_sheet ??
    value?.callSheet ??
    value?.callsheet ??
    value?.call_sheet_id ??
    value?.callSheetId ??
    value?.breakdown?.call_sheet ??
    value?.breakdown?.callSheet ??
    value?.breakdown?.callsheet ??
    value?.breakdown?.call_sheet_id ??
    null;

  if (raw && typeof raw === "object" && "id" in raw) {
    return {
      id: String(raw.id),
      name: raw.name ?? "",
      code: raw.code,
      from_time: raw.from_time ?? "",
      to_time: raw.to_time ?? "",
    };
  }

  return raw ? String(raw) : null;
}

function normalizeStripboardDayStatus(value: any): string | undefined {
  const raw = String(value ?? "").trim().toLowerCase();
  if (!raw) return undefined;
  if (["completed", "complete", "published", "publish"].includes(raw)) return "completed";
  return raw;
}

function parseDayCallSheet(cs: any): ApiCallSheet {
  const nested =
    cs?.call_sheet && typeof cs.call_sheet === "object" ? cs.call_sheet : null;
  const id = nested?.id ?? cs?.call_sheet ?? cs?.call_sheet_id ?? cs?.id;
  return {
    id: String(id),
    name: nested?.name ?? cs?.name ?? "",
    code: nested?.code ?? cs?.code,
    from_time: nested?.from_time ?? cs?.from_time ?? "",
    to_time: nested?.to_time ?? cs?.to_time ?? "",
  };
}

type ShootingDayUpdatePayload = {
  shoot_date?: string;
  date?: string;
  status?: string;
  locations?: { location_name: string; full_addres?: string; maplink?: string }[];
  call_sheets?: string[];
  scene?: string[];
};

function toApiCallSheetRefs(ids: string[]) {
  return ids.map((id) => ({ call_sheet: id }));
}

function toApiBreakdownRefs(ids: string[]) {
  return ids.map((id) => ({ breakdown: id }));
}

function dayBreakdownIds(day: StripboardDay | undefined) {
  return (day?.scenes ?? [])
    .map((placement) => placement.breakdown?.id)
    .filter((id): id is string => Boolean(id));
}

function buildShootingDayApiPayload(
  day: StripboardDay | undefined,
  payload: ShootingDayUpdatePayload
): Record<string, unknown> {
  const apiPayload: Record<string, unknown> = {};
  const nextDate = payload.shoot_date ?? payload.date;

  if (nextDate) {
    apiPayload.shoot_date = nextDate;
    apiPayload.date = nextDate;
  }
  if (payload.status) {
    apiPayload.status = payload.status;
  }
  if (payload.locations) {
    apiPayload.locations = payload.locations;
  }
  if (payload.call_sheets) {
    apiPayload.call_sheets = toApiCallSheetRefs(payload.call_sheets);
  }

  const breakdownIds = payload.scene ?? dayBreakdownIds(day);
  if (payload.call_sheets || breakdownIds.length > 0) {
    apiPayload.breakdown = toApiBreakdownRefs(breakdownIds);
    if (breakdownIds.length > 0) {
      apiPayload.scene = breakdownIds;
    }
  }

  return apiPayload;
}

function formatApiErrorDetail(error: any) {
  const detail = error?.response?.data ?? error?.data;
  if (!detail) return error?.message ?? "Unknown error";
  try {
    return JSON.stringify(detail);
  } catch {
    return String(detail);
  }
}

function parseStripboardDay(d: any): StripboardDay {
  const status = normalizeStripboardDayStatus(d.status ?? d.day_progress ?? d.progress);
  return {
    id: String(d.id),
    day: d.day ?? 0,
    day_progress: d.day_progress ?? status ?? "",
    date: d.shoot_date ?? d.shootDate ?? d.date ?? "",
    status,
    call_sheets: (d.call_sheets ?? []).map(parseDayCallSheet),
    scenes: (d.scenes ?? []).map((sc: any) => {
      const breakdownSource =
        sc.breakdown_details ??
        sc.breakdown_detail ??
        sc.breakdown_data ??
        sc.breakdown ??
        sc.scene ??
        sc;
      return {
        id: String(sc.id),
        breakdown: parseBreakdownScene(breakdownSource),
        call_sheet: parseSceneCallSheet(sc),
      };
    }),
  };
}

function asApiList(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.results)) return value.results;
  if (Array.isArray(value?.revisions)) return value.revisions;
  if (Array.isArray(value?.versions)) return value.versions;
  if (Array.isArray(value?.data?.results)) return value.data.results;
  if (Array.isArray(value?.data?.revisions)) return value.data.revisions;
  if (Array.isArray(value?.data?.versions)) return value.data.versions;
  return [];
}

function parseStripboardMaster(m: any): StripboardMaster {
  const stripboard =
    m.stripboard ??
    m.stripboards ??
    m.shooting_days ??
    m.shootingDays ??
    m.days ??
    m.boards ??
    m.data?.stripboard ??
    m.data?.stripboards ??
    [];
  const stripboardDays = Array.isArray(stripboard) ? stripboard : [];

  return {
    id: String(m.id),
    name: m.name ?? undefined,
    event: String(m.event),
    movie: m.movie ?? null,
    stripboard: stripboardDays.map(parseStripboardDay),
  };
}

function normalizeSceneLabel(value: string | undefined | null): string {
  return String(value ?? "").trim().toLowerCase();
}

function placedSceneKeysFromMasters(masters: StripboardMaster[]) {
  const ids = new Set<string>();
  const sceneNumbers = new Set<string>();
  const labels = new Set<string>();

  masters.forEach((master) => {
    master.stripboard.forEach((day) => {
      day.scenes.forEach((scene) => {
        const breakdown = scene.breakdown;
        if (!breakdown) return;

        if (breakdown.id) ids.add(String(breakdown.id));
        if (breakdown.scene_number) sceneNumbers.add(String(breakdown.scene_number));

        const label = normalizeSceneLabel(breakdown.scene_label);
        if (label) labels.add(label);
      });
    });
  });

  return { ids, sceneNumbers, labels };
}

function placedBreakdownIdsFromMasters(masters: StripboardMaster[]): Set<string> {
  return placedSceneKeysFromMasters(masters).ids;
}

function sceneIsPlaced(
  scene: BreakdownScene,
  placedKeys: ReturnType<typeof placedSceneKeysFromMasters>,
  placedSceneMap: Record<string, boolean>
): boolean {
  const sceneNumber = scene.scene_number ? String(scene.scene_number) : "";
  const sceneLabel = normalizeSceneLabel(scene.scene_label);

  return (
    placedSceneMap[scene.id] === true ||
    placedKeys.ids.has(scene.id) ||
    (sceneNumber !== "" && placedKeys.sceneNumbers.has(sceneNumber)) ||
    (sceneLabel !== "" && placedKeys.labels.has(sceneLabel)) ||
    scene.is_present === true
  );
}

function applyPlacedStatus(
  scenes: BreakdownScene[],
  masters: StripboardMaster[],
  placedSceneMap: Record<string, boolean> = {}
): BreakdownScene[] {
  const placedKeys = placedSceneKeysFromMasters(masters);
  return scenes.map((scene) => ({
    ...scene,
    is_present: sceneIsPlaced(scene, placedKeys, placedSceneMap),
  }));
}

function mergeBreakdownScenes(scenes: BreakdownScene[]): BreakdownScene[] {
  const byId = new Map<string, BreakdownScene>();

  scenes.forEach((scene) => {
    const existing = byId.get(scene.id);
    if (!existing) {
      byId.set(scene.id, scene);
      return;
    }

    byId.set(scene.id, {
      ...existing,
      ...scene,
      scene_number: scene.scene_number || existing.scene_number,
      scene_label: scene.scene_label || existing.scene_label,
      description: scene.description || existing.description,
      pages: scene.pages || existing.pages,
      shoot_location: scene.shoot_location ?? existing.shoot_location,
      setting: mergeBreakdownField(scene.setting, existing.setting),
      location: mergeBreakdownField(scene.location, existing.location),
      elements_count: scene.elements_count ?? existing.elements_count,
      notes: scene.notes ?? existing.notes,
      characters: scene.characters?.length ? scene.characters : existing.characters,
      preview: scene.preview ?? existing.preview,
      is_present: existing.is_present === true || scene.is_present === true,
    });
  });

  return Array.from(byId.values()).sort((a, b) => {
    if (a.scene_number !== b.scene_number) return a.scene_number - b.scene_number;
    return a.scene_label.localeCompare(b.scene_label);
  });
}

function breakdownScenesFromMasters(masters: StripboardMaster[]): BreakdownScene[] {
  return masters.flatMap((master) =>
    master.stripboard.flatMap((day) =>
      day.scenes
        .map((scene) => scene.breakdown)
        .filter(Boolean)
        .map((scene) => ({ ...scene, is_present: true }))
    )
  );
}

function applyStoredDayDatesToMaster(
  master: StripboardMaster,
  dayDateMap: Record<string, string>
): StripboardMaster {
  return {
    ...master,
    stripboard: master.stripboard.map((day) => ({
      ...day,
      date: dayDateMap[day.id] ?? day.date,
    })),
  };
}

function mergeCallSheets(baseSheets: ApiCallSheet[], customSheets: ApiCallSheet[] = []): ApiCallSheet[] {
  const byId = new Map<string, ApiCallSheet>();
  [...baseSheets, ...customSheets].forEach((sheet) => {
    if (sheet?.id) byId.set(sheet.id, sheet);
  });
  return Array.from(byId.values());
}

function isCustomCallSheetId(id: string) {
  return id.startsWith("custom-");
}

function findStripboardDay(state: StripBoardStore, dayId: string): StripboardDay | undefined {
  const fromMaster = state.stripboardMasters
    .find((master) => master.id === state.activeStripboardId)
    ?.stripboard.find((day) => day.id === dayId);
  return fromMaster ?? state.timelineShootingDays.find((day) => day.id === dayId);
}

function applyDayCallSheets(state: StripBoardStore, dayId: string, callSheets: ApiCallSheet[]) {
  const updateDay = (day: StripboardDay): StripboardDay =>
    day.id === dayId ? { ...day, call_sheets: callSheets } : day;

  return {
    stripboardMasters: state.stripboardMasters.map((master) =>
      master.id === state.activeStripboardId
        ? { ...master, stripboard: master.stripboard.map(updateDay) }
        : master
    ),
    timelineShootingDays: state.timelineShootingDays.map(updateDay),
  };
}

function selectedCustomCallSheetsForDay(
  dayId: string,
  customCallSheetMap: Record<string, ApiCallSheet[]>,
  daySelectedCustomCallSheetMap: Record<string, string[]>
): ApiCallSheet[] {
  const selectedIds = new Set(daySelectedCustomCallSheetMap[dayId] ?? []);
  return (customCallSheetMap[dayId] ?? []).filter((sheet) => selectedIds.has(sheet.id));
}

function resolveApiCallSheetsForDay(
  day: StripboardDay,
  callSheetsCatalog: ApiCallSheet[],
  daySelectedApiCallSheetMap: Record<string, string[]>
): ApiCallSheet[] {
  if (day.id in daySelectedApiCallSheetMap) {
    return (daySelectedApiCallSheetMap[day.id] ?? [])
      .map((id) => {
        const fromCatalog = callSheetsCatalog.find((sheet) => sheet.id === id);
        if (fromCatalog) return fromCatalog;
        return (day.call_sheets ?? []).find((sheet) => sheet.id === id);
      })
      .filter((sheet): sheet is ApiCallSheet => Boolean(sheet));
  }

  return (day.call_sheets ?? []).filter((sheet) => !isCustomCallSheetId(sheet.id));
}

function applyPersistedCallSheetsToDay(
  day: StripboardDay,
  callSheetsCatalog: ApiCallSheet[],
  daySelectedApiCallSheetMap: Record<string, string[]>,
  customCallSheetMap: Record<string, ApiCallSheet[]>,
  daySelectedCustomCallSheetMap: Record<string, string[]>
): StripboardDay {
  const apiSheets = resolveApiCallSheetsForDay(day, callSheetsCatalog, daySelectedApiCallSheetMap);
  const customSheets = selectedCustomCallSheetsForDay(
    day.id,
    customCallSheetMap,
    daySelectedCustomCallSheetMap
  );
  return {
    ...day,
    call_sheets: mergeCallSheets(apiSheets, customSheets),
  };
}

function seedApiCallSheetMapFromDays(
  days: StripboardDay[],
  existingMap: Record<string, string[]>
): Record<string, string[]> {
  const next = { ...existingMap };
  days.forEach((day) => {
    if (next[day.id]) return;
    const apiIds = (day.call_sheets ?? [])
      .filter((sheet) => !isCustomCallSheetId(sheet.id))
      .map((sheet) => sheet.id);
    if (apiIds.length > 0) next[day.id] = apiIds;
  });
  return next;
}

function applyPersistedCallSheetsToMaster(
  master: StripboardMaster,
  callSheetsCatalog: ApiCallSheet[],
  daySelectedApiCallSheetMap: Record<string, string[]>,
  customCallSheetMap: Record<string, ApiCallSheet[]>,
  daySelectedCustomCallSheetMap: Record<string, string[]>
): StripboardMaster {
  return {
    ...master,
    stripboard: master.stripboard.map((day) =>
      applyPersistedCallSheetsToDay(
        day,
        callSheetsCatalog,
        daySelectedApiCallSheetMap,
        customCallSheetMap,
        daySelectedCustomCallSheetMap
      )
    ),
  };
}

function applyStoredDayDatesToDays(
  days: StripboardDay[],
  dayDateMap: Record<string, string>
): StripboardDay[] {
  return days.map((day) => ({
    ...day,
    date: dayDateMap[day.id] ?? day.date,
  }));
}

function applyPersistedCallSheetsToDays(
  days: StripboardDay[],
  callSheetsCatalog: ApiCallSheet[],
  daySelectedApiCallSheetMap: Record<string, string[]>,
  customCallSheetMap: Record<string, ApiCallSheet[]>,
  daySelectedCustomCallSheetMap: Record<string, string[]>
): StripboardDay[] {
  return days.map((day) =>
    applyPersistedCallSheetsToDay(
      day,
      callSheetsCatalog,
      daySelectedApiCallSheetMap,
      customCallSheetMap,
      daySelectedCustomCallSheetMap
    )
  );
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useStripBoardStore = create<StripBoardStore>()(
  persist(
    (set, get) => ({
      callSheets: [],
      stripboardMasters: [],
      callSheetForms: {},
      sceneCallSheetMap: {},
      placedSceneMap: {},
      dayDateMap: {},
      customCallSheetMap: {},
      daySelectedApiCallSheetMap: {},
      daySelectedCustomCallSheetMap: {},
      scheduledDays: [],
      timelineShootingDays: [],
      timelineShootingDaysLoading: false,
      activeStripboardId: null,
      breakdownScenes: [],
      screenplays: [],
      loading: false,
      scenesLoading: false,
      error: null,
      hasBoard: false,
      currentMovieId: null,

      saveCallSheetForm(dayId, data) {
        set((s) => ({ callSheetForms: { ...s.callSheetForms, [dayId]: data } }));
      },

      addCustomCallSheetToDay(dayId, sheet) {
        const customSheet: ApiCallSheet = {
          id: `custom-${dayId}-${Date.now()}`,
          ...sheet,
        };

        set((s) => {
          const addToDay = (day: StripboardDay): StripboardDay =>
            day.id === dayId
              ? { ...day, call_sheets: [...(day.call_sheets ?? []), customSheet] }
              : day;

          return {
            customCallSheetMap: {
              ...s.customCallSheetMap,
              [dayId]: mergeCallSheets(s.customCallSheetMap[dayId] ?? [], [customSheet]),
            },
            daySelectedCustomCallSheetMap: {
              ...s.daySelectedCustomCallSheetMap,
              [dayId]: [...(s.daySelectedCustomCallSheetMap[dayId] ?? []), customSheet.id],
            },
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? { ...m, stripboard: m.stripboard.map(addToDay) }
                : m
            ),
            timelineShootingDays: s.timelineShootingDays.map(addToDay),
          };
        });
      },

      async toggleCallSheetOnDay(dayId, sheet) {
        const state = get();
        const day = findStripboardDay(state, dayId);
        if (!day) return false;

        const selected = day.call_sheets ?? [];
        const isSelected = selected.some((item) => item.id === sheet.id);

        if (!isSelected && selected.length >= 3) {
          return false;
        }

        const nextSelected = isSelected
          ? selected.filter((item) => item.id !== sheet.id)
          : [...selected, sheet];
        const apiIds = nextSelected
          .filter((item) => !isCustomCallSheetId(item.id))
          .map((item) => item.id);

        set((s) => ({
          ...applyDayCallSheets(s, dayId, nextSelected),
          daySelectedApiCallSheetMap: {
            ...s.daySelectedApiCallSheetMap,
            [dayId]: apiIds,
          },
          ...(isCustomCallSheetId(sheet.id)
            ? {
                daySelectedCustomCallSheetMap: {
                  ...s.daySelectedCustomCallSheetMap,
                  [dayId]: isSelected
                    ? (s.daySelectedCustomCallSheetMap[dayId] ?? []).filter((id) => id !== sheet.id)
                    : [...(s.daySelectedCustomCallSheetMap[dayId] ?? []), sheet.id],
                },
              }
            : {}),
        }));

        if (!isCustomCallSheetId(sheet.id)) {
          const masterId = state.activeStripboardId;
          if (masterId) {
            const shootingDayPayload = buildShootingDayApiPayload(day, {
              call_sheets: apiIds,
              scene: dayBreakdownIds(day),
            });
            const boardPayload = {
              boards: [
                {
                  id: dayId,
                  day: day.day,
                  date: day.date,
                  call_sheets: toApiCallSheetRefs(apiIds),
                },
              ],
            };
            const attempts: Array<() => Promise<void>> = [
              () =>
                apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
                  id: dayId,
                  ...shootingDayPayload,
                }),
              () => apiClient.patch(DJANGO_STRIPBOARD.shootingDay(dayId), shootingDayPayload),
              () => apiClient.patch(DJANGO_STRIPBOARD.board(masterId), boardPayload),
            ];

            void (async () => {
              for (const attempt of attempts) {
                try {
                  await attempt();
                  return;
                } catch (attemptError: any) {
                  console.warn(
                    "toggleCallSheetOnDay sync failed:",
                    attemptError?.message,
                    formatApiErrorDetail(attemptError)
                  );
                }
              }
            })();
          }
        }

        return true;
      },

      async fetchScheduledDays(movieId, timelineId) {
        set({ loading: true, currentMovieId: movieId });
        try {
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
              casts: (d.casts ?? []).map((c: any) => ({
                name: c.artist ?? c.name ?? "",
                character: c.character ?? "",
                pickupTime: c.pickup_time ?? undefined,
                onsetTime: c.onset_time ?? undefined,
              })),
              crews: (d.crews ?? []).map((c: any) => ({
                name: c.name ?? "",
                role: c.role ?? "",
                dept: c.department ?? c.dept ?? "",
                pickupTime: c.pickup_time ?? undefined,
                onsetTime: c.onset_time ?? undefined,
              })),
            };
          });
          set({ scheduledDays, loading: false });
        } catch {
          set({ loading: false });
        }
      },

      async fetchShootingDaysByTimeline(timelineId) {
        set({ timelineShootingDaysLoading: true, timelineShootingDays: [] });
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDays(), {
            params: { timeline: timelineId },
          });
          // Response: { status_code, status, message, data: [ ...days ] }
          const raw = res?.data;
          const data: any[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
          const parsedDays = applyStoredDayDatesToDays(
            data.map(parseStripboardDay),
            get().dayDateMap
          );
          const seededApiMap = seedApiCallSheetMapFromDays(
            parsedDays,
            get().daySelectedApiCallSheetMap
          );
          set({
            daySelectedApiCallSheetMap: seededApiMap,
            timelineShootingDays: applyPersistedCallSheetsToDays(
              parsedDays,
              get().callSheets,
              seededApiMap,
              get().customCallSheetMap,
              get().daySelectedCustomCallSheetMap
            ),
            timelineShootingDaysLoading: false,
          });
        } catch (e: any) {
          console.error("fetchShootingDaysByTimeline error:", e?.message);
          set({ timelineShootingDaysLoading: false });
        }
      },

      async fetchCallSheets() {
        if (get().callSheets.length > 0) return; // already loaded
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.callSheets());
          const data: any[] = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.results)
              ? res.data.results
              : Array.isArray(res)
                ? res
                : [];
          const callSheets: ApiCallSheet[] = data.map((cs: any) => ({
            id: String(cs.id),
            name: cs.name ?? "",
            code: cs.code,
            from_time: cs.from_time ?? "",
            to_time: cs.to_time ?? "",
          }));
          set({ callSheets });
        } catch (e: any) {
          console.error("fetchCallSheets error:", e?.message);
        }
      },

      async fetchStripboards(movieId) {
        if (get().currentMovieId === movieId && get().stripboardMasters.length > 0) return;
        set({ loading: true, error: null, currentMovieId: movieId });
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.boards(), {
            params: { movie: movieId },
          });
          const data: any[] = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.results)
              ? res.data.results
              : [];
          const dayDateMap = get().dayDateMap;
          const customCallSheetMap = get().customCallSheetMap;
          const daySelectedApiCallSheetMap = get().daySelectedApiCallSheetMap;
          const daySelectedCustomCallSheetMap = get().daySelectedCustomCallSheetMap;
          const callSheetsCatalog = get().callSheets;
          const masters = data
            .map(parseStripboardMaster)
            .map((master) => applyStoredDayDatesToMaster(master, dayDateMap))
            .map((master) =>
              applyPersistedCallSheetsToMaster(
                master,
                callSheetsCatalog,
                daySelectedApiCallSheetMap,
                customCallSheetMap,
                daySelectedCustomCallSheetMap
              )
            );
          const firstId = masters[0]?.id ?? null;
          set({
            stripboardMasters: masters,
            activeStripboardId: firstId,
            hasBoard: masters.length > 0,
            loading: false,
          });
          // Fetch full detail (with nested days/scenes) for the active board
          if (firstId) get().fetchStripboardDetail(firstId);

          // Resolve timeline from the active board's event, then pre-fetch shooting days
          const activeEvent = masters[0]?.event;
          if (activeEvent) {
            try {
              const evRes: any = await apiClient.get(DJANGO_SCHEDULE.event(activeEvent));
              const evData = evRes?.data ?? evRes;
              const timelineId: string =
                String(evData?.phase?.timeline ?? evData?.timeline ?? evData?.timeline_id ?? "") || "";
              if (timelineId) {
                // Persist timelineId on the master so shooting days page can read it
                set((s) => ({
                  stripboardMasters: s.stripboardMasters.map((m) =>
                    m.event === activeEvent ? { ...m, timelineId } : m
                  ),
                }));
                // Pre-load shooting days so they're ready even before the user navigates there
                await get().fetchScheduledDays(movieId, timelineId);
              }
            } catch {
              // Non-fatal — shooting days page will fall back to movie-scoped fetch
            }
          }
        } catch (e: any) {
          set({ loading: false, error: e?.message ?? "Failed to fetch stripboards" });
        }
      },

      async fetchStripboardDetail(id) {
        const existingRequest = stripboardDetailRequests.get(id);
        if (existingRequest) {
          return existingRequest;
        }

        const request = (async () => {
          try {
            const res: any = await apiClient.get(DJANGO_STRIPBOARD.board(id));
            const raw = res?.data ?? res;
            const master = parseStripboardMaster(raw);
            const sceneCallSheetMap = get().sceneCallSheetMap;
            const masterWithStoredSceneSheets: StripboardMaster = {
              ...master,
              stripboard: master.stripboard.map((day) => ({
                ...day,
                scenes: day.scenes.map((scene) => {
                  const storedCallSheet = sceneCallSheetMap[scene.breakdown?.id];
                  return scene.call_sheet || !storedCallSheet
                    ? scene
                    : { ...scene, call_sheet: storedCallSheet };
                }),
              })),
            };
            const seededApiMap = seedApiCallSheetMapFromDays(
              masterWithStoredSceneSheets.stripboard,
              get().daySelectedApiCallSheetMap
            );
            const masterWithStoredFields = applyPersistedCallSheetsToMaster(
              applyStoredDayDatesToMaster(
                masterWithStoredSceneSheets,
                get().dayDateMap
              ),
              get().callSheets,
              seededApiMap,
              get().customCallSheetMap,
              get().daySelectedCustomCallSheetMap
            );
            set((s) => {
              const nextMasters = s.stripboardMasters.some((m) => m.id === id)
                ? s.stripboardMasters.map((m) => (m.id === id ? masterWithStoredFields : m))
                : [...s.stripboardMasters, masterWithStoredFields];
              const nextPlacedSceneMap = {
                ...s.placedSceneMap,
                ...Object.fromEntries(
                  Array.from(placedBreakdownIdsFromMasters([masterWithStoredFields])).map((sceneId) => [
                    sceneId,
                    true,
                  ])
                ),
              };

              return {
                stripboardMasters: nextMasters,
                daySelectedApiCallSheetMap: seededApiMap,
                placedSceneMap: nextPlacedSceneMap,
                breakdownScenes: applyPlacedStatus(
                  s.breakdownScenes,
                  nextMasters,
                  nextPlacedSceneMap
                ),
              };
            });

            const screenplayId = get().screenplays[0]?.id;
            if (screenplayId) {
              await get().fetchBreakdownScenes(screenplayId, id);
            }
          } catch (e: any) {
            console.error("fetchStripboardDetail error:", e?.message);
          }
        })();

        stripboardDetailRequests.set(id, request);

        try {
          await request;
        } finally {
          stripboardDetailRequests.delete(id);
        }
      },

      async fetchScreenplays(movieId) {
        try {
          let data: any[] = [];
          try {
            const res: any = await apiClient.get(DJANGO_STRIPBOARD.screenplayListing(), {
              params: { movie: movieId },
            });
            data = asApiList(res);
          } catch {
            data = [];
          }
          if (data.length === 0) {
            const fallbackRes: any = await apiClient.get(DJANGO_SCREENPLAY.list(movieId));
            data = asApiList(fallbackRes);
          }
          const screenplays: ScreenplayItem[] = data.map((s: any) => ({
            id: String(s.id),
            title: s.title ?? s.name ?? "Untitled",
            name: s.name ?? s.title,
          }));
          set({ screenplays });
        } catch (e: any) {
          console.error("fetchScreenplays error:", e?.message);
        }
      },

      async fetchBreakdownScenes(screenplayId, stripboardMasterId) {
        set({ scenesLoading: true });
        try {
          const listing = await fetchBreakdownListingRaw(screenplayId, stripboardMasterId);
          const remoteScenes = listing.map(parseBreakdownScene);

          if (remoteScenes.length === 0) {
            console.warn(
              "fetchBreakdownScenes: no scenes returned for screenplay",
              screenplayId
            );
          }

          set((s) => ({
            breakdownScenes: applyPlacedStatus(
              mergeBreakdownScenes([
                ...breakdownScenesFromMasters(s.stripboardMasters),
                ...remoteScenes,
              ]),
              s.stripboardMasters,
              s.placedSceneMap
            ),
            scenesLoading: false,
          }));
        } catch (e: any) {
          console.error("fetchBreakdownScenes error:", e?.message);
          set({ scenesLoading: false });
        }
      },

      async createStripboard(eventId, boards, name) {
        set({ loading: true });
        try {
          const payload: Record<string, any> = { event: eventId, boards };
          if (name?.trim()) payload.name = name.trim();
          const res: any = await apiClient.post(DJANGO_STRIPBOARD.boards(), payload);
          const raw = res?.data ?? res;
          const master = parseStripboardMaster(raw);
          set((s) => ({
            stripboardMasters: [...s.stripboardMasters, master],
            activeStripboardId: master.id,
            hasBoard: true,
            loading: false,
          }));
          return master.id;
        } catch (e: any) {
          console.error("createStripboard error:", e?.message);
          set({ loading: false });
          return null;
        }
      },

      async addDay(stripboardMasterId, boards) {
        set({ loading: true });
        const payload = { boards };
        try {
          const res: any = await apiClient.patch(DJANGO_STRIPBOARD.board(stripboardMasterId), payload);
          // PATCH may return only the new day, not the full board — refetch to get all days with correct order
          await get().fetchStripboardDetail(stripboardMasterId);
          set({ loading: false });
        } catch (e: any) {
          console.error("[addDay] error:", e?.message, e?.response?.data);
          set({ loading: false });
          throw e;
        }
      },

      async dragScene(breakdownId, stripBoardDayId, order, sceneData?) {
        const previousTimelineDays = get().timelineShootingDays;
        // Optimistic update: mark scene as placed in the day
        set((s) => {
          const scene = sceneData ?? s.breakdownScenes.find((sc) => sc.id === breakdownId);
          if (!scene) return {};
          const appendScene = (day: StripboardDay): StripboardDay =>
            day.id === stripBoardDayId
              ? {
                  ...day,
                  scenes: [
                    ...day.scenes,
                    { id: `temp-${breakdownId}`, breakdown: { ...scene, is_present: true } },
                  ],
                }
              : day;
          return {
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map(appendScene),
                  }
                : m
            ),
            timelineShootingDays: s.timelineShootingDays.map(appendScene),
            breakdownScenes: s.breakdownScenes.map((sc) =>
              sc.id === breakdownId ? { ...sc, is_present: true } : sc
            ),
            placedSceneMap: { ...s.placedSceneMap, [breakdownId]: true },
          };
        });

        try {
          const res: any = await apiClient.post(DJANGO_STRIPBOARD.dragScene(), {
            breakdown: breakdownId,
            strip_board: stripBoardDayId,
            order,
          });
          const placement = res?.data ?? res;
          const placementId = String(placement?.id ?? `placed-${breakdownId}`);

          // Replace temp placement ID with real one
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((day) =>
                      day.id === stripBoardDayId
                        ? {
                            ...day,
                            scenes: day.scenes.map((sc) =>
                              sc.id === `temp-${breakdownId}` ? { ...sc, id: placementId } : sc
                            ),
                          }
                        : day
                    ),
                  }
                : m
            ),
            timelineShootingDays: s.timelineShootingDays.map((day) =>
              day.id === stripBoardDayId
                ? {
                    ...day,
                    scenes: day.scenes.map((sc) =>
                      sc.id === `temp-${breakdownId}` ? { ...sc, id: placementId } : sc
                    ),
                  }
                : day
            ),
          }));
        } catch (e: any) {
          console.error("dragScene error:", e?.message);
          // Revert optimistic update
          set((s) => {
            const nextMasters = s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((day) =>
                      day.id === stripBoardDayId
                        ? {
                            ...day,
                            scenes: day.scenes.filter((sc) => sc.id !== `temp-${breakdownId}`),
                          }
                        : day
                    ),
                  }
                : m
            );
            const placedIds = placedBreakdownIdsFromMasters(nextMasters);
            const nextPlacedSceneMap = { ...s.placedSceneMap };
            if (!placedIds.has(breakdownId)) delete nextPlacedSceneMap[breakdownId];

            return {
              stripboardMasters: nextMasters,
              timelineShootingDays: previousTimelineDays,
              breakdownScenes: s.breakdownScenes.map((sc) =>
                sc.id === breakdownId ? { ...sc, is_present: placedIds.has(breakdownId) } : sc
              ),
              placedSceneMap: nextPlacedSceneMap,
            };
          });
        }
      },

      async removeScene(placementId, sceneId, dayId) {
        const previousTimelineDays = get().timelineShootingDays;
        const previousMasters = get().stripboardMasters;
        // Optimistic removal
        set((s) => ({
          stripboardMasters: s.stripboardMasters.map((m) =>
            m.id === s.activeStripboardId
              ? {
                  ...m,
                  stripboard: m.stripboard.map((day) =>
                    day.id === dayId
                      ? { ...day, scenes: day.scenes.filter((sc) => sc.id !== placementId) }
                      : day
                  ),
                }
              : m
          ),
          timelineShootingDays: s.timelineShootingDays.map((day) =>
            day.id === dayId
              ? { ...day, scenes: day.scenes.filter((sc) => sc.id !== placementId) }
              : day
          ),
          breakdownScenes: s.breakdownScenes.map((sc) =>
            sc.id === sceneId ? { ...sc, is_present: false } : sc
          ),
          placedSceneMap: (() => {
            const next = { ...s.placedSceneMap };
            delete next[sceneId];
            return next;
          })(),
        }));
        try {
          await apiClient.delete(DJANGO_STRIPBOARD.dragSceneDelete(placementId));
        } catch (e: any) {
          const placedIds = placedBreakdownIdsFromMasters(previousMasters);
          const nextPlacedSceneMap = { ...get().placedSceneMap };
          if (placedIds.has(sceneId)) nextPlacedSceneMap[sceneId] = true;
          else delete nextPlacedSceneMap[sceneId];
          set((s) => ({
            stripboardMasters: previousMasters,
            timelineShootingDays: previousTimelineDays,
            breakdownScenes: s.breakdownScenes.map((sc) =>
              sc.id === sceneId ? { ...sc, is_present: placedIds.has(sceneId) } : sc
            ),
            placedSceneMap: nextPlacedSceneMap,
          }));
          console.error("removeScene error:", e?.message);
        }
      },

      async switchSceneCallSheet(placementId, dayId, callSheetId) {
        const currentState = get();
        const activeMaster = currentState.stripboardMasters.find((m) => m.id === currentState.activeStripboardId);
        const sourceDay =
          activeMaster?.stripboard.find((day) => day.id === dayId) ??
          currentState.timelineShootingDays.find((day) => day.id === dayId);
        const sourcePlacement = sourceDay?.scenes.find((sc) => sc.id === placementId);
        const breakdownId = sourcePlacement?.breakdown?.id;

        if (!breakdownId) {
          console.error("switchSceneCallSheet error: missing breakdown id", { placementId, dayId, callSheetId });
          return false;
        }

        const applyCallSheet = (day: StripboardDay): StripboardDay =>
          day.id === dayId
            ? {
                ...day,
                scenes: day.scenes.map((sc) =>
                  sc.id === placementId ? { ...sc, call_sheet: callSheetId } : sc
                ),
              }
            : day;

        set((s) => ({
          stripboardMasters: s.stripboardMasters.map((m) =>
            m.id === s.activeStripboardId
              ? { ...m, stripboard: m.stripboard.map(applyCallSheet) }
              : m
          ),
          timelineShootingDays: s.timelineShootingDays.map(applyCallSheet),
          sceneCallSheetMap: { ...s.sceneCallSheetMap, [breakdownId]: callSheetId },
        }));

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(callSheetId)) {
          return true;
        }

        try {
          await apiClient.post(DJANGO_STRIPBOARD.switchScene(), {
            breakdown: breakdownId,
            call_sheet: callSheetId,
          });
          return true;
        } catch (e: any) {
          const detail = e?.response?.data ?? e?.data;
          console.error("switchSceneCallSheet error:", e?.message, detail);
          if (get().activeStripboardId) await get().fetchStripboardDetail(get().activeStripboardId!);
          return false;
        }
      },

      async updateShootingDay(dayId, payload) {
        try {
          const nextDate = payload.shoot_date ?? payload.date;
          const nextStatus = payload.status ? normalizeStripboardDayStatus(payload.status) : undefined;
          const nextCallSheetIds = payload.call_sheets;

          const currentDay = findStripboardDay(get(), dayId);

          if (nextDate || nextStatus) {
            await apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
              id: dayId,
              ...(nextDate ? { shoot_date: nextDate, date: nextDate } : {}),
              ...(nextStatus ? { status: nextStatus } : {}),
            });
          } else {
            const apiPayload = buildShootingDayApiPayload(currentDay, payload);
            await apiClient.patch(DJANGO_STRIPBOARD.shootingDay(dayId), apiPayload);
          }

          set((s) => {
            const currentDay = findStripboardDay(s, dayId);
            const customSheets = (currentDay?.call_sheets ?? []).filter((sheet) =>
              isCustomCallSheetId(sheet.id)
            );
            const resolvedCallSheets = nextCallSheetIds
              ? mergeCallSheets(
                  nextCallSheetIds
                    .map((id) => s.callSheets.find((sheet) => sheet.id === id))
                    .filter((sheet): sheet is ApiCallSheet => Boolean(sheet)),
                  customSheets
                )
              : undefined;

            const updateDay = (day: StripboardDay): StripboardDay =>
              day.id === dayId
                ? {
                    ...day,
                    date: nextDate ?? day.date,
                    status: nextStatus ?? day.status,
                    day_progress: nextStatus ?? day.day_progress,
                    ...(resolvedCallSheets ? { call_sheets: resolvedCallSheets } : {}),
                  }
                : day;

            return {
              dayDateMap: nextDate ? { ...s.dayDateMap, [dayId]: nextDate } : s.dayDateMap,
              stripboardMasters: s.stripboardMasters.map((m) =>
                m.id === s.activeStripboardId
                  ? { ...m, stripboard: m.stripboard.map(updateDay) }
                  : m
              ),
              timelineShootingDays: s.timelineShootingDays.map(updateDay),
            };
          });

          // Refresh the backing lists so updated data stays aligned with API shape.
          const { currentMovieId, scheduledDays, activeStripboardId, stripboardMasters } = get();
          const day = scheduledDays.find((d) => d.id === dayId);
          if (currentMovieId && day) {
            const activeTimelineId = stripboardMasters.find((master) => master.id === activeStripboardId)?.timelineId;
            await get().fetchScheduledDays(currentMovieId, activeTimelineId);
          }
          if (activeStripboardId) {
            await get().fetchStripboardDetail(activeStripboardId);
            if (nextDate) {
              set((s) => ({
                stripboardMasters: s.stripboardMasters.map((m) =>
                  m.id === activeStripboardId
                    ? {
                        ...m,
                        stripboard: m.stripboard.map((day) =>
                          day.id === dayId ? { ...day, date: nextDate } : day
                        ),
                      }
                    : m
                ),
                timelineShootingDays: s.timelineShootingDays.map((day) =>
                  day.id === dayId ? { ...day, date: nextDate } : day
                ),
              }));
            }
          }
          return true;
        } catch (e: any) {
          console.error("updateShootingDay error:", e?.message, formatApiErrorDetail(e));
          return false;
        }
      },

      async saveLocation(dayId, data) {
        try {
          // GET existing location records for this day, then upsert
          const listRes: any = await apiClient.get(DJANGO_STRIPBOARD.location(), {
            params: { shooting_day: dayId },
          });
          const existing = asApiList(listRes?.data ?? listRes);
          if (existing.length > 0) {
            await apiClient.patch(DJANGO_STRIPBOARD.locationById(existing[0].id), data);
          } else {
            await apiClient.post(DJANGO_STRIPBOARD.location(), { ...data, shooting_day: dayId });
          }
          return true;
        } catch {
          return false;
        }
      },

      async clearLocation(dayId) {
        try {
          const listRes: any = await apiClient.get(DJANGO_STRIPBOARD.location(), {
            params: { shooting_day: dayId },
          });
          const existing = asApiList(listRes?.data ?? listRes);
          if (existing.length > 0) {
            await Promise.allSettled(
              existing.map((loc: any) => apiClient.delete(DJANGO_STRIPBOARD.locationById(loc.id)))
            );
          }
          return true;
        } catch {
          return false;
        }
      },

      async publishDay(dayId) {
        try {
          await apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
            id: dayId,
            status: "completed",
          });
          // Update day status locally
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((d) =>
                      d.id === dayId ? { ...d, status: "completed", day_progress: "completed" } : d
                    ),
                  }
                : m
            ),
            timelineShootingDays: s.timelineShootingDays.map((d) =>
              d.id === dayId ? { ...d, status: "completed", day_progress: "completed" } : d
            ),
          }));
          return true;
        } catch (e: any) {
          console.error("publishDay error:", e?.message);
          return false;
        }
      },

      async publishStripboard(stripboardMasterId, payload?) {
        try {
          const days = payload ?? [];
          const body = {
            stripboards: days.map((day: any) => ({
              id: day.id,
              note: day.note ?? "",
              ...(day.interval ? { interval: day.interval } : {}),
              casts: (day.casts ?? []).map((c: any) => ({
                character: c.character ?? "",
                artist: c.artist ?? "",
                ...(c.pickup_time ? { pickup_time: c.pickup_time } : {}),
                ...(c.onset_time ? { onset_time: c.onset_time } : {}),
                ...(c.user ? { user: c.user } : {}),
              })),
              crews: (day.crews ?? []).map((c: any) => ({
                department: c.department ?? "",
                role: c.role ?? "",
                name: c.name ?? "",
                ...(c.pickup_time ? { pickup_time: c.pickup_time } : {}),
                ...(c.onset_time ? { onset_time: c.onset_time } : {}),
              })),
              department_requirements: (day.department_requirements ?? []).map((d: any) => ({
                name: d.name ?? "",
                description: d.description ?? "",
              })),
            })),
          };
          await apiClient.post(DJANGO_STRIPBOARD.preview(), body);
          return true;
        } catch (e: any) {
          console.error("publishStripboard error:", e?.message);
          console.error("publishStripboard 400 detail:", JSON.stringify(e?.response?.data, null, 2));
          return false;
        }
      },

      async deleteStripboard(masterId) {
        try {
          await apiClient.delete(DJANGO_STRIPBOARD.removeStripboard(masterId, masterId));
          set((s) => {
            const remaining = s.stripboardMasters.filter((m) => m.id !== masterId);
            return {
              stripboardMasters: remaining,
              activeStripboardId: remaining[0]?.id ?? null,
              hasBoard: remaining.length > 0,
              breakdownScenes: [],
              placedSceneMap: {},
            };
          });
          return true;
        } catch (e: any) {
          console.error("deleteStripboard error:", e?.message);
          return false;
        }
      },

      setActiveStripboard(id) {
        set({ activeStripboardId: id });
        // Re-fetch full detail so day/scene data is up to date
        get().fetchStripboardDetail(id);
      },

      reset() {
        set({
          stripboardMasters: [],
          activeStripboardId: null,
          breakdownScenes: [],
          sceneCallSheetMap: {},
          placedSceneMap: {},
          dayDateMap: {},
          customCallSheetMap: {},
          daySelectedApiCallSheetMap: {},
          daySelectedCustomCallSheetMap: {},
          hasBoard: false,
          currentMovieId: null,
        });
      },
    }),
    {
      name: "stripboard-storage",
      partialize: (state) => ({
        activeStripboardId: state.activeStripboardId,
        currentMovieId: state.currentMovieId,
        callSheets: state.callSheets,
        screenplays: state.screenplays,
        callSheetForms: state.callSheetForms,
        sceneCallSheetMap: state.sceneCallSheetMap,
        placedSceneMap: state.placedSceneMap,
        dayDateMap: state.dayDateMap,
        customCallSheetMap: state.customCallSheetMap,
        daySelectedApiCallSheetMap: state.daySelectedApiCallSheetMap,
        daySelectedCustomCallSheetMap: state.daySelectedCustomCallSheetMap,
      }),
    }
  )
);
