"use client";

import { useState } from "react";
import BudgetLineItemsTopbar from "./BudgetLineItemsTopbar";
import BudgetLineItemsSubheader from "./BudgetLineItemsSubheader";
import BudgetCategoryCards, { type BudgetCategory } from "./BudgetCategoryCards";
import BudgetLineItemsTable, { type LineItem } from "./BudgetLineItemsTable";

interface BudgetLineItemsProps {
  listName: string;
}

export default function BudgetLineItems({ listName }: BudgetLineItemsProps) {
  const [viewMode, setViewMode] = useState<"line-items" | "day-wise">("line-items");
  const [activeCategory, setActiveCategory] = useState<BudgetCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Line items data — empty for now, will be populated when items are added
  const items: LineItem[] = [];

  return (
    <div className="flex flex-col gap-5">
      {/* Top bar with budget name, toggles, compare */}
      <BudgetLineItemsTopbar
        budgetName={listName}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Sub-header with badge, title, search, report */}
      <BudgetLineItemsSubheader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Category filter cards */}
      <BudgetCategoryCards
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Line items table with empty state */}
      <BudgetLineItemsTable items={items} />
    </div>
  );
}
