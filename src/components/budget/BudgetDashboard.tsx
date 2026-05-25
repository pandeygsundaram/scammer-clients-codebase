"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import BudgetSidebar from "./BudgetSidebar";
import BudgetListTopbar from "./BudgetListTopbar";
import BudgetHomeCards from "./BudgetHomeCards";
import LineItemsView from "./LineItemsView";
import DayWiseView from "./DayWiseView";
import CastCrewPanel from "./CastCrewPanel";
import MarketingPanel from "./MarketingPanel";
import RentalPanel from "./RentalPanel";
import BudgetComparisonView from "./BudgetComparisonView";
import { MarketplaceView } from "@/features/budget/rental/inventory/MarketplaceView";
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
  const { selectedMovie } = useAuditionStore();
  const router = useRouter();
  const [fetchDone, setFetchDone] = useState(false);
  const [movieChecked, setMovieChecked] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lineItemsLoading, setLineItemsLoading] = useState(false);

  // wait one tick for the movie store to hydrate before acting on null
  useEffect(() => {
    const t = setTimeout(() => setMovieChecked(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!movieChecked) return;
    if (selectedMovie?.id) {
      if (lists.length > 0) {
        setFetchDone(true);
      } else {
        fetchLists(selectedMovie.id).finally(() => setFetchDone(true));
      }
    } else {
      setFetchDone(true);
    }
  }, [movieChecked, selectedMovie?.id]);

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

  const activeList = lists.find((l) => l.id === activeListId);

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
        return <CastCrewPanel />;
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

  // redirect effect hasn't fired yet — render nothing to avoid "No budget lists" flash
  if (lists.length === 0) return null;

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <BudgetListTopbar
        listName={activeList?.name ?? "List Name"}
        listCount={lists.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <BudgetSidebar />
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
