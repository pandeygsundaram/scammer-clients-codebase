"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LayoutGrid,
  List,
  LucideIcon,
  Mic2,
  Search,
  Video,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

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
};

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
}: FilterAndViewToggleProps) => {
  return (
    <Card className="rounded-xl border border-zinc-200/80">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3">
          {/* Type Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full sm:w-auto"
          >
            <TabsList className="h-9 bg-zinc-100/60 p-0.5 gap-0.5 rounded-lg">
              <TabsTrigger
                value="all"
                className={cn(
                  "text-[12px] px-3 rounded-md transition-all duration-200",
                  "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                )}
              >
                All
                <Badge
                  variant="secondary"
                  className={cn(
                    "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                    activeTab === "all"
                      ? "bg-white/20 text-white border border-transparent"
                      : "bg-zinc-200/60 text-zinc-500",
                  )}
                >
                  {counts.all}
                </Badge>
              </TabsTrigger>
              {isLoading ? (
                <>
                  <div className="h-8 w-20 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                  <div className="h-8 w-24 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                  <div className="h-8 w-16 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                </>
              ) : (
                filterTabs?.map((tab) => {
                  const Icon = tab?.icon;
                  return (
                    <TabsTrigger
                      value={tab?.value}
                      key={tab?.value}
                      className={cn(
                        "text-[12px] px-3 rounded-md transition-all duration-200",
                        "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                      )}
                    >
                      <Icon className="h-3 w-3 mr-1" /> {tab?.label}
                      <Badge
                        variant="secondary"
                        className={cn(
                          "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                          activeTab === tab?.value
                            ? "bg-white/20 text-white  border border-transparent"
                            : "bg-zinc-200/60 text-zinc-500",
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

          {/* Search + View Toggle */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Search studios..."
                className="pl-9 h-8 w-full sm:w-[280px] text-[12px] bg-zinc-50/60 border border-zinc-200/80 focus-visible:ring-[#007FFF] focus-visible:bg-white transition-colors"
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
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <div className="flex items-center rounded-lg border border-zinc-200/80 bg-zinc-50/60 p-0.5 gap-0.5">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "h-7 px-2.5 rounded-md flex items-center gap-1.5 transition-all duration-200 text-[12px]",
                  viewMode === "grid"
                    ? "bg-[#007FFF] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-600 hover:bg-white",
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <div className="w-px h-4 bg-zinc-200/80" />
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "h-7 px-2.5 rounded-md flex items-center gap-1.5 transition-all duration-200 text-[12px]",
                  viewMode === "list"
                    ? "bg-[#007FFF] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-600 hover:bg-white",
                )}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
