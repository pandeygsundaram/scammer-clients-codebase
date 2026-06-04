"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import BudgetHomeCards from "./BudgetHomeCards";
import LineItemsView from "./LineItemsView";
import DayWiseView from "./DayWiseView";
import TalentDatabase from "@/features/audition/components/TalentDB/TalentDatabase";
import MarketingPanel from "./MarketingPanel";
import RentalPanel from "./RentalPanel";
import BudgetComparisonView from "./BudgetComparisonView";
import { MarketplaceView } from "@/features/budget/rental/inventory/components/MarketplaceView";
import RentalProducer from "@/app/(producer)/budget/rental/page";

export default function BudgetDashboard() {
  const {
    lists,
    activeListId,
    currentView,
    lineItems,
    fetchLists,
    fetchLineItems,
  } = useBudgetStore();
  const movieId = useSelectedMovieId();
  const router = useRouter();
  const [fetchDone, setFetchDone] = useState(false);
  const [movieChecked, setMovieChecked] = useState(false);
  const [searchQuery] = useState("");
  const [lineItemsLoading, setLineItemsLoading] = useState(false);

  // wait one tick for the movie store to hydrate before acting on null
  useEffect(() => {
    const t = setTimeout(() => setMovieChecked(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!movieChecked) return;
    if (movieId) {
      if (lists.length > 0) {
        setFetchDone(true);
      } else {
        fetchLists(movieId).finally(() => setFetchDone(true));
      }
    } else {
      setFetchDone(true);
    }
  }, [movieChecked, movieId]);

  useEffect(() => {
    if (fetchDone && lists.length === 0) router.replace("/budget");
  }, [fetchDone, lists.length]);

  useEffect(() => {
    if (activeListId && currentView === "line-items") {
      const alreadyLoaded =
        lineItems.length > 0 && lineItems[0]?.listId === activeListId;
      if (!alreadyLoaded) setLineItemsLoading(true);
      fetchLineItems(activeListId).finally(() => setLineItemsLoading(false));
    }
  }, [activeListId, currentView]);

  function renderMainContent() {
    switch (currentView) {
      case "home":
        return <BudgetHomeCards searchQuery={searchQuery} />;
      case "line-items":
        if (lineItemsLoading)
          return (
            <div className="flex flex-1 items-center justify-center bg-[#F5F6FA]">
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
                <p className="text-sm text-gray-400 font-medium">
                  Loading budget items...
                </p>
              </div>
            </div>
          );
        return <LineItemsView />;
      case "day-wise":
        return <DayWiseView />;
      case "cast-crew":
        // Canonical talent UI from the Audition feature — same backend
        // endpoint as the old `CastCrewPanel`, same data shape, just a
        // dramatically more complete implementation (server-driven
        // filters, infinite scroll, profile sheet with the booking /
        // offer / cart / budget actions). The "Budget List" CTA inside
        // `TalentProfile` is now wired to `addCastCrewToBudget`.
        return <TalentDatabase />;
      case "marketing":
        return <MarketingPanel />;
      case "rental":
        return <RentalProducer />;
      case "compare":
        return <BudgetComparisonView />;
      default:
        return <BudgetHomeCards searchQuery={searchQuery} />;
    }
  }

  if (!fetchDone || !movieChecked) {
    return (
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex flex-1 items-center justify-center bg-[#F5F6FA]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
            <p className="text-sm text-gray-400 font-medium">
              Loading your budgets...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // redirect effect hasn't fired yet - render nothing to avoid "No budget lists" flash
  if (lists.length === 0) return null;

  // The (workspace) layout provides the persistent `<BudgetSidebar />`
  // and the main slot. The list-name/search topbar was removed per the
  // latest design - the sidebar is now the source of list context.
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {renderMainContent()}
    </div>
  );
}
