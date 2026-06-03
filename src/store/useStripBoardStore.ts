import { create } from "zustand";
import { persist } from "zustand/middleware";
import apiClient from "@/lib/api-client";
import { api } from "@/lib/api/client";
import { DJANGO_SCREENPLAY, DJANGO_STRIPBOARD, DJANGO_SCHEDULE } from "@/lib/apiRoutes";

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
        // Use saved scene description for schedule/gantt consumers.
        // scene_label is the heading/slug (INT/EXT + location context), not the body description.
        desc: s.breakdown?.description ?? "",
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
  generalCall: string;
  readyToShoot: string;
  lunchStart: string;
  lunchEnd: string;
  estWrap: string;
  castRows: CallSheetCastRow[];
  crewRows: CallSheetCrewRow[];
  generalNotes: string;
  deptNotes: Record<string, string>;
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
  updateShootingDay: (dayId: string, payload: { shoot_date?: string; status?: string; locations?: { location_name: string; full_addres?: string; maplink?: string }[]; call_sheets?: string[]; scene?: string[] }) => Promise<boolean>;
  publishDay: (dayId: string) => Promise<boolean>;
  publishStripboard: (stripboardMasterId: string, payload?: any[]) => Promise<boolean>;
  setActiveStripboard: (id: string) => void;
  reset: () => void;
}

// ── Parsers ────────────────────────────────────────────────────────────────────

