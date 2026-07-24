"use client";

import React from "react";
import Link from "next/link";
import {
  Camera,
  MapPin,
  Megaphone,
  Scissors,
  Shirt,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  SectionCard,
  SectionEmpty,
  to12Hour,
  type ProducerDashboard,
  type ScheduleEventType,
} from "@/features/dashboard";

type Schedule = ProducerDashboard["today_schedule"];

const EVENT_STYLE: Record<
  ScheduleEventType,
  { icon: React.ElementType; dot: string; chip: string }
> = {
  audition: { icon: Users, dot: "bg-blue-600", chip: "bg-blue-50 text-blue-600" },
  recce: {
    icon: MapPin,
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-600",
  },
  fitting: {
    icon: Shirt,
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-600",
  },
  shoot: {
    icon: Camera,
    dot: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-600",
  },
  other: {
    icon: Megaphone,
    dot: "bg-zinc-400",
    chip: "bg-zinc-100 text-zinc-500",
  },
};

const FALLBACK_STYLE = {
  icon: Scissors,
  dot: "bg-zinc-400",
  chip: "bg-zinc-100 text-zinc-500",
};

function headerDate(date: string | null | undefined): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function TodayScheduleCard({ schedule }: { schedule: Schedule }) {
  const events = schedule?.events ?? [];
  const label = headerDate(schedule?.date);

  return (
    <SectionCard
      title="Today's Schedule"
      headerRight={
        <div className="flex items-center gap-3">
          {label ? (
            <span className="text-xs text-zinc-500">{label}</span>
          ) : null}
          <Link
            href="/calendar"
            className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
          >
            View all
          </Link>
        </div>
      }
    >
      {events.length === 0 ? (
        <SectionEmpty message="Nothing scheduled for today." />
      ) : (
        <ol className="relative space-y-1">
          {/* vertical connector behind the type dots */}
          <span
            aria-hidden
            className="absolute left-[15px] top-4 bottom-4 w-px bg-zinc-200"
          />
          {events.map((event) => {
            const style = EVENT_STYLE[event.type] ?? FALLBACK_STYLE;
            const Icon = style.icon;
            return (
              <li
                key={event.id}
                className="relative flex gap-3 rounded-lg p-2 transition-colors hover:bg-zinc-50"
              >
                <span
                  className={cn(
                    "relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                    style.chip,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 shrink-0 rounded-full",
                        style.dot,
                      )}
                    />
                    <span className="text-xs font-semibold text-zinc-500">
                      {to12Hour(event.time)}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-medium text-zinc-900">
                    {event.title}
                  </span>
                  {event.location ? (
                    <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-500">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {event.location}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <Button
        asChild
        variant="outline"
        className="mt-4 w-full rounded-lg"
        size="sm"
      >
        <Link href="/calendar">View Full Calendar</Link>
      </Button>
    </SectionCard>
  );
}
