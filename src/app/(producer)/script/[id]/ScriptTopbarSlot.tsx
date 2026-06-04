"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { ScriptTopbarTabs } from "@/components/home/ScriptTopbarTabs";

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
