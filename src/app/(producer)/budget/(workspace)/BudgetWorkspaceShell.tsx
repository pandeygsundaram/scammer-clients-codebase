"use client";

import { useEffect } from "react";
import BudgetSidebar from "@/components/budget/BudgetSidebar";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

/**
 * Client shell rendered by the (workspace) layout: hosts the persistent
 * `<BudgetSidebar />` and the main content slot.
 *
 * Also fetches budget lists on mount so the sidebar has content even when
 * the user lands directly on a marketing media page (e.g. via a deep link
 * to /budget/marketing/print-media/newspaper) without first visiting
 * /budget/dashboard.
 */
export function BudgetWorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lists, fetchLists } = useBudgetStore();
  const movieId = useSelectedMovieId();

  useEffect(() => {
    if (movieId && lists.length === 0) {
      fetchLists(movieId);
    }
  }, [movieId, lists.length, fetchLists]);

  return (
    <main className="flex-1 flex min-h-0 overflow-hidden">
      <BudgetSidebar />
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {children}
      </div>
    </main>
  );
}
