"use client";

import React from "react";
import Link from "next/link";
import { Building2, Film } from "lucide-react";
import {
  SectionCard,
  SectionEmpty,
  StatusPill,
  type WorkspaceProject,
} from "@/features/dashboard";

function ProjectCard({ project }: { project: WorkspaceProject }) {
  return (
    <Link
      href={`/cast-crew/workspace?project=${project.id}`}
      aria-label={`Open ${project.project_name}`}
      className="block w-55 shrink-0 overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="flex h-28 items-center justify-center overflow-hidden bg-zinc-100">
        {project.poster_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.poster_url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <Film className="h-8 w-8 text-zinc-300" />
        )}
      </div>
      <div className="space-y-1.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <h4 className="min-w-0 truncate text-[14px] font-semibold text-zinc-900">
            {project.project_name}
          </h4>
          <StatusPill status={project.status} />
        </div>
        {project.production_house ? (
          <p className="flex items-center gap-1 text-[12px] font-medium text-zinc-500">
            <Building2 className="h-3.5 w-3.5 text-zinc-400" />
            <span className="truncate">{project.production_house}</span>
          </p>
        ) : null}
      </div>
    </Link>
  );
}

export function ProductionWorkspace({
  projects,
}: {
  projects: WorkspaceProject[];
}) {
  return (
    <SectionCard
      title="Recent Production Workspace"
      action={{ label: "View all", href: "/cast-crew/workspace" }}
    >
      {projects.length === 0 ? (
        <SectionEmpty message="No active productions yet." />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-1">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
