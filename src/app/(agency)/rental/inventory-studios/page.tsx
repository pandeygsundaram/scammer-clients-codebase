"use client";

import { FilterAndViewToggle } from "@/features/rental/studio/components/FilterAndViewToggle";
import { InventoryHeaderCard } from "@/features/rental/studio/components/InventoryHeaderCard";
import { useState, useMemo } from "react";
import { StudiosView } from "@/features/rental/studio/components/StudiosView";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Mic2, Video } from "lucide-react";
import { useRentalCategories } from "@/features/rental/studio/api/queries";
import { useStudiosListAgency } from "@/features/rental/studio/api/queries";
import { parseStudiosListPage } from "@/features/rental/studio/api";

export default function RentalPage() {
  const { data: studiosPages } = useStudiosListAgency();
  const firstPage = studiosPages?.pages[0];
  const { count: totalCount, results: firstPageResults } =
    parseStudiosListPage(firstPage);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [researchOpen, setResearchOpen] = useState(() => {
    try {
      return sessionStorage.getItem("sv_researchOpen") === "true";
    } catch {
      return false;
    }
  });
  const [panelOpen, setPanelOpen] = useState(false);

  const { data: categoriesData, isLoading: isCategoriesLoading } = useRentalCategories("studio");
  const categories = categoriesData?.data?.results || [];

  const filterTabs = useMemo(() => {
    return categories.map((cat: any) => ({
      value: cat.code,
      label: cat.name,
      icon: cat.code.toLowerCase().includes("audio") ? Mic2 : Video,
    }));
  }, [categories]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      all: totalCount ?? firstPageResults.length,
    };
    categories.forEach((cat: any) => {
      map[cat.code] = firstPageResults.filter((studio: any) => {
        const catCode = studio?.rental_item?.category?.code || "";
        const catName = studio?.rental_item?.category?.name || "";
        return (
          catCode.toLowerCase() === cat.code.toLowerCase() ||
          catName.toLowerCase().includes(cat.name.toLowerCase())
        );
      }).length ?? 0;
    });
    return map;
  }, [categories, totalCount, firstPageResults]);

  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
      <div className="p-4 md:p-6">
        <div className="space-y-6">
          <InventoryHeaderCard
            title="Studio & Suites"
            description="Manage your audio, video, and VFX studio inventory"
          >
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 h-8 text-[12px] border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg"
                onClick={() => setResearchOpen(true)}
              >
                <TrendingUp className="h-3.5 w-3.5 text-[#007FFF]" />
                Studio Guide
              </Button>
              <Button
                size="sm"
                className="gap-1.5 h-8 bg-[#007FFF] hover:bg-[#0066CC]"
                onClick={() => setPanelOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Studio
              </Button>
            </div>
          </InventoryHeaderCard>
          <FilterAndViewToggle
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            counts={counts}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            viewMode={viewMode}
            setViewMode={setViewMode}
            filterTabs={filterTabs}
            isLoading={isCategoriesLoading}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
          <StudiosView
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            researchOpen={researchOpen}
            setResearchOpen={setResearchOpen}
            viewMode={viewMode}
            activeTab={activeTab}
            searchQuery={searchQuery}
          />
        </div>
      </div>
    </main>
  );
}
