"use client";

import { useState, useEffect } from "react";
import { FileText, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { format, parseISO, differenceInDays, eachDayOfInterval } from "date-fns";
import { useStripBoardStore, type ApiCallSheet, type ScreenplayItem, type BoardInput } from "@/store/useStripBoardStore";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  mode: "breakdown" | "blank";
  movieId: string;
  onClose: () => void;
  onCreated: () => void;
}

type Step = "pick-event" | "pick-screenplay" | "configure-days" | "creating";

// Raw API event shape (from GET /api/movie-schedule/events/)
interface ApiEvent {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  phase?: { id: string; name: string };
  category?: { id: string; name: string };
  status?: string;
}

export default function ImportBreakdownDialog({ open, mode, movieId, onClose, onCreated }: Props) {
  const { callSheets, screenplays, fetchCallSheets, fetchScreenplays, createStripboard, loading } = useStripBoardStore();

  const [step, setStep] = useState<Step>("pick-event");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedScreenplayId, setSelectedScreenplayId] = useState<string | null>(null);
  // Per-day call sheet selections: dayIndex → callSheetId[]
  const [dayCallSheets, setDayCallSheets] = useState<Record<number, string[]>>({});

  // Local events state — fetched directly so we don't depend on schedule page being visited
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  // Derive days from selected event's date range
  const selectedEvent = events.find((e) => e.id === selectedEventId);
  const eventDays: string[] =
    selectedEvent?.start_date && selectedEvent?.end_date
      ? eachDayOfInterval({
          start: parseISO(selectedEvent.start_date),
          end: parseISO(selectedEvent.end_date),
        }).map((d) => format(d, "yyyy-MM-dd"))
      : [];

  // Fetch all events (paginated) directly from API when dialog opens
  async function loadEvents() {
    setEventsLoading(true);
    try {
      let page = 1;
      let allRaw: ApiEvent[] = [];
      while (true) {
        const res: any = await apiClient.get(DJANGO_SCHEDULE.events(), { params: { page } });
        const payload = res?.data;
        const results: any[] = Array.isArray(payload?.results)
          ? payload.results
          : Array.isArray(payload)
          ? payload
          : [];
        allRaw = [...allRaw, ...results.map((e: any) => ({
          id: String(e.id),
          name: e.name ?? "",
          start_date: e.start_date ?? e.startDate ?? "",
          end_date: e.end_date ?? e.endDate ?? "",
          phase: e.phase,
          category: e.category,
          status: e.status,
        }))];
        const hasNext = payload?.page?.next != null || !!payload?.links?.next;
        if (!hasNext || results.length === 0) break;
        page++;
        if (page > 50) break;
      }
      // Only show events that have date ranges (needed to build shooting days)
      setEvents(allRaw.filter((e) => e.start_date && e.end_date));
    } catch (e: any) {
      console.error("loadEvents error:", e?.message);
    } finally {
      setEventsLoading(false);
    }
  }

  // Reset when dialog opens
  useEffect(() => {
    if (open) {
      setStep("pick-event");
      setSelectedEventId(null);
      setSelectedScreenplayId(null);
      setDayCallSheets({});
      fetchCallSheets();
      if (mode === "breakdown") fetchScreenplays(movieId);
      loadEvents();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Pre-select first call sheet for each day when eventDays changes
  useEffect(() => {
    if (eventDays.length > 0 && callSheets.length > 0) {
      const defaults: Record<number, string[]> = {};
      eventDays.forEach((_, i) => {
        defaults[i] = callSheets[0] ? [callSheets[0].id] : [];
      });
      setDayCallSheets(defaults);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventDays.length, callSheets.length]);

  function toggleCallSheet(dayIdx: number, csId: string) {
    setDayCallSheets((prev) => {
      const current = prev[dayIdx] ?? [];
      const updated = current.includes(csId)
        ? current.filter((id) => id !== csId)
        : [...current, csId];
      return { ...prev, [dayIdx]: updated };
    });
  }

  async function handleCreate() {
    if (!selectedEventId) return;
    setStep("creating");

    const boards: BoardInput[] = eventDays.map((date, i) => ({
      day: i + 1,
      date,
      call_sheets: (dayCallSheets[i] ?? []).map((csId) => ({ call_sheet: csId })),
    }));

    const id = await createStripboard(selectedEventId, boards);
    if (id) {
      onCreated();
    } else {
      setStep("configure-days");
    }
  }

  const canAdvanceFromEvent = !!selectedEventId && eventDays.length > 0;
  const isBreakdown = mode === "breakdown";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl p-0 rounded-2xl overflow-hidden gap-0 max-h-[90vh] flex flex-col">
        <VisuallyHidden><DialogTitle>Create Stripboard</DialogTitle></VisuallyHidden>

        {/* Header */}
        <div className="flex items-center gap-4 px-8 pt-7 pb-5 border-b border-gray-100">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {isBreakdown ? "Create from Breakdown" : "Create Blank Schedule"}
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {step === "pick-event" && "Select a schedule event to build the stripboard around"}
              {step === "pick-screenplay" && "Select a screenplay breakdown for scenes"}
              {step === "configure-days" && `Configure call times for ${eventDays.length} shooting day${eventDays.length !== 1 ? "s" : ""}`}
              {step === "creating" && "Creating your stripboard..."}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* Step: pick-event */}
          {step === "pick-event" && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Schedule Events
              </p>
              {eventsLoading && (
                <div className="flex items-center justify-center py-8">
                  <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {!eventsLoading && events.length === 0 && (
                <div className="text-sm text-gray-400 text-center py-8">
                  No schedule events found. Create events in the Schedule timeline first.
                </div>
              )}
              <div className="space-y-2">
                {events.map((ev) => {
                  const days =
                    ev.start_date && ev.end_date
                      ? differenceInDays(parseISO(ev.end_date), parseISO(ev.start_date)) + 1
                      : 0;
                  return (
                    <div
                      key={ev.id}
                      onClick={() => setSelectedEventId(ev.id)}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                        selectedEventId === ev.id ? "border-indigo-400 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedEventId === ev.id ? "border-indigo-500" : "border-gray-300"}`}>
                        {selectedEventId === ev.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <CalendarDays className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{ev.name}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          {ev.phase && (
                            <span className="text-[11px] text-gray-400">{ev.phase.name}</span>
                          )}
                          {ev.category && (
                            <span className="text-[11px] text-gray-400">{ev.category.name}</span>
                          )}
                          {days > 0 && (
                            <span className="text-[11px] text-gray-400">{days} day{days !== 1 ? "s" : ""}</span>
                          )}
                        </div>
                      </div>
                      {ev.start_date && (
                        <span className="text-[11px] text-gray-400 flex-shrink-0">
                          {format(parseISO(ev.start_date), "MMM d")} – {ev.end_date ? format(parseISO(ev.end_date), "MMM d") : ""}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step: pick-screenplay (breakdown mode only) */}
          {step === "pick-screenplay" && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Select Screenplay
              </p>
              {screenplays.length === 0 && (
                <div className="text-sm text-gray-400 text-center py-8">No screenplays found for this movie.</div>
              )}
              <div className="space-y-3">
                {screenplays.map((sp) => (
                  <div
                    key={sp.id}
                    onClick={() => setSelectedScreenplayId(sp.id)}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                      selectedScreenplayId === sp.id ? "border-indigo-400 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedScreenplayId === sp.id ? "border-indigo-500" : "border-gray-300"}`}>
                      {selectedScreenplayId === sp.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-800 flex-1 truncate">{sp.title ?? sp.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step: configure-days */}
          {step === "configure-days" && (
            <div className="space-y-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                Shooting Days — Select Call Times
              </p>
              {eventDays.map((date, i) => (
                <div key={date} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {format(parseISO(date), "EEE, MMM d yyyy")}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {callSheets.map((cs) => {
                      const selected = (dayCallSheets[i] ?? []).includes(cs.id);
                      return (
                        <button
                          key={cs.id}
                          onClick={() => toggleCallSheet(i, cs.id)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                            selected
                              ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                              : "border-gray-200 text-gray-600 hover:border-indigo-300"
                          }`}
                        >
                          {cs.name}
                          <span className="ml-1.5 font-normal opacity-70">
                            {cs.from_time.slice(0, 5)}–{cs.to_time.slice(0, 5)}
                          </span>
                        </button>
                      );
                    })}
                    {callSheets.length === 0 && (
                      <p className="text-xs text-gray-400">No call sheets available.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step: creating */}
          {step === "creating" && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500">Creating your stripboard...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {step !== "pick-event" && step !== "creating" && (
              <button
                onClick={() => {
                  if (step === "configure-days") setStep(isBreakdown ? "pick-screenplay" : "pick-event");
                  if (step === "pick-screenplay") setStep("pick-event");
                }}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-3 py-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}

            {step === "pick-event" && (
              <button
                onClick={() => setStep(isBreakdown ? "pick-screenplay" : "configure-days")}
                disabled={!canAdvanceFromEvent}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === "pick-screenplay" && (
              <button
                onClick={() => setStep("configure-days")}
                disabled={!selectedScreenplayId}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === "configure-days" && (
              <button
                onClick={handleCreate}
                disabled={loading}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Create Stripboard
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
