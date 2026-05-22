"use client";

import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { BreakdownTopbarTabs } from "@/components/breakdown/BreakdownTopbarTabs";

interface Props {
  projectName?: string;
  pageName?: string;
  movieId?: string;
}

/**
 * Publishes the breakdown tab strip (project name + Breakdown / Elements /
 * Reports) to the shared Topbar's leftSlot.
 */
export function BreakdownTopbarSlot({ projectName, pageName, movieId }: Props) {
  const left = useMemo(
    () => (
      <BreakdownTopbarTabs
        projectName={projectName}
        pageName={pageName}
        movieId={movieId}
      />
    ),
    [projectName, pageName, movieId]
  );
  useTopbarSlot({ left });
  return null;
}
