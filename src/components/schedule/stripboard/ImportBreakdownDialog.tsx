"use client";

import { useState, useEffect } from "react";
import { CalendarDays, FileText, Layers } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { format, parseISO, differenceInDays } from "date-fns";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useScheduleStore } from "@/store/useScheduleStore";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  mode: "breakdown" | "blank";
  movieId: string;
  onClose: () => void;
  onCreated: () => void;
}

interface ApiEvent {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
}

export default function ImportBreakdownDialog({ open, movieId, onClose, onCreated }: Props) {
  const { createStripboard, fetchScreenplays, screenplays, loading } = useStripBoardStore();
  const { timelines, fetchTimelines } = useScheduleStore();

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedEventId(null);
    setEvents([]);
    setDataLoading(true);

    const jobs: Promise<any>[] = [];
    if (screenplays.length === 0) jobs.push(fetchScreenplays(movieId));
    if (timelines.length === 0) jobs.push(fetchTimelines(movieId));

    Promise.all(jobs).then(() => {
      // Load events from all timelines
      const tls = useScheduleStore.getState().timelines;
      return Promise.all(
        tls.map((tl) =>
          apiClient.get(DJANGO_SCHEDULE.timeline(tl.id)).then((res: any) => {
            const detail = res?.data?.data ?? res?.data ?? res;
            const extracted: ApiEvent[] = [];
            (detail?.phases ?? []).forEach((p: any) => {
              (p.categories ?? []).forEach((c: any) => {
                (c.events ?? []).forEach((e: any) => {
                  const start_date = e.start_date ?? e.startDate ?? "";
                  const end_date = e.end_date ?? e.endDate ?? "";
                  if (!start_date || !end_date) return;
                  extracted.push({ id: String(e.id), name: e.name ?? "", start_date, end_date });
                });
              });
            });
            return extracted;
          }).catch(() => [] as ApiEvent[])
        )
      ).then((results) => {
        const all = results.flat();
        setEvents(all);
        if (all.length === 1) setSelectedEventId(all[0].id);
      });
    }).finally(() => setDataLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleCreate() {
    if (!selectedEventId) return;
    setCreating(true);
    const id = await createStripboard(selectedEventId, []);
    setCreating(false);
    if (id) onCreated();
  }

  const screenplay = screenplays[0];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 rounded-2xl overflow-hidden gap-0 max-h-[90vh] flex flex-col">
        <VisuallyHidden><DialogTitle>Create Stripboard</DialogTitle></VisuallyHidden>

        {/* Header */}
        <div className="flex items-center gap-4 px-8 pt-7 pb-5 border-b border-gray-100">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Create Stripboard</h2>
            <p className="text-sm text-gray-400 mt-0.5">Select a screenplay and an event to get started</p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {dataLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Screenplay */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Screenplay</p>
                {screenplay ? (
                  <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-indigo-400 bg-indigo-50">
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-indigo-500" />
                    </div>
                    <p className="text-sm font-semibold text-gray-800 truncate">
                      {screenplay.title ?? screenplay.name ?? "Untitled Screenplay"}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-3">No screenplay found for this project.</p>
                )}
              </div>

              {/* Event */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Production Event</p>
                {events.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-3">
                    No events found. Create one in the Schedule section first.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {events.map((ev) => {
                      const days = differenceInDays(parseISO(ev.end_date), parseISO(ev.start_date)) + 1;
                      const selected = selectedEventId === ev.id;
                      return (
                        <div
                          key={ev.id}
                          onClick={() => setSelectedEventId(ev.id)}
                          className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                            selected ? "border-indigo-400 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? "border-indigo-500" : "border-gray-300"}`}>
                            {selected && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                          </div>
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                            <CalendarDays className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{ev.name}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {format(parseISO(ev.start_date), "MMM d")} – {format(parseISO(ev.end_date), "MMM d")} · {days} day{days !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!selectedEventId || !screenplay || creating || loading}
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
          >
            {creating ? "Creating…" : "Create Stripboard"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
