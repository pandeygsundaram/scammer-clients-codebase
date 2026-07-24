"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { ScriptTopbarTabs } from "@/components/home/ScriptTopbarTabs";
import { useSyncSelectedProject } from "@/hooks/useSyncSelectedProject";

interface Props {
  projectName?: string;
  movieId?: string;
  scriptId?: string;
  pageName?: string;
}

/**
 * Publishes the script tabs (project name + Screenwrite / Docs / Censor Script)
 * to the shared Topbar's leftSlot. Rendered as a client child of the server
 * page so the rest of the page stays a Server Component.
 */
export function ScriptTopbarSlot({
  projectName,
  movieId,
  scriptId,
  pageName,
}: Props) {
  // Keep the globally-selected project in sync with the project whose script
  // route we're on, so the audition surface (which has no project id in its
  // own URL) scopes to the right movie instead of a stale persisted one.
  useSyncSelectedProject(movieId);

  const left = useMemo(
    () => (
      <ScriptTopbarTabs
        projectName={projectName}
        movieId={movieId}
        scriptId={scriptId}
        pageName={pageName}
        mode="script"
      />
    ),
    [projectName, movieId, scriptId, pageName]
  );
  useTopbarSlot({ left });
  return null;
}
