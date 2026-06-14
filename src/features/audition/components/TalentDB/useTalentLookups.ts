import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

// Probe the common list-response envelopes this backend uses.
const unwrapList = (res: any): any[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.results)) return res.data.results;
  if (Array.isArray(res?.results)) return res.results;
  return [];
};

const toIdNameMap = (res: any): Record<string, string> => {
  const map: Record<string, string> = {};
  unwrapList(res).forEach((item: any) => {
    if (item?.id) map[item.id] = item.name;
  });
  return map;
};

/**
 * Resolve a lookup value to a display name: a nested `{ name }`, an id
 * looked up in the id→name map, or — if nothing matches — whatever raw value
 * is present (it may already be a name).
 */
export const resolveLookupName = (
  val: any,
  map: Record<string, string>,
): string => {
  if (!val) return "";
  if (typeof val === "object") return val.name ?? "";
  return map[val] ?? String(val);
};

/**
 * Shared lookups for the Talent Database — state, city and gender lists,
 * each reduced to an id→name map. Reuses the shared list endpoints/models;
 * `staleTime: Infinity` so they load once and cache for the session.
 */
export function useTalentLookups() {
  const { data: stateRes } = useQuery({
    queryKey: ["talent-db-state-list"],
    queryFn: () => api.get("/hoarding/state-list/?paginate=false"),
    staleTime: Infinity,
  });
  const { data: cityRes } = useQuery({
    queryKey: ["talent-db-city-list"],
    queryFn: () => api.get("/hoarding/city-list/?paginate=false"),
    staleTime: Infinity,
  });
  const { data: genderRes } = useQuery({
    queryKey: ["talent-db-gender-category"],
    queryFn: () =>
      api.get("/audition-projects/gender-category/?paginate=False"),
    staleTime: Infinity,
  });

  const stateMap = useMemo(() => toIdNameMap(stateRes), [stateRes]);
  const cityMap = useMemo(() => toIdNameMap(cityRes), [cityRes]);
  const genderMap = useMemo(() => toIdNameMap(genderRes), [genderRes]);

  return { stateMap, cityMap, genderMap };
}
