"use client";

import { useEffect } from "react";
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
import { MarketplaceView } from "@/features/budget/rental/MarketplaceView";
import RentalProducer from "@/app/(producer)/budget/rental/page";

export default function BudgetDashboard() {
  const { lists, activeListId, currentView, fetchLists, fetchLineItems } = useBudgetStore();
  const { selectedMovie } = useAuditionStore();

  useEffect(() => {
    if (selectedMovie?.id) fetchLists(selectedMovie.id);
  }, [selectedMovie?.id]);

  useEffect(() => {
    if (activeListId && currentView === "line-items") fetchLineItems(activeListId);
  }, [activeListId, currentView]);

  const activeList = lists.find((l) => l.id === activeListId);

  function renderMainContent() {
    switch (currentView) {
      case "home":
        return <BudgetHomeCards />;
      case "line-items":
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
        return <BudgetHomeCards />;
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <BudgetListTopbar
        listName={activeList?.name ?? "List Name"}
        listCount={lists.length}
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
