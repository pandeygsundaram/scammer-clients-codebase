import apiClient from "@/lib/api-client";
import { DJANGO_BASE, DJANGO_BREAKDOWN, DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { ApiCallSheet, BreakdownScene, StripboardDay, StripboardMaster } from "./stripboard.types";

export function asApiList(value: any): any[] {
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

export function mergeBreakdownField(incoming?: string, existing?: string): string {
  const pick = (value?: string) => (value && value !== "-" ? value : undefined);
  return pick(incoming) ?? pick(existing) ?? incoming ?? existing ?? "-";
}

function extractBreakdownListing(res: any): any[] {
  // if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  // if (Array.isArray(res?.results)) return res.results;
  // if (Array.isArray(res?.data?.results)) return res.data.results;
  // if (Array.isArray(res?.data?.data)) return res.data.data;
  return asApiList(res);
}

export async function fetchBreakdownListingRaw(
  screenplayId: string,
): Promise<any[]> {
  try {
    const res = await apiClient.get(`${DJANGO_BASE}/api/stripboard/breakdown-listinig/`, {
      params: { screenplay: screenplayId },
    });
    return extractBreakdownListing(res);
  } catch {
    return [];
  }
}

export function parseBreakdownScene(s: any): BreakdownScene {
  if (typeof s === "string") {
    return {
      id: s,
      scene_number: 0,
      scene_label: "-",
      description: "",
      pages: "",
      shoot_locations: [],
      shoot_location: null,
      setting: "-",
      location: "-",
      elements_count: 0,
      notes: null,
      characters: [],
      preview: undefined,
      is_present: false,
      status: "",
      scene_heading: "",
      time_of_day: "",
      scene_description: "",
      is_completed: false,
      is_cancelled: false,
      cancellation_type: null,
      shooting_day: null,
      total_shooting_days: null,
      shooting_days: null,
    };
  }

  const heading = s.scene_heading ?? "";
  const timeOfDay = s.time_of_day ?? "";
  const setting = heading && timeOfDay
    ? `${heading.replace(/\.$/, "")} / ${timeOfDay}`
    : heading || timeOfDay || "-";
  return {
    id: String(s.id),
    scene_number: s.scene_number ?? 0,
    scene_label: s.scene_label || s.scene_heading || s.preview?.heading || s.name || "-",
    description: s.scene_description || s.description || "",
    pages: s.pages ?? "",
    shoot_locations: Array.isArray(s.shoot_locations)
      ? s.shoot_locations
      : s.shoot_location
        ? [s.shoot_location]
        : [],
    shoot_location: s.shoot_location ?? null,
    setting,
    location: Array.isArray(s.shoot_locations) && s.shoot_locations.length > 0
      ? s.shoot_locations
          .map((loc: any) => loc?.name)
          .filter(Boolean)
          .join(", ")
      : (s.shoot_location?.name ?? "-"),
    elements_count: s.elements_count ?? 0,
    notes: s.notes ?? null,
    characters: Array.isArray(s.elements) && s.elements.length > 0
      ? s.elements.map((el: any) => String(el.element_number)).filter(Boolean)
      : [],
    preview: s.preview,
    is_present: s.is_completed === true,
    status: String(s.status ?? ""),
    scene_heading: s.scene_heading ?? "",
    time_of_day: s.time_of_day ?? "",
    scene_description: s.scene_description ?? "",
    is_completed: s.is_completed === true,
    is_cancelled: s.is_cancelled === true,
    cancellation_type: s.cancellation_type ?? null,
    shooting_day:
      typeof s.shooting_day === "number"
        ? s.shooting_day
        : s.shooting_day == null
          ? null
          : Number(s.shooting_day),
    total_shooting_days:
      typeof s.total_shooting_days === "number"
        ? s.total_shooting_days
        : s.total_shooting_days == null
          ? null
          : Number(s.total_shooting_days),
    shooting_days:
      typeof s.shooting_days === "string" && s.shooting_days.trim()
        ? s.shooting_days.trim()
        : null,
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

export function normalizeStripboardDayStatus(value: any): string | undefined {
  const raw = String(value ?? "").trim().toLowerCase();
  if (!raw) return undefined;
  if (["completed", "complete", "published", "publish"].includes(raw)) return "completed";
  return raw;
}

export function parseDayCallSheet(cs: any): ApiCallSheet {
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

export function parseStripboardDay(d: any): StripboardDay {
 
  return {
    id: String(d.id),
    day: d.day ?? 0,
    day_progress: d.day_progress ?? status ?? "",
    date: d.shoot_date ?? d.shootDate ?? d.date ?? "",
    status: d.status ,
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
    total_days: typeof d.total_days === "number" ? d.total_days : undefined,
  };
}

export function parseStripboardMaster(m: any): StripboardMaster {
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

  const rawEventDetails = m.event_details ?? m.eventDetails ?? null;

  return {
    id: String(m.id),
    name: m.name ?? undefined,
    event: m.event ? String(m.event) : "",
    event_details: rawEventDetails
      ? {
          id: String(rawEventDetails.id ?? m.event ?? ""),
          name: String(rawEventDetails.name ?? ""),
        }
      : null,
    movie: m.movie ?? null,
    stripboard: stripboardDays.map(parseStripboardDay),
    is_published: Boolean(m.is_published),
  };
}