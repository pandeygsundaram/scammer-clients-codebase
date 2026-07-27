"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type {
  CallSheetCastRow,
  CallSheetCrewRow,
  StripboardDay,
} from "@/store/useStripBoardStore";
import type { CallSheetOption, DeptCard } from "../types";
import { isRealCallSheet, toApiTime } from "../utils";

interface UseCallSheetActionsParams {
  currentDay: StripboardDay;
  activeStripboardId?: string | null;
  activeCallSheetId: string;
  castRows: CallSheetCastRow[];
  crewRows: CallSheetCrewRow[];
  departmentCards: DeptCard[];
  generalNotes: string;
  lunchStart: string;
  lunchEnd: string;
  showSuccessOnPublished: boolean;
  publishDay: (dayId: string) => Promise<boolean>;
  publishStripboard: (stripboardId: string, payload: any[]) => Promise<any>;
}

export function useCallSheetActions({
  currentDay,
  activeStripboardId,
  activeCallSheetId,
  castRows,
  crewRows,
  departmentCards,
  generalNotes,
  lunchStart,
  lunchEnd,
  showSuccessOnPublished,
  publishDay,
  publishStripboard,
}: UseCallSheetActionsParams) {
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(
    showSuccessOnPublished && currentDay.status === "completed",
  );

  const totalPages = currentDay.scenes.reduce((total, placement) => {
    const pages = parseFloat(placement.breakdown?.pages ?? "0");
    return total + (Number.isNaN(pages) ? 0 : pages);
  }, 0);

  function downloadPDF() {
    const content = document.getElementById("call-sheet-printable");
    if (!content) return;

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;

    win.document.write(`
      <html><head><title>Call Sheet – Day ${currentDay.day}</title>
      <style>
        body { font-family: sans-serif; padding: 24px; color: #111; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { padding: 6px 10px; border-bottom: 1px solid #eee; text-align: left; }
        th { font-weight: 700; font-size: 10px; text-transform: uppercase; color: #666; }
        h1 { font-size: 20px; font-weight: 900; margin-bottom: 4px; }
        h2 { font-size: 13px; font-weight: 700; margin: 16px 0 8px; color: #444; }
        .meta { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 16px; background: #f9fafb; padding: 12px; border-radius: 8px; }
        .meta-label { font-size: 10px; text-transform: uppercase; color: #9ca3af; font-weight: 700; }
        .meta-val { font-weight: 600; }
      </style></head><body>${content.innerHTML}</body></html>
    `);

    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  }

  async function publish() {
    setPublishing(true);
    const dayPublished = await publishDay(currentDay.id);

    if (activeStripboardId && isRealCallSheet(activeCallSheetId)) {
      const payload = [
        {
          id: currentDay.id,
          note: generalNotes,
          interval: {
            title: "Lunch",
            time: `${lunchStart} to ${lunchEnd}`,
          },
          casts: castRows.map((row) => ({
            character: row.character,
            artist: row.artist,
            ...(toApiTime(row.pickup)
              ? { pickup_time: toApiTime(row.pickup) }
              : {}),
            ...(toApiTime(row.onSet)
              ? { onset_time: toApiTime(row.onSet) }
              : {}),
          })),
          crews: crewRows.map((row) => ({
            department: row.dept,
            role: row.role,
            name: row.name,
            ...(toApiTime(row.pickup)
              ? { pickup_time: toApiTime(row.pickup) }
              : {}),
            ...(toApiTime(row.onSet)
              ? { onset_time: toApiTime(row.onSet) }
              : {}),
          })),
          department_requirements: departmentCards
            .filter((card) => card.description.trim())
            .map(({ name, description }) => ({ name, description })),
        },
      ];

      void publishStripboard(activeStripboardId, payload);
    }

    setPublishing(false);
    if (dayPublished) {
      setPublished(true);
    } else {
      toast.error("Failed to publish call sheet. Please try again.");
    }
  }

  return {
    publishing,
    published,
    totalPages,
    downloadPDF,
    publish,
  };
}

export type CallSheetActionsController = ReturnType<typeof useCallSheetActions>;
