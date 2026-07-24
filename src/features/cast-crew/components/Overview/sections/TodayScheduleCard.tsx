"use client";

import React from "react";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import {
  SectionCard,
  SectionEmpty,
  to12Hour,
  type CastScheduleEvent,
} from "@/features/dashboard";

/** Timeline dot colour by event type. */
function dotColor(type: CastScheduleEvent["type"]): string {
  switch (type) {
    case "audition":
      return "#2563EB";
    case "rehearsal":
    case "narration":
      return "#4F46E5";
    case "fitting":
    case "shoot":
      return "#D97706";
    default:
      return "#71717A";
  }
}

function EventRow({
  event,
  isLast,
}: {
  event: CastScheduleEvent;
  isLast: boolean;
}) {
  const time = to12Hour(event.time);
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span
          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white"
          style={{ backgroundColor: dotColor(event.type) }}
        />
        {!isLast ? <span className="w-px flex-1 bg-zinc-200" /> : null}
      </div>

      <div className={isLast ? "pb-1" : "pb-5"}>
        <h4 className="text-[14px] font-semibold text-zinc-900">
          {event.title}
        </h4>
        {event.project ? (
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            {event.project}
          </p>
        ) : null}
        <div className="mt-1.5 space-y-1 text-[13px] font-medium text-zinc-500">
          {time ? (
            <div className="flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
              <span>Today, {time}</span>
            </div>
          ) : null}
          {event.location ? (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-zinc-400" />
              <span>{event.location}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function TodayScheduleCard({
  events,
}: {
  events: CastScheduleEvent[];
}) {
  const remaining = events.length;
  return (
    <SectionCard
      title="Today's Schedule"
      action={{ label: "View all", href: "/cast-crew/smart-calendar" }}
    >
      <p className="-mt-2 mb-4 text-sm text-zinc-500">
        {remaining} {remaining === 1 ? "event" : "events"} remaining
      </p>
      {events.length === 0 ? (
        <SectionEmpty message="Nothing scheduled for today." />
      ) : (
        <div>
          {events.map((event, index) => (
            <EventRow
              key={event.id}
              event={event}
              isLast={index === events.length - 1}
            />
          ))}
        </div>
      )}
      <Link
        href="/cast-crew/smart-calendar"
        className="mt-4 flex w-full items-center justify-center rounded-lg border border-zinc-200 bg-white py-2 text-[13px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-50"
      >
        View Full Calendar
      </Link>
    </SectionCard>
  );
}
