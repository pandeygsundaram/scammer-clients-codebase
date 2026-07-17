"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Eye, Loader2, Lock, Pencil, Search } from "lucide-react";
import { IoGrid, IoList } from "react-icons/io5";
import { useAuditionStore } from "@/store/useAuditionStore";
import { ImageWithFallback } from "@/features/budget/rental/components/ImageWithFallback";
import { useRespondInvite, useWorkspaceProjects } from "../api/hooks";
import { entryRouteForScopes, SCOPE_MAP } from "../access";
import type { WorkspaceProject } from "../api/types";

const SORT_OPTIONS = [
  { value: "title", label: "Alphabetical" },
  { value: "permission", label: "Editor first" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

function labelForScope(scope: string) {
  return SCOPE_MAP.find((s) => s.scope === scope)?.label ?? scope;
}

function scopeSummary(scopes: string[]) {
  return scopes.map(labelForScope).join(" · ") || "No modules";
}

/**
 * Cast & crew workspace project grid. Mirrors the producer `/movies` design
 * (same "My Workspace" bar, search + grid/list toolbar, and card layout), but
 * fed by collaboration projects and read-only (no create/edit/delete).
 */
export function WorkspaceProjects({ search: externalSearch }: { search?: string }) {
  const { data: projects = [], isLoading, isError } = useWorkspaceProjects();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortValue>("title");
  const [view, setView] = useState<"grid" | "list">("grid");

  const q = (externalSearch ?? search).trim().toLowerCase();

  const processed = useMemo(() => {
    const rows = projects.filter((p) => p.title.toLowerCase().includes(q));
    rows.sort((a, b) => {
      if (sort === "permission") {
        const rank = (p: WorkspaceProject) => (p.permission === "edit" ? 0 : 1);
        return rank(a) - rank(b) || a.title.localeCompare(b.title);
      }
      return a.title.localeCompare(b.title);
    });
    return rows;
  }, [projects, q, sort]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (isError) {
    return (
      <p className="py-20 text-center text-sm text-red-500">
        Couldn&apos;t load your shared projects. Please try again.
      </p>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4" style={{ scrollbarGutter: "stable" }}>
      {/* My Workspace bar */}
      <div className="flex items-start justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-900">My Workspace</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Projects you&apos;ve been invited to collaborate on - open one to
            work on the modules you have access to.
          </p>
        </div>
      </div>

      {/* Search + sort + view toggle bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 px-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={externalSearch ?? search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workspace..."
            className="w-72 max-w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-blue-300"
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wide text-gray-400">
              Sort by
            </span>
            <div className="relative inline-flex items-center">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortValue)}
                className="cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-blue-600 outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-500" />
            </div>
          </label>

          <div className="inline-flex items-center rounded-xl bg-gray-100 p-1">
            <button
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                view === "grid" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <IoGrid className="h-4 w-4" /> <span>Grid</span>
            </button>
            <button
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                view === "list" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <IoList className="h-4 w-4" /> <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-1 content-start gap-5 rounded-2xl bg-white p-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {processed.length === 0 ? (
            <div className="col-span-full py-16 text-center text-sm text-gray-400">
              No shared projects yet.
            </div>
          ) : (
            processed.map((p) => <GridCard key={p.movie_id} project={p} />)
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          {processed.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">
              No shared projects yet.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {processed.map((p) => (
                <ListRow key={p.movie_id} project={p} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function useProjectActions(project: WorkspaceProject) {
  const router = useRouter();
  const { selectMovie } = useAuditionStore();
  const respond = useRespondInvite();
  const isPending = project.invite_status === "pending";

  const open = () => {
    if (isPending) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    selectMovie({
      id: project.movie_id,
      title: project.title,
      display_picture: project.poster ?? "",
    } as any);
    router.push(entryRouteForScopes(project.scopes, project.movie_id));
  };

  return { open, respond, isPending };
}

function PermissionPill({ project }: { project: WorkspaceProject }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
        project.permission === "edit"
          ? "bg-blue-50 text-blue-600"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {project.permission === "edit" ? (
        <>
          <Pencil className="h-3 w-3" /> Editor
        </>
      ) : (
        <>
          <Eye className="h-3 w-3" /> Viewer
        </>
      )}
    </span>
  );
}

function GridCard({ project }: { project: WorkspaceProject }) {
  const { open, respond, isPending } = useProjectActions(project);
  const producerName =
    project.producer?.screen_name || project.producer?.name || "A producer";

  return (
    <div
      onClick={open}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm transition-shadow ${
        isPending ? "" : "cursor-pointer hover:shadow-md"
      }`}
    >
      <div className="relative m-3 mb-0 aspect-[16/9] overflow-hidden rounded-xl bg-gray-100">
        <ImageWithFallback
          src={project.poster ?? undefined}
          alt={project.title}
          className="h-full w-full object-cover"
        />
        {isPending && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">
            Invite pending
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold leading-tight text-gray-900">
            {project.title}
          </h3>
          <PermissionPill project={project} />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <span className="truncate">{scopeSummary(project.scopes)}</span>
        </div>

        <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          Shared by {producerName}
        </div>

        <div className="mt-1 flex items-center justify-between border-t border-gray-100 pt-3">
          {isPending ? (
            <div className="flex w-full items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ collaborationIds: project.collaboration_ids, action: "accept" })}
                className="flex-1 rounded-lg bg-blue-500 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
              >
                Accept
              </button>
              <button
                type="button"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ collaborationIds: project.collaboration_ids, action: "reject" })}
                className="flex-1 rounded-lg border border-gray-200 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          ) : (
            <>
              <span className="text-[11px] font-semibold text-gray-400">
                {project.scopes.length} MODULE{project.scopes.length === 1 ? "" : "S"}
              </span>
              <button
                title="Open project"
                onClick={(e) => {
                  e.stopPropagation();
                  open();
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-colors hover:border-blue-300 hover:text-blue-500"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ListRow({ project }: { project: WorkspaceProject }) {
  const { open, respond, isPending } = useProjectActions(project);
  const producerName =
    project.producer?.screen_name || project.producer?.name || "A producer";

  return (
    <li
      onClick={open}
      className={`group flex items-center gap-4 px-5 py-4 transition-colors ${
        isPending ? "" : "cursor-pointer hover:bg-gray-50/70"
      }`}
    >
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        <ImageWithFallback
          src={project.poster ?? undefined}
          alt={project.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-bold text-gray-900">{project.title}</h3>
          <PermissionPill project={project} />
          {isPending && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
              Pending
            </span>
          )}
        </div>
        <p className="truncate text-xs text-gray-500">
          Shared by {producerName} · {scopeSummary(project.scopes)}
        </p>
      </div>
      {isPending ? (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            disabled={respond.isPending}
            onClick={() => respond.mutate({ collaborationIds: project.collaboration_ids, action: "accept" })}
            className="rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={respond.isPending}
            onClick={() => respond.mutate({ collaborationIds: project.collaboration_ids, action: "reject" })}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Decline
          </button>
        </div>
      ) : (
        <button
          title="Open project"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-colors hover:border-blue-300 hover:text-blue-500"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}
