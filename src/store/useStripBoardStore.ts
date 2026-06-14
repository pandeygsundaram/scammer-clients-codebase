import { create } from "zustand";
import { persist } from "zustand/middleware";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD, DJANGO_SCHEDULE } from "@/lib/apiRoutes";
import type { ApiCallSheet, BoardInput, BreakdownScene, CallSheetFormData, StripBoardStore, StripboardDay } from "./stripboard.types";
import { asApiList, parseStripboardMaster } from "./stripboard.parsers";
import { normalizeStripboardDayStatus } from "./stripboard.parsers";
import {
  applyDayCallSheets,
  applyPersistedCallSheetsToMaster,
  applyPlacedStatus,
  applyStoredDayDatesToMaster,
  buildShootingDayApiPayload,
  findStripboardDay,
  formatApiErrorDetail,
  isCustomCallSheetId,
  mergeCallSheets,
  placedBreakdownIdsFromMasters,
  toApiCallSheetRefs,
  ShootingDayUpdatePayload,
} from "./stripboard.helpers";
import { createFetchActions } from "./stripboard.fetchActions";

export type {
  ApiCallSheet,
  BreakdownScene,
  StripboardDay,
  StripboardMaster,
  StripboardScenePlacement,
  StripBoardStore,
  ShootingDayPageData,
  BoardInput,
  CallSheetFormData,
  CallSheetCastRow,
  CallSheetCrewRow,
  ScreenplayItem,
} from "./stripboard.types";

export { stripboardDayToPageData } from "./stripboard.types";
export { parseBreakdownScene, fetchBreakdownListingRaw } from "./stripboard.parsers";

export const useStripBoardStore = create<StripBoardStore>()(
  persist(
    (set, get) => ({
      // ── Initial state ──────────────────────────────────────────────────────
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

      // ── Fetch actions (delegated) ──────────────────────────────────────────
      ...createFetchActions(set, get),

      // ── Call sheet form ────────────────────────────────────────────────────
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
            try {
              if (isSelected) {
                // Remove this specific call sheet instance by its ID
                const url = DJANGO_STRIPBOARD.removeCallSheet(masterId, sheet.id);
                console.log("[toggleCallSheetOnDay] REMOVE call sheet →", url);
                console.log("[toggleCallSheetOnDay] removing instance:", { id: sheet.id, name: sheet.name });
                await apiClient.delete(url);
                console.log("[toggleCallSheetOnDay] remove SUCCESS for", sheet.id);
              } else {
                // Add via PATCH — send only this call sheet's catalog ID
                await apiClient.patch(DJANGO_STRIPBOARD.board(masterId), {
                  boards: [
                    {
                      id: dayId,
                      day: day.day,
                      date: day.date,
                      call_sheets: [{ call_sheet: sheet.id }],
                    },
                  ],
                });
              }
            } catch (e: any) {
              console.warn("[toggleCallSheetOnDay] FAILED:", e?.message, formatApiErrorDetail(e));
            }
          }
        }

        return true;
      },

      // ── Stripboard CRUD ────────────────────────────────────────────────────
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
        try {
          await apiClient.patch(DJANGO_STRIPBOARD.board(stripboardMasterId), { boards });
          await get().fetchStripboardDetail(stripboardMasterId);
        } catch (e: any) {
          console.error("[addDay] error:", e?.message, e?.response?.data);
          throw e;
        }
      },

      // ── Scene drag / remove ────────────────────────────────────────────────
      async dragScene(breakdownId, stripBoardDayId, order, sceneData?) {
        const previousTimelineDays = get().timelineShootingDays;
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
                ? { ...m, stripboard: m.stripboard.map(appendScene) }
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
        const activeMaster = currentState.stripboardMasters.find(
          (m) => m.id === currentState.activeStripboardId
        );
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

      // ── Day mutation ───────────────────────────────────────────────────────
      async updateShootingDay(dayId, payload) {
        try {
          const nextDate = payload.shoot_date ?? payload.date;
          const nextStatus = payload.status
            ? normalizeStripboardDayStatus(payload.status)
            : undefined;
          const nextCallSheetIds = payload.call_sheets;
          const currentDay = findStripboardDay(get(), dayId);

          if (nextDate || nextStatus) {
            await apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
              id: dayId,
              ...(nextDate ? { shoot_date: nextDate, date: nextDate } : {}),
              ...(nextStatus ? { status: nextStatus } : {}),
            });
          } else {
            const apiPayload = buildShootingDayApiPayload(currentDay, payload as ShootingDayUpdatePayload);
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

          const { currentMovieId, scheduledDays, activeStripboardId, stripboardMasters } = get();
          const day = scheduledDays.find((d) => d.id === dayId);
          if (currentMovieId && day) {
            const activeTimelineId = stripboardMasters.find(
              (master) => master.id === activeStripboardId
            )?.timelineId;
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

      // ── Publish ────────────────────────────────────────────────────────────
      async publishDay(dayId) {
        try {
          await apiClient.patch(DJANGO_STRIPBOARD.shootingDays(), {
            id: dayId,
            status: "completed",
          });
          set((s) => ({
            stripboardMasters: s.stripboardMasters.map((m) =>
              m.id === s.activeStripboardId
                ? {
                    ...m,
                    stripboard: m.stripboard.map((d) =>
                      d.id === dayId
                        ? { ...d, status: "completed", day_progress: "completed" }
                        : d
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

      // ── Delete ─────────────────────────────────────────────────────────────
      async deleteDay(masterId, dayId) {
        const state = get();
        const day = state.stripboardMasters
          .find((m) => m.id === masterId)
          ?.stripboard.find((d) => d.id === dayId);
        const freedBreakdownIds = new Set(
          (day?.scenes ?? []).map((sc) => sc.breakdown?.id).filter(Boolean) as string[]
        );

        set((s) => {
          const nextMasters = s.stripboardMasters.map((m) =>
            m.id === masterId
              ? { ...m, stripboard: m.stripboard.filter((d) => d.id !== dayId) }
              : m
          );
          const remainingDays = nextMasters.find((m) => m.id === masterId)?.stripboard ?? [];
          const nextPlacedSceneMap = { ...s.placedSceneMap };

          if (remainingDays.length === 0) {
            // All days deleted — free every scene
            return {
              stripboardMasters: nextMasters,
              breakdownScenes: s.breakdownScenes.map((sc) => ({ ...sc, is_present: false })),
              placedSceneMap: {},
            };
          }

          freedBreakdownIds.forEach((id) => delete nextPlacedSceneMap[id]);
          return {
            stripboardMasters: nextMasters,
            breakdownScenes: s.breakdownScenes.map((sc) =>
              freedBreakdownIds.has(sc.id) ? { ...sc, is_present: false } : sc
            ),
            placedSceneMap: nextPlacedSceneMap,
          };
        });

        try {
          await apiClient.delete(DJANGO_STRIPBOARD.removeStripboard(masterId, dayId));
          return true;
        } catch (e: any) {
          console.error("deleteDay error:", e?.message);
          await get().fetchStripboardDetail(masterId);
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
        dayDateMap: state.dayDateMap,
        customCallSheetMap: state.customCallSheetMap,
        daySelectedApiCallSheetMap: state.daySelectedApiCallSheetMap,
        daySelectedCustomCallSheetMap: state.daySelectedCustomCallSheetMap,
      }),
    }
  )
);
