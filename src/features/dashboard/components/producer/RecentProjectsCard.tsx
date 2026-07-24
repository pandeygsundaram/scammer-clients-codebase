"use client";

import React from "react";
import Link from "next/link";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SectionCard,
  SectionEmpty,
  StatusPill,
  clampPercent,
  type ProducerProject,
  type ProjectStatus,
} from "@/features/dashboard";

const BAR_CLASS: Record<ProjectStatus, string> = {
  planning: "bg-amber-500",
  in_progress: "bg-blue-600",
  finished: "bg-emerald-500",
};

function metaLine(project: ProducerProject): string {
  const parts = [
    `${project.scenes_total} Scenes`,
    `${project.cast_count} Lead Cast`,
  ];
  if (project.unit) parts.push(project.unit);
  return parts.join(" - ");
}

function ProjectRow({ project }: { project: ProducerProject }) {
  const bar = BAR_CLASS[project.status] ?? "bg-zinc-400";

  return (
    // Opening a project goes to its script workspace - the same destination the
    // movies list uses (ViewMovies.enterProject). There is no /movies/[id] route.
    <Link
      href={`/script/${project.id}`}
      className="flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-zinc-50"
    >
      <span className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100">
        {project.poster_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.poster_url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <Film className="h-5 w-5 text-zinc-400" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-zinc-900">
            {project.title}
          </span>
          <StatusPill status={project.status} />
        </span>

        <span className="mt-1 block truncate text-xs text-zinc-500">
          {metaLine(project)}
        </span>

        <span className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <span
            className={cn("block h-full rounded-full transition-all", bar)}
            style={{ width: `${clampPercent(project.progress_percent)}%` }}
          />
        </span>
      </span>

      <span className="w-10 shrink-0 text-right text-xs font-medium text-zinc-600">
        {Math.round(clampPercent(project.progress_percent))}%
      </span>
    </Link>
  );
}

/**
 * "Recent Projects" card. `footer` receives the Budget Breakdown block, which
 * the approved design shows below a hairline divider inside the same card.
 */
export function RecentProjectsCard({
  projects,
  footer,
}: {
  projects: ProducerProject[];
  footer?: React.ReactNode;
}) {
  return (
    <SectionCard
      title="Recent Projects"
      action={{ label: "View all", href: "/movies" }}
    >
      {projects.length ? (
        <div className="space-y-1">
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <SectionEmpty message="No projects yet. Create one to get started." />
      )}

      {footer ? (
        <div className="mt-5 border-t border-zinc-200/80 pt-5">{footer}</div>
      ) : null}
    </SectionCard>
  );
}
