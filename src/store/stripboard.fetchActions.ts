import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE, DJANGO_SCREENPLAY, DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { ShootingDayPageData, StripBoardStore } from "./stripboard.types";
import {
  asApiList,
  fetchBreakdownListingRaw,
  parseBreakdownScene,
  parseStripboardDay,
  parseStripboardMaster,
} from "./stripboard.parsers";
import {
  applyPersistedCallSheetsToMaster,
  applyPersistedCallSheetsToDays,
  applyPlacedStatus,
  applyStoredDayDatesToMaster,
  applyStoredDayDatesToDays,
  breakdownScenesFromMasters,
  mergeBreakdownScenes,
  placedBreakdownIdsFromMasters,
  seedApiCallSheetMapFromDays,
} from "./stripboard.helpers";

const stripboardDetailRequests = new Map<string, Promise<void>>();

type SetFn = (
  partial: Partial<StripBoardStore> | ((s: StripBoardStore) => Partial<StripBoardStore>)
) => void;
type GetFn = () => StripBoardStore;

export function createFetchActions(set: SetFn, get: GetFn) {
  return {
    async fetchScheduledDays(movieId: string, timelineId?: string) {
      set({ loading: true, currentMovieId: movieId });
      try {
        const params = timelineId ? { timeline: timelineId } : { movie: movieId };
        const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDays(), { params });
        const data: any[] =
          res?.data?.results ??
          res?.results ??
          (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
        const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const scheduledDays: ShootingDayPageData[] = data.map((d: any) => {
          const date = d.date ?? d.shoot_date ?? "";
          const weekday = date ? DAYS_OF_WEEK[new Date(date).getDay()] : "";
          const dayNum = d.day_number ?? d.dayNum ?? 1;
          const rawStatus = (d.status ?? "planned") as string;
          const status: ShootingDayPageData["status"] =
            rawStatus.toLowerCase() === "completed"
              ? "Completed"
              : rawStatus.toLowerCase().includes("progress")
                ? "In Progress"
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

    async fetchShootingDaysByTimeline(timelineId: string) {
      set({ timelineShootingDaysLoading: true, timelineShootingDays: [] });
      try {
        const res: any = await apiClient.get(DJANGO_STRIPBOARD.shootingDays(), {
          params: { timeline: timelineId },
        });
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

   async fetchCallSheets(force = false) {
  if (!force && get().callSheets.length > 0) return;

  try {
    const res: any = await apiClient.get(
      DJANGO_STRIPBOARD.callSheets()
    );

    const data: any[] = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.results)
        ? res.data.results
        : Array.isArray(res)
          ? res
          : [];

    const callSheets = data.map((cs: any) => ({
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
async resetMasterBreakdowns(
  stripboardMasterId: string,
  screenplayId: string
) {
  try {
    await apiClient.post(
      DJANGO_STRIPBOARD.resetMasterBreakdowns(),
      {
        stripboard_master: stripboardMasterId,
      }
    );

    await get().fetchStripboardDetail(stripboardMasterId);

    await Promise.all([
      get().fetchBreakdownScenes(
        screenplayId,
        stripboardMasterId
      ),
      get().fetchCallSheets(true),
    ]);

    return true;
  } catch (e: any) {
    console.error(
      "resetMasterBreakdowns error:",
      e?.message,
      e?.response?.data
    );

    return false;
  }
},

async fetchStripboards(movieId: string, force = false) {
  const previousMovieId = get().currentMovieId;

  // User switched project — clear data belonging to previous project
  if (previousMovieId && previousMovieId !== movieId) {
    set({
      stripboardMasters: [],
      activeStripboardId: null,
      breakdownScenes: [],
      screenplays: [],
      timelineShootingDays: [],
      scheduledDays: [],
      placedSceneMap: {},
      sceneCallSheetMap: {},
      hasBoard: false,
      alreadyPublished: false,
    });
  }

  if (
    !force &&
    get().currentMovieId === movieId &&
    get().stripboardMasters.length > 0
  ) {
    return;
  }

  set({
    loading: true,
    error: null,
    currentMovieId: movieId,
  });
      try {
        const res: any = await apiClient.get(DJANGO_STRIPBOARD.boards(), {
          params: { movie: movieId },
        });
        const data: any[] = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.results)
            ? res.data.results
            : [];
        const alreadyPublished = Boolean(res?.already_published);
        const {
          dayDateMap,
          customCallSheetMap,
          daySelectedApiCallSheetMap,
          daySelectedCustomCallSheetMap,
          callSheets: callSheetsCatalog,
        } = get();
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
        // Multiple boards can exist for one movie (e.g. leftover empty ones from
        // an earlier bug, or a fresh board created right after the last one was
        // published). Never trust array position alone — a published board must
        // never be resumed, and an empty board should lose to one with real
        // content. Prefer, in order: the most recent unpublished board that has
        // actual days in it, else the most recent unpublished board of any kind.
        const unpublished = masters.filter((m) => !m.is_published);
        const unpublishedWithContent = unpublished.filter((m) => m.stripboard.length > 0);
        const activeMaster =
          unpublishedWithContent[unpublishedWithContent.length - 1] ??
          unpublished[unpublished.length - 1] ??
          null;
        const activeId = activeMaster?.id ?? null;
        set({
          stripboardMasters: masters,
          activeStripboardId: activeId,
          hasBoard: activeId !== null,
          alreadyPublished,
          loading: false,
        });
        if (activeId) get().fetchStripboardDetail(activeId);

        const activeEvent = activeMaster?.event;
        if (activeEvent) {
          try {
            const evRes: any = await apiClient.get(DJANGO_SCHEDULE.event(activeEvent));
            const evData = evRes?.data ?? evRes;
            const timelineId: string =
              String(evData?.phase?.timeline ?? evData?.timeline ?? evData?.timeline_id ?? "") ||
              "";
            if (timelineId) {
              set((s) => ({
                stripboardMasters: s.stripboardMasters.map((m) =>
                  m.event === activeEvent ? { ...m, timelineId } : m
                ),
              }));
              await get().fetchScheduledDays(movieId, timelineId);
            }
          } catch {
            // Non-fatal
          }
        }
      } catch (e: any) {
        set({ loading: false, error: e?.message ?? "Failed to fetch stripboards" });
      }
    },

    async fetchStripboardDetail(id: string) {
      const existingRequest = stripboardDetailRequests.get(id);
      if (existingRequest) return existingRequest;

      const request = (async () => {
        try {
          const res: any = await apiClient.get(DJANGO_STRIPBOARD.board(id));
          const raw = res?.data ?? res;
          const parsedMaster = parseStripboardMaster(raw);
          const existingMaster = get().stripboardMasters.find((master) => master.id === id);
          const master = {
            ...parsedMaster,
            event_details:
              parsedMaster.event_details ?? existingMaster?.event_details ?? null,
            timelineId: parsedMaster.timelineId ?? existingMaster?.timelineId,
          };
          const sceneCallSheetMap = get().sceneCallSheetMap;
          const masterWithStoredSceneSheets = {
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
            applyStoredDayDatesToMaster(masterWithStoredSceneSheets, get().dayDateMap),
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
                Array.from(
                  placedBreakdownIdsFromMasters([masterWithStoredFields])
                ).map((sceneId) => [sceneId, true])
              ),
            };
            const placedIds = placedBreakdownIdsFromMasters(nextMasters);
            return {
              stripboardMasters: nextMasters,
              daySelectedApiCallSheetMap: seededApiMap,
              placedSceneMap: nextPlacedSceneMap,
              breakdownScenes: s.breakdownScenes.map((sc) => ({
                ...sc,
                is_present: sc.is_present || placedIds.has(sc.id),
              })),
            };
          });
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

    async fetchScreenplays(movieId: string) {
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
        const screenplays = data.map((s: any) => ({
          id: String(s.id),
          title: s.title ?? s.name ?? "Untitled",
          name: s.name ?? s.title,
        }));
        set({ screenplays });
      } catch (e: any) {
        console.error("fetchScreenplays error:", e?.message);
      }
    },

async fetchBreakdownScenes(
  screenplayId: string,
  stripboardMasterId?: string
) {
  set({
    scenesLoading: true,
    breakdownScenes: [],
  });
      try {
        const listing = await fetchBreakdownListingRaw(screenplayId);
       
        const remoteScenes = listing.map(parseBreakdownScene);

        set((s) => {
          // A scene is placed if the API says is_completed OR it exists in any day column
          const placedIds = placedBreakdownIdsFromMasters(s.stripboardMasters);
          
          return {
            breakdownScenes: remoteScenes.map((sc) => ({
              ...sc,
              is_present: sc.is_present || placedIds.has(sc.id),
            })),
            scenesLoading: false,
          };
        });
      } catch (e: any) {
        console.error("fetchBreakdownScenes error:", e?.message);
        set({ scenesLoading: false });
      }
    },
  };
}
