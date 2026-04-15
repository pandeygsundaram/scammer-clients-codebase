"use client";

import { FilterAndViewToggle } from "@/features/rental/FilterAndViewToggle";
import { InventoryHeaderCard } from "@/features/rental/InventoryHeaderCard";
import { RentalSidebar } from "@/components/workspace/layout/rental/RentalSidebar";
import { useState } from "react";

export default function RentalPage() {
  const [activePage, setActivePage] = useState("inventory-studios");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const counts = {
    all: 10,
  };

  return (
    <RentalSidebar activePage={activePage} setActivePage={setActivePage}>
      <div className="space-y-6">
        <InventoryHeaderCard />
        <FilterAndViewToggle
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={counts}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />
      </div>
    </RentalSidebar>
  );
}
