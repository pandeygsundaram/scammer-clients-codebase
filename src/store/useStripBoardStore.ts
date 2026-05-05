import { create } from "zustand";
import { persist } from "zustand/middleware";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD, DJANGO_SCHEDULE } from "@/lib/apiRoutes";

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
  event: string;       // schedule event ID
  movie: string | null;
  stripboard: StripboardDay[];
}

export interface ScreenplayItem {
  id: string;
  title?: string;
  name?: string;
}

// ── Board-creation helper types ────────────────────────────────────────────────

export interface BoardInput {
  day: number;
  date: string;
  call_sheets: { call_sheet: string }[];
}

// ── Store interface ────────────────────────────────────────────────────────────

interface StripBoardStore {
  // Remote data
  callSheets: ApiCallSheet[];
  stripboardMasters: StripboardMaster[];
  activeStripboardId: string | null;
  breakdownScenes: BreakdownScene[];
  screenplays: ScreenplayItem[];

  // UI state
  loading: boolean;
  scenesLoading: boolean;
  error: string | null;
  hasBoard: boolean;           // true once a board exists for this movie
  currentMovieId: string | null;

  // ── Actions ──
  fetchCallSheets: () => Promise<void>;
  fetchStripboards: (movieId: string) => Promise<void>;
  fetchStripboardDetail: (id: string) => Promise<void>;
  fetchScreenplays: (movieId: string) => Promise<void>;
  fetchBreakdownScenes: (screenplayId: string, stripboardMasterId?: string) => Promise<void>;
  createStripboard: (eventId: string, boards: BoardInput[]) => Promise<string | null>;
  addDay: (stripboardMasterId: string, boards: BoardInput[]) => Promise<void>;
  dragScene: (breakdownId: string, stripBoardDayId: string, order: number) => Promise<void>;
  removeScene: (placementId: string, sceneId: string, dayId: string) => Promise<void>;
  publishDay: (dayId: string) => Promise<boolean>;
  publishStripboard: (stripboardMasterId: string) => Promise<boolean>;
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
    shoot_location: s.shoot_location ?? null,
    elements_count: s.elements_count ?? 0,
    notes: s.notes ?? null,
    preview: s.preview,
    is_present: s.is_present ?? false,
  };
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
    })),
  };
}

function parseStripboardMaster(m: any): StripboardMaster {
  return {
    id: String(m.id),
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
      activeStripboardId: null,
      breakdownScenes: [],
      screenplays: [],
      loading: false,
      scenesLoading: false,
      error: null,
      hasBoard: false,
      currentMovieId: null,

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
          // The list endpoint may return minimal data without the nested stripboard[]
          if (firstId) get().fetchStripboardDetail(firstId);
        } catch (e: any) {
          set({ loading: false, error: e?.message ?? "Failed to fetch stripboards" });
        }
      },

      async fetchStripboardDetail(id) {
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.board(id));
          const raw = res?.data ?? res;
          const master = parseStripboardMaster(raw);
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) => (m.id === id ? master : m)),
          }));
        } catch (e: any) {
          console.error("fetchStripboardDetail error:", e?.message);
        }
      },

      async fetchScreenplays(movieId) {
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.screenplayListing(), {
            params: { movie: movieId },
          });
          const data: any[] = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.results)
              ? res.data.results
              : [];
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

      async createStripboard(eventId, boards) {
        set({ loading: true });
        try {
          const res: any = await apiClient.post(DJANGO_STRIPBOARD.boards(), {
            event: eventId,
            boards,
          });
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
        try {
          const res: any = await apiClient.patch(DJANGO_STRIPBOARD.board(stripboardMasterId), {
            boards,
          });
          const raw = res?.data ?? res;
          const master = parseStripboardMaster(raw);
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === stripboardMasterId ? master : m
            ),
          }));
        } catch (e: any) {
          console.error("addDay error:", e?.message);
        }
      },

      async dragScene(breakdownId, stripBoardDayId, order) {
        // Optimistic update: mark scene as placed in the day
        set((s) => {
          const scene = s.breakdownScenes.find((sc) => sc.id === breakdownId);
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

      async publishStripboard(stripboardMasterId) {
        try {
          await apiClient.post(DJANGO_STRIPBOARD.preview(), {
            stripboard_master: stripboardMasterId,
          });
          return true;
        } catch (e: any) {
          console.error("publishStripboard error:", e?.message);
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
      }),
    }
  )
);
