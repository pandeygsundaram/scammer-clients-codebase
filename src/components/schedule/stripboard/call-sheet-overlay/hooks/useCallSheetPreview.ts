"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { asApiList } from "../utils";

interface UseCallSheetPreviewParams {
  activeStripboardId?: string | null;
  dayId: string;
  callSheetCount: number;
}

export function useCallSheetPreview({
  activeStripboardId,
  dayId,
  callSheetCount,
}: UseCallSheetPreviewParams) {
  const [previewDay, setPreviewDay] = useState<any>(null);

  const fetchLatestPreviewDay = useCallback(async () => {
    if (!activeStripboardId) return null;

    const response: any = await apiClient.get(
      DJANGO_STRIPBOARD.previewV2ByStripboard(activeStripboardId),
    );

    const days = asApiList(response);
    return days.find((item: any) => item.id === dayId) ?? null;
  }, [activeStripboardId, dayId]);

  const refreshPreviewDay = useCallback(async () => {
    try {
      const latestDay = await fetchLatestPreviewDay();
      setPreviewDay(latestDay);
      return latestDay;
    } catch {
      toast.error("Failed to load call sheet preview. Please try again.");
      return null;
    }
  }, [fetchLatestPreviewDay]);

  useEffect(() => {
    void refreshPreviewDay();
  }, [refreshPreviewDay, callSheetCount]);

  return {
    previewDay,
    setPreviewDay,
    fetchLatestPreviewDay,
    refreshPreviewDay,
  };
}
