"use client";

import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import type { StripboardDay } from "@/store/useStripBoardStore";
import type { CallSheetOption } from "../types";
import { formatCallTime } from "@/components/schedule/stripboard/callSheetUtils";

interface UseCallSheetHeaderStateParams {
  currentDay: StripboardDay;
  cached?: any;
  activePreviewCallSheet: any;
  activeCallSheet?: CallSheetOption;
}

export function useCallSheetHeaderState({
  currentDay,
  cached,
  activePreviewCallSheet,
  activeCallSheet,
}: UseCallSheetHeaderStateParams) {
  function defaultCall() {
    if (cached?.generalCall) return cached.generalCall;
    const value = currentDay.call_sheets[0]?.from_time?.slice(0, 5);
    return value
      ? `${value} ${parseInt(value, 10) < 12 ? "AM" : "PM"}`
      : "07:00 AM";
  }

  function defaultWrap() {
    if (cached?.estWrap) return cached.estWrap;
    const value = currentDay.call_sheets[0]?.to_time?.slice(0, 5);
    return value
      ? `${value} ${parseInt(value, 10) < 12 ? "AM" : "PM"}`
      : "06:00 PM";
  }

  const [generalCall, setGeneralCall] = useState(defaultCall);
  const [readyToShoot, setReadyToShoot] = useState(
    cached?.readyToShoot ?? "08:00 AM",
  );
  const [lunchStart] = useState(cached?.lunchStart ?? "01:00 PM");
  const [lunchEnd] = useState(cached?.lunchEnd ?? "02:00 PM");
  const [estWrap, setEstWrap] = useState(defaultWrap);
  const [directorName, setDirectorName] = useState(
    cached?.directorName ?? "",
  );
  const [producerName, setProducerName] = useState(
    cached?.producerName ?? "",
  );

  const syncedHeaderSourceRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activePreviewCallSheet) return;
    const sourceKey = `${currentDay.id}:${activePreviewCallSheet.id}`;
    if (syncedHeaderSourceRef.current === sourceKey) return;

    syncedHeaderSourceRef.current = sourceKey;
    setDirectorName(activePreviewCallSheet.director ?? "");
    setProducerName(activePreviewCallSheet.producer ?? "");
  }, [activePreviewCallSheet, currentDay.id]);

  const activeGeneralCall =
    formatCallTime(activeCallSheet?.from_time) || generalCall;
  const activeEstWrap =
    formatCallTime(activeCallSheet?.to_time) || estWrap;

  return {
    productionName: activePreviewCallSheet?.production ?? "",
    movieTitle: activePreviewCallSheet?.movie ?? "",
    directorName,
    setDirectorName,
    producerName,
    setProducerName,
    generalCall,
    setGeneralCall,
    readyToShoot,
    setReadyToShoot,
    lunchStart,
    lunchEnd,
    estWrap,
    setEstWrap,
    activeGeneralCall,
    activeEstWrap,
    dateLabel: format(
      parseISO(currentDay.date),
      "EEEE, d MMM yyyy",
    ).toUpperCase(),
  };
}

export type CallSheetHeaderController = ReturnType<
  typeof useCallSheetHeaderState
>;
