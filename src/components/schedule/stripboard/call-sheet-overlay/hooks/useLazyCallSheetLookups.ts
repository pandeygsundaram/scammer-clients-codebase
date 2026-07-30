"use client";

import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { api } from "@/lib/api/client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { CastElement } from "@/components/schedule/stripboard/CastElementPicker";
import type {
  CrewElementGroup,
  DepartmentOption,
} from "../types";
import { asApiList, isRealCallSheet } from "../utils";

export function useLazyCallSheetLookups() {
  const [castElements, setCastElements] = useState<CastElement[]>([]);
  const [crewElementGroups, setCrewElementGroups] = useState<CrewElementGroup[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<DepartmentOption[]>([]);

  const castCache = useRef(new Map<string, CastElement[]>());
  const crewCache = useRef(new Map<string, CrewElementGroup[]>());
  const departmentCache = useRef<DepartmentOption[] | null>(null);

  const loadCastElements = useCallback(async (callSheetId: string) => {
    if (!isRealCallSheet(callSheetId)) {
      setCastElements([]);
      return false;
    }

    const cached = castCache.current.get(callSheetId);
    if (cached) {
      setCastElements(cached);
      return true;
    }

    try {
      const response: any = await apiClient.get(
        DJANGO_STRIPBOARD.castElements(callSheetId),
      );

      const elements = asApiList(response)
        .map((cast: any) => ({
          id: String(cast.id),
          character: cast.name ?? "",
          imageUrl: cast.image ?? cast.image_url ?? undefined,
          elementUnique: cast.element_unique ?? undefined,
        }))
        .filter((cast: CastElement) => cast.character.trim());

      castCache.current.set(callSheetId, elements);
      setCastElements(elements);
      return true;
    } catch {
      toast.error("Failed to load cast elements");
      return false;
    }
  }, []);

  const loadCrewElements = useCallback(async (callSheetId: string) => {
    if (!isRealCallSheet(callSheetId)) {
      setCrewElementGroups([]);
      return false;
    }

    const cached = crewCache.current.get(callSheetId);
    if (cached) {
      setCrewElementGroups(cached);
      return true;
    }

    try {
      const response: any = await apiClient.get(
        DJANGO_STRIPBOARD.crewElements(callSheetId),
      );

      const byDepartment: Record<string, CrewElementGroup["members"]> = {};

      asApiList(response).forEach((element: any) => {
        const department =
          element.department ?? element.sub_department ?? "General";

        if (!byDepartment[department]) byDepartment[department] = [];

        byDepartment[department].push({
          id: String(element.id),
          name: element.name ?? "Unnamed",
          role: element.sub_department ?? "",
          userId: element.user ? String(element.user) : undefined,
        });
      });

      const groups = Object.entries(byDepartment).map(
        ([department, members]) => ({
          dept: department,
          label: department,
          members,
        }),
      );

      crewCache.current.set(callSheetId, groups);
      setCrewElementGroups(groups);
      return true;
    } catch {
      toast.error("Failed to load crew elements");
      return false;
    }
  }, []);

  const loadDepartmentOptions = useCallback(async () => {
    if (departmentCache.current) {
      setDepartmentOptions(departmentCache.current);
      return true;
    }

    try {
      const response: any = await api.getWithParams("/department-list", {
        paginate: false,
      });

      const options = asApiList(response).map((department: any) => ({
        id: String(department.id),
        name: department.name ?? "",
      }));

      departmentCache.current = options;
      setDepartmentOptions(options);
      return true;
    } catch {
      toast.error("Failed to load departments");
      return false;
    }
  }, []);

  return {
    castElements,
    crewElementGroups,
    departmentOptions,
    loadCastElements,
    loadCrewElements,
    loadDepartmentOptions,
  };
}