function parseBreakdownScene(s: any): BreakdownScene {
  return {
    id: String(s.id),
    scene_number: s.scene_number ?? 0,
    scene_label: s.scene_label ?? s.description ?? "",
    description: s.description ?? "",
    pages: s.pages ?? "",
    shoot_location: typeof s.shoot_location === "object" && s.shoot_location !== null
      ? (s.shoot_location as any).name ?? null
      : s.shoot_location ?? null,
    elements_count: s.elements_count ?? 0,
    notes: s.notes ?? null,
    characters: s.characters ?? s.preview?.characters ?? [],
    preview: s.preview,
    is_present: s.is_present ?? false,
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

function parseStripboardDay(d: any): StripboardDay {
  return {
    id: String(d.id),
    day: d.day ?? 0,
    day_progress: d.day_progress ?? "",
    date: d.date ?? "",
    status: d.status ?? undefined,
    call_sheets: (d.call_sheets ?? []).map((cs: any) => ({
      id: String(cs.id),
      name: cs.name ?? "",
      code: cs.code,
      from_time: cs.from_time ?? "",
      to_time: cs.to_time ?? "",
    })),
    scenes: (d.scenes ?? []).map((sc: any) => ({
      id: String(sc.id),
      breakdown: parseBreakdownScene(sc.breakdown ?? sc),
      call_sheet: parseSceneCallSheet(sc),
    })),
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
  return {
    id: String(m.id),
    name: m.name ?? undefined,
    event: String(m.event),
    movie: m.movie ?? null,
    stripboard: (m.stripboard ?? []).map(parseStripboardDay),
  };
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useStripBoardStore = create<StripBoardStore>()(
  persist(
    (set, get) => ({
      callSheets: [],
      stripboardMasters: [],
      callSheetForms: {},
      sceneCallSheetMap: {},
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
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? { ...m, stripboard: m.stripboard.map(addToDay) }
                : m
            ),
            timelineShootingDays: s.timelineShootingDays.map(addToDay),
          };
        });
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
          set({
            timelineShootingDays: data.map(parseStripboardDay),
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
          const masters = data.map(parseStripboardMaster);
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
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) => (m.id === id ? masterWithStoredSceneSheets : m)),
          }));
        } catch (e: any) {
          console.error("fetchStripboardDetail error:", e?.message);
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
          const params: Record<string, string> = { screenplay: screenplayId };
          if (stripboardMasterId) params.stripboard_master = stripboardMasterId;
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.breakdownListing(), { params });
          const data: any[] = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.results)
              ? res.data.results
              : [];
          set({ breakdownScenes: data.map(parseBreakdownScene), scenesLoading: false });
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
        // Optimistic update: mark scene as placed in the day
        set((s) => {
          const scene = sceneData ?? s.breakdownScenes.find((sc) => sc.id === breakdownId);
          if (!scene) return {};
          return {
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((day) =>
                      day.id === stripBoardDayId
                        ? {
                            ...day,
                            scenes: [
                              ...day.scenes,
                              { id: `temp-${breakdownId}`, breakdown: { ...scene, is_present: true } },
                            ],
                          }
                        : day
                    ),
                  }
                : m
            ),
            breakdownScenes: s.breakdownScenes.map((sc) =>
              sc.id === breakdownId ? { ...sc, is_present: true } : sc
            ),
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
          }));
        } catch (e: any) {
          console.error("dragScene error:", e?.message);
          // Revert optimistic update
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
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
            ),
            breakdownScenes: s.breakdownScenes.map((sc) =>
              sc.id === breakdownId ? { ...sc, is_present: false } : sc
            ),
          }));
        }
      },

      async removeScene(placementId, sceneId, dayId) {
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
          breakdownScenes: s.breakdownScenes.map((sc) =>
            sc.id === sceneId ? { ...sc, is_present: false } : sc
          ),
        }));
        try {
          await apiClient.delete(DJANGO_STRIPBOARD.dragSceneDelete(placementId));
        } catch (e: any) {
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
          await apiClient.patch(DJANGO_STRIPBOARD.shootingDay(dayId), payload);
          // Refresh the list so updated data is reflected
          const { currentMovieId, scheduledDays } = get();
          const day = scheduledDays.find((d) => d.id === dayId);
          if (currentMovieId && day) {
            await get().fetchScheduledDays(currentMovieId);
          }
          return true;
        } catch (e: any) {
          console.error("updateShootingDay error:", e?.message);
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
                      d.id === dayId ? { ...d, status: "completed" } : d
                    ),
                  }
                : m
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
          const formData = new FormData();
          const days = payload ?? [];
          days.forEach((day: any, di: number) => {
            formData.append(`stripboards[${di}][id]`, day.id);
            formData.append(`stripboards[${di}][note]`, day.note ?? "");
            if (day.interval) {
              formData.append(`stripboards[${di}][interval]`, JSON.stringify(day.interval));
            }
            (day.casts ?? []).forEach((c: any, ci: number) => {
              formData.append(`stripboards[${di}][casts][${ci}][character]`, c.character ?? "");
              formData.append(`stripboards[${di}][casts][${ci}][artist]`, c.artist ?? "");
              if (c.pickup_time) formData.append(`stripboards[${di}][casts][${ci}][pickup_time]`, c.pickup_time);
              if (c.onset_time) formData.append(`stripboards[${di}][casts][${ci}][onset_time]`, c.onset_time);
              if (c.user) formData.append(`stripboards[${di}][casts][${ci}][user]`, c.user);
            });
            (day.crews ?? []).forEach((c: any, ci: number) => {
              formData.append(`stripboards[${di}][crews][${ci}][department]`, c.department ?? "");
              formData.append(`stripboards[${di}][crews][${ci}][role]`, c.role ?? "");
              formData.append(`stripboards[${di}][crews][${ci}][name]`, c.name ?? "");
              if (c.pickup_time) formData.append(`stripboards[${di}][crews][${ci}][pickup_time]`, c.pickup_time);
              if (c.onset_time) formData.append(`stripboards[${di}][crews][${ci}][onset_time]`, c.onset_time);
            });
            (day.department_requirements ?? []).forEach((d: any, ri: number) => {
              formData.append(`stripboards[${di}][department_requirements][${ri}][name]`, d.name ?? "");
              formData.append(`stripboards[${di}][department_requirements][${ri}][description]`, d.description ?? "");
            });
          });
          await api.uploadFile(DJANGO_STRIPBOARD.preview(), formData);
          return true;
        } catch (e: any) {
          console.error("publishStripboard error:", e?.message);
          console.error("publishStripboard 400 detail:", JSON.stringify(e?.response?.data, null, 2));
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
      }),
    }
  )
);
