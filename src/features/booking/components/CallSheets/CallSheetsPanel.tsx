"use client";

import { CalendarDays, MapPin } from "lucide-react";

import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useCallSheetsQuery } from "../../lib/api/queries";
import type { CallSheetStatus } from "../../lib/utils/types";

const STATUS_STYLES: Record<CallSheetStatus, string> = {
  draft: "bg-gray-100 text-gray-600",
  published: "bg-blue-50 text-blue-600",
  sent: "bg-green-50 text-green-600",
};

export default function CallSheetsPanel() {
  const movieId = useSelectedMovieId();
  const projectId = movieId || "demo-project";
  const { data: callSheets = [], isLoading } = useCallSheetsQuery(projectId);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#202224]">Call Sheets</h1>
          <p className="text-sm text-gray-500">Daily shoot-day call sheets for cast and crew.</p>
        </div>
        <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" disabled>
          + New Call Sheet
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : callSheets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          No call sheets yet.
        </div>
      ) : (
        <div className="space-y-3">
          {callSheets.map((cs) => (
            <div key={cs.id} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#202224]">{cs.title}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[cs.status]}`}>
                    {cs.status}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{cs.date}{cs.general_call_time ? ` · ${cs.general_call_time}` : ""}</span>
                  {cs.locations?.[0] && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{cs.locations[0]}</span>}
                  <span>{cs.scenes?.length ?? 0} scenes</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
