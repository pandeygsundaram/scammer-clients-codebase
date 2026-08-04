import type { ApiCallSheet, BreakdownScene, StripboardDay, StripboardMaster, StripBoardStore } from "./stripboard.types";
import { mergeBreakdownField } from "./stripboard.parsers";

// ── Day update payload ─────────────────────────────────────────────────────────

export type ShootingDayUpdatePayload = {
  shoot_date?: string;
  date?: string;
  status?: string;
  locations?: { location_name: string; full_addres?: string; maplink?: string }[];
  call_sheets?: string[];
  scene?: string[];
};

export function toApiCallSheetRefs(ids: string[]) {
  return ids.map((id) => ({ call_sheet: id }));
}

export function toApiBreakdownRefs(ids: string[]) {
  return ids.map((id) => ({ breakdown: id }));
}

export function dayBreakdownIds(day: StripboardDay | undefined): string[] {
  return (day?.scenes ?? [])
    .map((placement) => placement.breakdown?.id)
    .filter((id): id is string => Boolean(id));
}

export function buildShootingDayApiPayload(
  day: StripboardDay | undefined,
  payload: ShootingDayUpdatePayload
): Record<string, unknown> {
  const apiPayload: Record<string, unknown> = {};
  const nextDate = payload.shoot_date ?? payload.date;

  if (nextDate) {
    apiPayload.shoot_date = nextDate;
    apiPayload.date = nextDate;
  }
  if (payload.status) apiPayload.status = payload.status;
  if (payload.locations) apiPayload.locations = payload.locations;
  if (payload.call_sheets) apiPayload.call_sheets = toApiCallSheetRefs(payload.call_sheets);

  const breakdownIds = payload.scene ?? dayBreakdownIds(day);
  if (payload.call_sheets || breakdownIds.length > 0) {
    apiPayload.breakdown = toApiBreakdownRefs(breakdownIds);
    if (breakdownIds.length > 0) apiPayload.scene = breakdownIds;
  }

  return apiPayload;
}

export function formatApiErrorDetail(error: any): string {
  const detail = error?.response?.data ?? error?.data;
  if (!detail) return error?.message ?? "Unknown error";
  try {
    return JSON.stringify(detail);
  } catch {
    return String(detail);
  }
}

// ── Placed-scene state ─────────────────────────────────────────────────────────

export function normalizeSceneLabel(value: string | undefined | null): string {
  return String(value ?? "").trim().toLowerCase();
}

export function placedSceneKeysFromMasters(masters: StripboardMaster[]) {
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

export function placedBreakdownIdsFromMasters(masters: StripboardMaster[]): Set<string> {
  return placedSceneKeysFromMasters(masters).ids;
}

export function sceneIsPlaced(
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
    (sceneLabel !== "" && placedKeys.labels.has(sceneLabel))
  );
}

export function applyPlacedStatus(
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

export function mergeBreakdownScenes(scenes: BreakdownScene[]): BreakdownScene[] {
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
      status: scene.status || existing.status,
      scene_heading: scene.scene_heading ?? existing.scene_heading,
      time_of_day: scene.time_of_day ?? existing.time_of_day,
      scene_description:
        scene.scene_description ?? existing.scene_description,
      is_completed:
        scene.is_completed ?? existing.is_completed,
      is_cancelled:
        scene.is_cancelled ?? existing.is_cancelled,
      cancellation_type:
        scene.cancellation_type ?? existing.cancellation_type,
      shooting_day:
        scene.shooting_day ?? existing.shooting_day,
      total_shooting_days:
        scene.total_shooting_days ?? existing.total_shooting_days,
      shooting_days:
        scene.shooting_days ?? existing.shooting_days,
    });
  });

  return Array.from(byId.values()).sort((a, b) => {
    if (a.scene_number !== b.scene_number) return a.scene_number - b.scene_number;
    return a.scene_label.localeCompare(b.scene_label);
  });
}

export function breakdownScenesFromMasters(masters: StripboardMaster[]): BreakdownScene[] {
  return masters.flatMap((master) =>
    master.stripboard.flatMap((day) =>
      day.scenes
        .map((scene) => scene.breakdown)
        .filter(Boolean)
        .map((scene) => ({ ...scene, is_present: true }))
    )
  );
}

// ── Call sheet helpers ─────────────────────────────────────────────────────────

export function mergeCallSheets(
  baseSheets: ApiCallSheet[],
  customSheets: ApiCallSheet[] = []
): ApiCallSheet[] {
  const byId = new Map<string, ApiCallSheet>();
  [...baseSheets, ...customSheets].forEach((sheet) => {
    if (sheet?.id) byId.set(sheet.id, sheet);
  });
  return Array.from(byId.values());
}

export function isCustomCallSheetId(id: string): boolean {
  return id.startsWith("custom-");
}

export function findStripboardDay(state: StripBoardStore, dayId: string): StripboardDay | undefined {
  const fromMaster = state.stripboardMasters
    .find((master) => master.id === state.activeStripboardId)
    ?.stripboard.find((day) => day.id === dayId);
  return fromMaster ?? state.timelineShootingDays.find((day) => day.id === dayId);
}

export function applyDayCallSheets(
  state: StripBoardStore,
  dayId: string,
  callSheets: ApiCallSheet[]
) {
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

export function selectedCustomCallSheetsForDay(
  dayId: string,
  customCallSheetMap: Record<string, ApiCallSheet[]>,
  daySelectedCustomCallSheetMap: Record<string, string[]>
): ApiCallSheet[] {
  const selectedIds = new Set(daySelectedCustomCallSheetMap[dayId] ?? []);
  return (customCallSheetMap[dayId] ?? []).filter((sheet) => selectedIds.has(sheet.id));
}

export function resolveApiCallSheetsForDay(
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

export function applyPersistedCallSheetsToDay(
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
  return { ...day, call_sheets: mergeCallSheets(apiSheets, customSheets) };
}

export function seedApiCallSheetMapFromDays(
  days: StripboardDay[],
  existingMap: Record<string, string[]>
): Record<string, string[]> {
  const next = { ...existingMap };
  days.forEach((day) => {
    const apiIds = (day.call_sheets ?? [])
      .filter((sheet) => !isCustomCallSheetId(sheet.id))
      .map((sheet) => sheet.id);
    if (apiIds.length > 0) next[day.id] = apiIds;
  });
  return next;
}

export function applyPersistedCallSheetsToMaster(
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

export function applyStoredDayDatesToMaster(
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

export function applyStoredDayDatesToDays(
  days: StripboardDay[],
  dayDateMap: Record<string, string>
): StripboardDay[] {
  return days.map((day) => ({ ...day, date: dayDateMap[day.id] ?? day.date }));
}

export function applyPersistedCallSheetsToDays(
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