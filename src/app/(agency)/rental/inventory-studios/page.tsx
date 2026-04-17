"use client";

import { FilterAndViewToggle } from "@/features/rental/studio/components/FilterAndViewToggle";
import { InventoryHeaderCard } from "@/features/rental/studio/components/InventoryHeaderCard";
import { RentalSidebar } from "@/components/workspace/layout/rental/RentalSidebar";
import { useState } from "react";
import { StudiosView } from "@/features/rental/studio/components/StudiosView";
import { AddStudioPanel } from "@/features/rental/studio/components/addStudio/AddStudioPanel";

export default function RentalPage() {
  const [activePage, setActivePage] = useState("inventory-studios");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [researchOpen, setResearchOpen] = useState(() => {
    try {
      return sessionStorage.getItem("sv_researchOpen") === "true";
    } catch {
      return false;
    }
  });
  const [panelOpen, setPanelOpen] = useState(() => {
    try {
      const saved = sessionStorage.getItem("studioPanelOpen");
      return saved === "true";
    } catch (e) {
      return false;
    }
  });

  const counts = {
    all: 10,
  };

  return (
    <RentalSidebar activePage={activePage} setActivePage={setActivePage}>
      <div className="space-y-6">
        <InventoryHeaderCard
          panelOpen={panelOpen}
          setPanelOpen={setPanelOpen}
          researchOpen={researchOpen}
          setResearchOpen={setResearchOpen}
        />
        <FilterAndViewToggle
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          counts={counts}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />
        <StudiosView panelOpen={panelOpen} setPanelOpen={setPanelOpen} />
      </div>
    </RentalSidebar>
  );
}
