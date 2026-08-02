"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import type { StripboardDay } from "@/store/useStripBoardStore";
import type { CallSheetOption } from "../types";
import { formatCallTime } from "@/components/schedule/stripboard/callSheetUtils";

interface UseCallSheetNavigationParams {
  currentDay: StripboardDay;
  fallbackCallSheets: StripboardDay["call_sheets"];
  previewDay: any;
  switchSceneCallSheet: (
    placementId: string,
    dayId: string,
    targetCallSheetId: string,
  ) => Promise<boolean>;
  refreshPreviewDay: () => Promise<any>;
}

export function useCallSheetNavigation({
  currentDay,
  fallbackCallSheets,
  previewDay,
  switchSceneCallSheet,
  refreshPreviewDay,
}: UseCallSheetNavigationParams) {
  const rawCallSheetOptions: CallSheetOption[] =
    previewDay?.stripboard_callsheets?.length
      ? previewDay.stripboard_callsheets
      : fallbackCallSheets ?? [];

  const callSheetOptions = useMemo(
    () =>
      rawCallSheetOptions.map((sheet, index) => ({
        id: sheet.id || `call-sheet-${index}`,
        name: sheet.name || `Call Sheet ${index + 1}`,
        from_time: sheet.from_time,
        to_time: sheet.to_time,
        label: sheet.label,
      })),
    [rawCallSheetOptions],
  );

  const [activeCallSheetId, setActiveCallSheetId] = useState(
    callSheetOptions[0]?.id ?? currentDay.call_sheets[0]?.id ?? "",
  );
  const [switchMenuPlacementId, setSwitchMenuPlacementId] = useState<
    string | null
  >(null);

  const sceneCallSheetIdMap = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    (previewDay?.stripboard_callsheets ?? []).forEach((callSheet: any) => {
      (callSheet.scenes ?? []).forEach((scene: any) => {
        if (scene.id) map[scene.id] = callSheet.id;
      });
    });
    return map;
  }, [previewDay]);

  useEffect(() => {
    if (!callSheetOptions.length) return;
    const isValid = callSheetOptions.some(
      (callSheet) => callSheet.id === activeCallSheetId,
    );
    if (!isValid) setActiveCallSheetId(callSheetOptions[0].id);
  }, [activeCallSheetId, callSheetOptions]);

  const activePreviewCallSheet = useMemo(() => {
    const sheets: any[] = previewDay?.stripboard_callsheets ?? [];
    return (
      sheets.find((sheet) => sheet.id === activeCallSheetId) ??
      sheets[0] ??
      null
    );
  }, [activeCallSheetId, previewDay]);

  const activeCallSheet =
    callSheetOptions.find((sheet) => sheet.id === activeCallSheetId) ??
    callSheetOptions[0];

  const fallbackCallSheetId = callSheetOptions[0]?.id ?? "";

  function callSheetTimeLabel(callSheet: CallSheetOption) {
    if (callSheet.label) return callSheet.label;
    const from = formatCallTime(callSheet.from_time);
    const to = formatCallTime(callSheet.to_time);
    if (from && to) return `${from}–${to}`;
    return from || to || "";
  }

  function getPlacementCallSheetId(
    placement: StripboardDay["scenes"][number],
  ) {
    const fromPreview = sceneCallSheetIdMap[placement.id];
    if (
      fromPreview &&
      callSheetOptions.some((sheet) => sheet.id === fromPreview)
    ) {
      return fromPreview;
    }

    const raw = placement.call_sheet;
    const rawId = typeof raw === "string" ? raw : (raw as any)?.id;
    if (rawId && callSheetOptions.some((sheet) => sheet.id === rawId)) {
      return rawId;
    }

    const label = placement.breakdown?.scene_label ?? "";
    const nightSheet = callSheetOptions.find((sheet) =>
      /night/i.test(sheet.name),
    );
    const daySheet =
      callSheetOptions.find((sheet) => /regular|day/i.test(sheet.name)) ??
      callSheetOptions[0];

    if (/\bNIGHT\b/i.test(label) && nightSheet) return nightSheet.id;
    return daySheet?.id ?? fallbackCallSheetId;
  }

  const activeScenePlacements = currentDay.scenes.filter(
    (placement) =>
      getPlacementCallSheetId(placement) ===
      (activeCallSheet?.id ?? fallbackCallSheetId),
  );

  const inactiveCallSheetOptions = callSheetOptions.filter(
    (sheet) => sheet.id !== (activeCallSheet?.id ?? activeCallSheetId),
  );

  async function switchScene(
    placementId: string,
    targetCallSheetId: string,
  ) {
    setSwitchMenuPlacementId(null);
    const targetCallSheet = callSheetOptions.find(
      (sheet) => sheet.id === targetCallSheetId,
    );

    const moved = await switchSceneCallSheet(
      placementId,
      currentDay.id,
      targetCallSheetId,
    );

    if (!moved) {
      toast.error("Failed to switch scene call sheet");
      return;
    }

    toast.success(
      `Scene moved to ${targetCallSheet?.name ?? "selected"} call`,
    );
    await refreshPreviewDay();
  }

  function handleSwitchClick(placementId: string) {
    if (!inactiveCallSheetOptions.length) return;

    if (callSheetOptions.length <= 2) {
      void switchScene(placementId, inactiveCallSheetOptions[0].id);
      return;
    }

    setSwitchMenuPlacementId((current) =>
      current === placementId ? null : placementId,
    );
  }

  return {
    callSheetOptions,
    activeCallSheetId,
    setActiveCallSheetId,
    activeCallSheet,
    activePreviewCallSheet,
    sceneCallSheetIdMap,
    activeScenePlacements,
    inactiveCallSheetOptions,
    activeSceneCount: activeScenePlacements.length,
    otherSceneCount: currentDay.scenes.length - activeScenePlacements.length,
    switchMenuPlacementId,
    callSheetTimeLabel,
    switchScene,
    handleSwitchClick,
  };
}

export type CallSheetNavigationController = ReturnType<
  typeof useCallSheetNavigation
>;
