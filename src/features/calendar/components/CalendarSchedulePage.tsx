"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCalendarSchedule } from "../api/queries";
import { CALENDAR_ROLES, type CalendarRoleKey } from "../config";
import type { CalendarEventRow, CalendarViewMode } from "../types";
import {
  addDays,
  groupEventsByDate,
  monthGridDays,
  shiftAnchor,
  startOfWeek,
  toISODate,
  windowForView,
} from "../utils";
import { AgendaView } from "./AgendaView";
import { CalendarKpis } from "./CalendarKpis";
import { CalendarLegend } from "./CalendarLegend";
import { CalendarToolbar } from "./CalendarToolbar";
import { DayEventsPanel } from "./DayEventsPanel";
import { DayView } from "./DayView";
import { EventDetailModal } from "./EventDetailModal";
import { MonthView } from "./MonthView";
import { WeekView } from "./WeekView";
import { useDebouncedValue } from "../useDebouncedValue";

/**
 * The Calendar & Schedule screen, shared by all four roles.
 *
 * Everything role-specific lives in `CALENDAR_ROLES[role]` (scope, copy) or
 * comes back from the API (`filters.types`), so this component has no
 * per-role branching.
 *
 * Layout rule from the design: Month keeps a 340px side panel listing the
 * selected date; Week, Day and Agenda drop it and take the full width.
 */
export function CalendarSchedulePage({ role }: { role: CalendarRoleKey }) {
  const config = CALENDAR_ROLES[role];

  const [view, setView] = useState<CalendarViewMode>("month");
  const [anchor, setAnchor] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string>(() => toISODate(new Date()));
  const [searchInput, setSearchInput] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openEvent, setOpenEvent] = useState<CalendarEventRow | null>(null);

  // Typing must not fire a request per keystroke; the window params already
  // change often enough on their own.
  const search = useDebouncedValue(searchInput, 350);

  const { start, end } = useMemo(() => windowForView(view, anchor), [view, anchor]);

  const query = useCalendarSchedule({
    scope: config.scope,
    start_date: toISODate(start),
    end_date: toISODate(end),
    type: typeFilter,
    status: statusFilter,
    search,
  });

  const data = query.data;
  // Memoised so the empty-array fallback does not create a new identity every
  // render and invalidate the grouping below.
  const events = useMemo(() => data?.events ?? [], [data]);
  const today = useMemo(() => new Date(), []);
  const todayIso = data?.window.today ?? toISODate(today);

  const eventsByDate = useMemo(
    () => groupEventsByDate(events, start, end),
    [events, start, end],
  );

  const weekDays = useMemo(() => {
    const first = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(first, i));
  }, [anchor]);

  const goToday = () => {
    const now = new Date();
    setAnchor(now);
    setSelectedDate(toISODate(now));
  };

  const showSidePanel = view === "month";

  return (
    // A div, not <main>: the cast-crew layout already wraps children in a
    // <main>, and nesting landmarks is invalid. This is also the scroll
    // container the side panel's `sticky` positions against.
    <div className="flex-1 overflow-y-auto bg-gray-50/60">
      <div className="p-5 space-y-4 mx-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[26px] text-zinc-900 leading-tight" style={{ fontWeight: 700 }}>
              {config.title}
            </h1>
            <p className="text-[13px] text-zinc-500 mt-0.5">{config.subtitle}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={goToday}
            className="h-9 gap-1.5 rounded-xl text-[13px] shrink-0"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Today
          </Button>
        </div>

        {query.isError ? (
          <Card className="rounded-2xl border-red-200 bg-red-50/50">
            <CardContent className="py-10 flex flex-col items-center gap-2 text-center">
              <AlertCircle className="h-6 w-6 text-red-400" />
              <p className="text-[13px] text-red-700" style={{ fontWeight: 500 }}>
                Could not load the calendar
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => query.refetch()}
                className="mt-1 h-8 rounded-lg text-[12px]"
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {data ? (
              <CalendarKpis
                summary={data.summary}
                itemNoun={config.itemNoun}
                showUtilization={config.showUtilization}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-[108px] rounded-xl" />
                ))}
              </div>
            )}

            <CalendarToolbar
              view={view}
              onViewChange={setView}
              anchor={anchor}
              onPrev={() => setAnchor((a) => shiftAnchor(view, a, -1))}
              onNext={() => setAnchor((a) => shiftAnchor(view, a, 1))}
              search={searchInput}
              onSearchChange={setSearchInput}
              searchPlaceholder={config.searchPlaceholder}
              typeOptions={data?.filters.types ?? []}
              typeValue={typeFilter}
              onTypeChange={setTypeFilter}
              statusOptions={data?.filters.statuses ?? []}
              statusValue={statusFilter}
              onStatusChange={setStatusFilter}
            />

            <CalendarLegend
              legendLabel={config.legendLabel}
              typeOptions={data?.filters.types ?? []}
              statusOptions={data?.filters.statuses ?? []}
              activeType={typeFilter}
              onTypeChange={setTypeFilter}
            />

            {!data && query.isLoading ? (
              <Skeleton className="h-[620px] rounded-2xl" />
            ) : (
              <div
                className={
                  showSidePanel
                    ? "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-4 items-start"
                    : ""
                }
              >
                {view === "month" && (
                  <MonthView
                    days={monthGridDays(anchor)}
                    anchor={anchor}
                    today={today}
                    eventsByDate={eventsByDate}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    onOpenEvent={setOpenEvent}
                  />
                )}

                {view === "week" && (
                  <WeekView
                    days={weekDays}
                    today={today}
                    eventsByDate={eventsByDate}
                    onOpenEvent={setOpenEvent}
                  />
                )}

                {view === "day" && (
                  <DayView
                    date={anchor}
                    today={today}
                    events={eventsByDate[toISODate(anchor)] ?? []}
                    itemNoun={config.itemNoun}
                    onOpenEvent={setOpenEvent}
                  />
                )}

                {view === "agenda" && (
                  <AgendaView
                    events={events}
                    todayIso={todayIso}
                    itemNoun={config.itemNoun}
                    onOpenEvent={setOpenEvent}
                  />
                )}

                {showSidePanel && (
                  <DayEventsPanel
                    selectedDate={selectedDate}
                    todayIso={todayIso}
                    events={eventsByDate[selectedDate] ?? []}
                    itemNoun={config.itemNoun}
                    onOpenEvent={setOpenEvent}
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      <EventDetailModal
        event={openEvent}
        open={!!openEvent}
        onOpenChange={(next) => {
          if (!next) setOpenEvent(null);
        }}
      />
    </div>
  );
}
