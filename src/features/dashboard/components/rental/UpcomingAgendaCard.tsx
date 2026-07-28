"use client";

import React from "react";
import { SectionCard, SectionEmpty } from "../SectionCard";
import { shortDate, to12Hour } from "../../lib/format";
import type { AgendaItem } from "../../types";

/** "TOMORROW" when the date is the next calendar day, otherwise "OCT 21". */
function agendaDateLabel(date: string | null | undefined): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const today = startOfDay(new Date());
  const diffDays = Math.round((startOfDay(parsed) - today) / 86400000);

  if (diffDays === 0) return "TODAY";
  if (diffDays === 1) return "TOMORROW";
  return shortDate(date).toUpperCase();
}

export function UpcomingAgendaCard({ items }: { items: AgendaItem[] }) {
  return (
    <SectionCard
      title="Upcoming Agenda"
      action={{ label: "Calendar", href: "/rental/orders" }}
    >
      {items.length === 0 ? (
        <SectionEmpty message="Nothing scheduled in the next few days." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const time = to12Hour(item.time);
            const detail = [item.subtitle, time].filter(Boolean).join(" - ");

            return (
              <div
                key={item.id}
                className="flex gap-3 rounded-lg border border-zinc-200/70 bg-white p-3"
              >
                <span className="w-1 shrink-0 rounded-full bg-blue-600" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
                    {agendaDateLabel(item.date)}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-zinc-900">
                    {item.title}
                  </p>
                  {detail ? (
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {detail}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
