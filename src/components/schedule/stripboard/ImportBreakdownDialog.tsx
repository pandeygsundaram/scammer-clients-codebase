"use client";

import { useState, useEffect } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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

type Step = "setup" | "pick-event" | "creating";

interface ApiEvent {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  phase?: { id: string; name: string };
  category?: { id: string; name: string };
}

export default function ImportBreakdownDialog({ open, movieId, onClose, onCreated }: Props) {
  const { createStripboard, loading } = useStripBoardStore();
  const { timelines, fetchTimelines } = useScheduleStore();

  const [step, setStep] = useState<Step>("setup");
  const [boardName, setBoardName] = useState("");
  const [selectedTimelineId, setSelectedTimelineId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [timelinesLoading, setTimelinesLoading] = useState(false);
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  // Reset on open
  useEffect(() => {
    if (!open) return;
    setStep("setup");
    setBoardName("");
    setSelectedTimelineId(null);
    setSelectedEventId(null);
    setEvents([]);
    if (timelines.length === 0) {
      setTimelinesLoading(true);
      fetchTimelines(movieId).finally(() => setTimelinesLoading(false));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function loadEventsFromTimeline(timelineId: string) {
    setEventsLoading(true);
    setEvents([]);
    setSelectedEventId(null);
    try {
      const res: any = await apiClient.get(DJANGO_SCHEDULE.timeline(timelineId));
      const detail = res?.data?.data ?? res?.data ?? res;
      const extracted: ApiEvent[] = [];
      (detail?.phases ?? []).forEach((p: any) => {
        (p.categories ?? []).forEach((c: any) => {
          (c.events ?? []).forEach((e: any) => {
            const start_date = e.start_date ?? e.startDate ?? "";
            const end_date = e.end_date ?? e.endDate ?? "";
            if (!start_date || !end_date) return;
            extracted.push({
              id: String(e.id),
              name: e.name ?? "",
              start_date,
              end_date,
              phase: { id: String(p.id), name: p.name },
              category: { id: String(c.id), name: c.name },
            });
          });
        });
      });
      setEvents(extracted);
    } catch (e: any) {
      console.error("loadEventsFromTimeline error:", e?.message);
    } finally {
      setEventsLoading(false);
    }
  }

  async function handleCreate() {
    if (!selectedEventId) return;
    setStep("creating");
    const id = await createStripboard(selectedEventId, [], boardName);
    if (id) {
      onCreated();
    } else {
      setStep("pick-event");
    }
  }

  const canGoToEvents = !!selectedTimelineId && !!boardName.trim();
  const canCreate = !!selectedEventId;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl p-0 rounded-2xl overflow-hidden gap-0 max-h-[90vh] flex flex-col">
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
            <p className="text-sm text-gray-400 mt-0.5">
              {step === "setup" && "Name your board and pick a timeline"}
              {step === "pick-event" && "Select an event from the timeline"}
              {step === "creating" && "Creating your stripboard..."}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6">

          {/* Step 1: name + timeline */}
          {step === "setup" && (
            <div className="space-y-6">
              {/* Name */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Stripboard Name
                </p>
                <Input
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  placeholder="e.g. Week 1 Shoot"
                  autoFocus
                />
              </div>

              {/* Timeline */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">
                  Timeline
                </p>
                {timelinesLoading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                {!timelinesLoading && timelines.length === 0 && (
                  <div className="text-sm text-gray-400 text-center py-6">
                    No timelines found. Create one in the Schedule section first.
                  </div>
                )}
                <div className="space-y-2">
                  {timelines.map((tl) => (
                    <div
                      key={tl.id}
                      onClick={() => setSelectedTimelineId(tl.id)}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                        selectedTimelineId === tl.id ? "border-indigo-400 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedTimelineId === tl.id ? "border-indigo-500" : "border-gray-300"}`}>
                        {selectedTimelineId === tl.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                      </div>
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: tl.color ? tl.color + "22" : "#6366f122" }}
                      >
                        <Layers className="w-4 h-4" style={{ color: tl.color ?? "#6366f1" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{tl.name}</p>
                        <span className="text-[11px] text-gray-400 capitalize">{tl.type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: pick event */}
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
                  No events with dates found in this timeline.
                </div>
              )}
              <div className="space-y-2">
                {events.map((ev) => {
                  const days = differenceInDays(parseISO(ev.end_date), parseISO(ev.start_date)) + 1;
                  return (
                    <div
                      key={ev.id}
                      onClick={() => setSelectedEventId(ev.id)}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                        selectedEventId === ev.id ? "border-indigo-400 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedEventId === ev.id ? "border-indigo-500" : "border-gray-300"}`}>
                        {selectedEventId === ev.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                        <CalendarDays className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{ev.name}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          {ev.phase && <span className="text-[11px] text-gray-400">{ev.phase.name}</span>}
                          {ev.category && <span className="text-[11px] text-gray-400">{ev.category.name}</span>}
                          {days > 0 && <span className="text-[11px] text-gray-400">{days} day{days !== 1 ? "s" : ""}</span>}
                        </div>
                      </div>
                      <span className="text-[11px] text-gray-400 shrink-0">
                        {format(parseISO(ev.start_date), "MMM d")} – {format(parseISO(ev.end_date), "MMM d")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Creating */}
          {step === "creating" && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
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
            {step === "pick-event" && (
              <button
                onClick={() => setStep("setup")}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-3 py-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}

            {step === "setup" && (
              <button
                onClick={() => {
                  loadEventsFromTimeline(selectedTimelineId!);
                  setStep("pick-event");
                }}
                disabled={!canGoToEvents}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === "pick-event" && (
              <button
                onClick={handleCreate}
                disabled={!canCreate || loading}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Create Stripboard
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
