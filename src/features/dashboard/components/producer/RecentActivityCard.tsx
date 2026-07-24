"use client";

import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  SectionCard,
  SectionEmpty,
  relativeTime,
  type ActivityItem,
} from "@/features/dashboard";
import { humanizeEmbeddedDates } from "@/lib/format/datetime";

function initials(name: string | null | undefined): string {
  const source = (name ?? "").trim();
  if (!source) return "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/**
 * Emphasises the entity label inside the activity sentence without using
 * dangerouslySetInnerHTML - splits on the first occurrence of the label.
 */
function ActivityText({ item }: { item: ActivityItem }) {
  // Backend activity strings can embed a raw timestamp, e.g.
  // "Aura booking for 2026-07-06 20:04:04.938156+00:00". It lands in the
  // description, which the API returns as entity.label, so BOTH the sentence and
  // the emphasized label must be humanized - and with the same helper, so the
  // label still matches inside the text for the split below. This also cleans
  // rows already stored in the DB, not just newly created ones.
  const label = item.entity?.label
    ? humanizeEmbeddedDates(item.entity.label)
    : "";
  const text = humanizeEmbeddedDates(item.text ?? "");

  if (!label) {
    return <>{text}</>;
  }

  const index = text.indexOf(label);
  if (index === -1) {
    return (
      <>
        {text} <span className="font-medium text-blue-600">{label}</span>
      </>
    );
  }

  return (
    <>
      {text.slice(0, index)}
      <span className="font-medium text-blue-600">{label}</span>
      {text.slice(index + label.length)}
    </>
  );
}

export function RecentActivityCard({ items }: { items: ActivityItem[] }) {
  const rows = items ?? [];

  return (
    <SectionCard title="Recent Activity">
      {rows.length === 0 ? (
        <SectionEmpty message="No activity in your productions yet." />
      ) : (
        <ul className="space-y-1">
          {rows.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-lg p-2 transition-colors hover:bg-zinc-50"
            >
              <Avatar className="h-9 w-9 shrink-0">
                {item.actor_avatar ? (
                  <AvatarImage src={item.actor_avatar} alt={item.actor_name} />
                ) : null}
                <AvatarFallback className="bg-zinc-100 text-xs font-medium text-zinc-600">
                  {initials(item.actor_name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug text-zinc-700">
                  <span className="font-medium text-zinc-900">
                    {item.actor_name}
                  </span>{" "}
                  <ActivityText item={item} />
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wide text-zinc-400">
                  {relativeTime(item.created_at)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
