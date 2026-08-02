"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  LayoutGrid,
  List,
  LucideIcon,
  Search,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type FilterAndViewToggleProps = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  counts: Record<string, number>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
  filterTabs: { value: string; label: string; icon: LucideIcon }[];
  isLoading?: boolean;
  sortBy?: string;
  setSortBy?: (sort: string) => void;
};

const studioSortOptions = [
  { value: "name", label: "Name" },
  { value: "brand", label: "Brand" },
  { value: "utilization", label: "Utilization" },
  { value: "bookings", label: "Total Bookings" },
];

export const FilterAndViewToggle = ({
  activeTab,
  setActiveTab,
  counts,
  searchQuery,
  setSearchQuery,
  viewMode,
  setViewMode,
  filterTabs,
  isLoading,
  sortBy = "name",
  setSortBy,
}: FilterAndViewToggleProps) => {
  const activeSortLabel = studioSortOptions.find((o) => o.value === sortBy)?.label ?? "Name";

  return (
    <Card className="rounded-[16px] border border-zinc-200/80 bg-white shadow-2xs">
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-col gap-3">
          {/* Row 1: Category Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="h-9 sm:h-10 bg-[#F4F4F6] p-1 gap-1 rounded-xl overflow-x-auto flex-nowrap justify-start max-w-full [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:[display:none] [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:h-0">
              <TabsTrigger
                value="all"
                className={cn(
                  "text-[12px] font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 shrink-0 text-zinc-600 hover:text-zinc-900",
                  "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-2xs",
                )}
              >
                All
                <Badge
                  variant="secondary"
                  className={cn(
                    "ml-1.5 text-[10px] font-bold px-1.5 py-0 h-4 rounded-full transition-colors",
                    activeTab === "all"
                      ? "bg-[#3399FF] text-white border border-transparent"
                      : "bg-[#E4E4E7] text-zinc-600",
                  )}
                >
                  {counts.all ?? 0}
                </Badge>
              </TabsTrigger>
              {isLoading ? (
                <>
                  <div className="h-7 w-20 bg-zinc-200/80 rounded-lg animate-pulse shrink-0 ml-1" />
                  <div className="h-7 w-24 bg-zinc-200/80 rounded-lg animate-pulse shrink-0 ml-1" />
                  <div className="h-7 w-16 bg-zinc-200/80 rounded-lg animate-pulse shrink-0 ml-1" />
                </>
              ) : (
                filterTabs?.map((tab) => {
                  const Icon = tab?.icon;
                  return (
                    <TabsTrigger
                      value={tab?.value}
                      key={tab?.value}
                      className={cn(
                        "text-[12px] font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 shrink-0 text-zinc-600 hover:text-zinc-900",
                        "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-2xs",
                      )}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5 mr-1.5" />} {tab?.label}
                      <Badge
                        variant="secondary"
                        className={cn(
                          "ml-1.5 text-[10px] font-bold px-1.5 py-0 h-4 rounded-full transition-colors",
                          activeTab === tab?.value
                            ? "bg-[#3399FF] text-white border border-transparent"
                            : "bg-[#E4E4E7] text-zinc-600",
                        )}
                      >
                        {counts[tab?.value] ?? 0}
                      </Badge>
                    </TabsTrigger>
                  );
                })
              )}
            </TabsList>
          </Tabs>

          {/* Row 2: Search + Sort + View Toggle */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
            {/* Search Input */}
            <div className="relative flex-1 w-full sm:max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Search studios by name, location..."
                className="pl-9 h-9 w-full text-[12px] font-medium bg-white border border-zinc-200/80 rounded-xl focus-visible:ring-[#007FFF] focus-visible:border-[#007FFF] transition-colors placeholder:text-zinc-400 text-zinc-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-zinc-100 transition-colors"
                >
                  <X className="h-3 w-3 text-zinc-400 hover:text-zinc-600" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
              {/* Sort Dropdown */}
              {setSortBy && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 text-[12px] font-semibold border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50 rounded-xl px-3.5 cursor-pointer flex items-center justify-between"
                    >
                      <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500 mr-0.5" />
                      <span>{activeSortLabel}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-zinc-400 ml-0.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    {studioSortOptions.map((option) => (
                      <DropdownMenuItem
                        key={option.value}
                        onClick={() => setSortBy(option.value)}
                        className="text-[12px] flex items-center justify-between cursor-pointer font-medium"
                      >
                        {option.label}
                        {sortBy === option.value && (
                          <Check className="h-3.5 w-3.5 text-[#007FFF]" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* View Toggle */}
              <div className="flex items-center rounded-xl border border-zinc-200/70 bg-[#F4F4F6] p-1 gap-1 h-9 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "h-7 px-3.5 rounded-lg flex items-center gap-1.5 transition-all duration-200 text-[12px] cursor-pointer border-0 outline-none",
                    viewMode === "grid"
                      ? "bg-white text-zinc-900 font-bold shadow-xs"
                      : "bg-transparent text-zinc-500 hover:text-zinc-800 font-medium",
                  )}
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-zinc-700" />
                  Grid
                </button>
                <div className="w-px h-4 bg-zinc-200/80 shrink-0" />
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "h-7 px-3.5 rounded-lg flex items-center gap-1.5 transition-all duration-200 text-[12px] cursor-pointer border-0 outline-none",
                    viewMode === "list"
                      ? "bg-white text-zinc-900 font-bold shadow-xs"
                      : "bg-transparent text-zinc-500 hover:text-zinc-800 font-medium",
                  )}
                >
                  <List className="h-3.5 w-3.5 text-zinc-700" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
