"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  LayoutGrid,
  List,
  Search,
  X,
  Camera,
  Check,
  ArrowUpDown,
  Aperture,
  Sun,
  Plane,
  Zap,
  Mic2,
  Move,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { parseEquipmentListPage } from "../api";
import { useEquipmentList, useDeleteEquipment } from "../api/queries";
import { useRentalCategories } from "@/features/rental/studio/api/queries";
import { toast } from "react-hot-toast";
import type { EquipmentDetail } from "../types";
import { EquipmentGridCard } from "./EquipmentGridCard";
import { EquipmentListRow } from "./EquipmentListRow";
import {
  equipmentFilterTabs,
  equipmentSortOptions,
  categoryCodeToTab,
  type EquipmentSortKey,
} from "../config";
import { resolveMainCategoryDynamic } from "../utils/resolveCategory";

interface EquipmentListingSectionProps {
  onEdit?: (equipment: EquipmentDetail) => void;
}

export const EquipmentListingSection = ({ onEdit }: EquipmentListingSectionProps) => {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<EquipmentSortKey>("name");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { data: allData } = useEquipmentList();
  const {
    data: filteredData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEquipmentList(activeTab === "all" ? undefined : activeTab);
  const { data: categoriesData, isLoading: isCategoriesLoading } = useRentalCategories("equipment");
  const categories = categoriesData?.data?.results || [];

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  
  const deleteMutation = useDeleteEquipment();
  
  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Equipment deleted successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete equipment. Please try again.");
    }
  };
 
  const allEquipment: EquipmentDetail[] = useMemo(
    () => allData?.pages.flatMap((page) => parseEquipmentListPage(page).results) ?? [],
    [allData?.pages],
  );

  const filteredEquipmentList: EquipmentDetail[] = useMemo(
    () => filteredData?.pages.flatMap((page) => parseEquipmentListPage(page).results) ?? [],
    [filteredData?.pages],
  );
 
  const totalCount = useMemo(() => {
    const firstPage = (activeTab === "all" ? allData : filteredData)?.pages?.[0];
    if (!firstPage) return filteredEquipmentList.length;
    return parseEquipmentListPage(firstPage).count ?? filteredEquipmentList.length;
  }, [activeTab, allData, filteredData, filteredEquipmentList.length]);
 
  // Compute counts per category from the unfiltered data
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: allEquipment.length };
    for (const item of allEquipment) {
      const rawMainCategoryCode = item.rental_item?.main_category?.code;
      const leafCategoryId = item.rental_item?.category?.id;

      // Prioritize resolving root main category from the loaded categories tree
      const resolvedTree = leafCategoryId && categories.length
        ? resolveMainCategoryDynamic(categories, leafCategoryId)
        : null;

      const resolvedMain = resolvedTree || (rawMainCategoryCode
        ? { code: rawMainCategoryCode.toLowerCase() }
        : null);

      const code = resolvedMain?.code ?? "";
      if (code) {
        map[code] = (map[code] ?? 0) + 1;
      }
    }
    return map;
  }, [allEquipment, categories]);
 
  // Filter by tab + search
  const filteredEquipment = useMemo(() => {
    let items = filteredEquipmentList;
 
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter((eq) => {
        const name = eq.name?.toLowerCase() ?? "";
        const brand = eq.brand?.toLowerCase() ?? "";
        const model = eq.model?.toLowerCase() ?? "";
        const category = eq.rental_item?.category?.name?.toLowerCase() ?? "";
        const mainCat = eq.rental_item?.main_category?.name?.toLowerCase() ?? "";
        return (
          name.includes(q) ||
          brand.includes(q) ||
          model.includes(q) ||
          category.includes(q) ||
          mainCat.includes(q)
        );
      });
    }
 
    // Sort
    items = [...items].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return (a.name ?? "").localeCompare(b.name ?? "");
        case "brand":
          return (a.brand ?? "").localeCompare(b.brand ?? "");
        default:
          return 0;
      }
    });
 
    return items;
  }, [filteredEquipmentList, searchQuery, sortBy]);

  const activeSort = equipmentSortOptions.find((o) => o.value === sortBy);

  return (
    <div className="space-y-4">
      {/* Filter & Controls Bar */}
      <Card className="rounded-xl border border-zinc-200/80">
        <CardContent className="p-0">
          {/* Row 1: Category tabs */}
          <div className="flex flex-col gap-3 px-4 py-3">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="h-9 bg-zinc-100/60 p-0.5 gap-0.5 rounded-lg overflow-x-auto flex-nowrap justify-start max-w-full scrollbar-none [&::-webkit-scrollbar]:hidden">
                <TabsTrigger
                  value="all"
                  className={cn(
                    "text-[12px] px-3 rounded-md transition-all duration-200 shrink-0",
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
                    {counts.all ?? 0}
                  </Badge>
                </TabsTrigger>
                {isCategoriesLoading ? (
                  <>
                    <div className="h-8 w-20 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                    <div className="h-8 w-24 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                    <div className="h-8 w-16 bg-zinc-200/80 rounded-md animate-pulse shrink-0 ml-1" />
                  </>
                ) : (
                  categories.map((cat: any) => {
                    const getCategoryIcon = (code: string) => {
                      const key = code.toLowerCase();
                      if (key.includes("camera")) return Camera;
                      if (key.includes("lens")) return Aperture;
                      if (key.includes("light")) return Sun;
                      if (key.includes("drone")) return Plane;
                      if (key.includes("generator")) return Zap;
                      if (key.includes("audio")) return Mic2;
                      return Move;
                    };
                    const Icon = getCategoryIcon(cat.code);
                    return (
                      <TabsTrigger
                        value={cat.code}
                        key={cat.code}
                        className={cn(
                          "text-[12px] px-3 rounded-md transition-all duration-200 shrink-0",
                          "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                        )}
                      >
                        <Icon className="h-3 w-3 mr-1" /> {cat.name}
                        <Badge
                          variant="secondary"
                          className={cn(
                            "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                            activeTab === cat.code
                              ? "bg-white/20 text-white border border-transparent"
                              : "bg-zinc-200/60 text-zinc-500",
                          )}
                        >
                          {counts[cat.code] ?? 0}
                        </Badge>
                      </TabsTrigger>
                    );
                  })
                )}
              </TabsList>
            </Tabs>

            {/* Row 2: Search + Sort + View Toggle */}
            <div className="flex items-center gap-2.5">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <Input
                  placeholder="Search equipment by name, brand, model..."
                  className="pl-9 h-8 w-full text-[12px] bg-zinc-50/60 border border-zinc-200/80 focus-visible:ring-[#007FFF] focus-visible:bg-white transition-colors"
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

              {/* Sort Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-[12px] border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg px-3"
                  >
                    <ArrowUpDown className="h-3 w-3" />
                    {activeSort?.label ?? "Name"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {equipmentSortOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => setSortBy(option.value)}
                      className="text-[12px] flex items-center justify-between"
                    >
                      {option.label}
                      {sortBy === option.value && (
                        <Check className="h-3.5 w-3.5 text-zinc-600" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* View Toggle */}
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

      {/* Item Count */}
      <p className="text-[12px] text-zinc-400">
        Showing <span className="font-semibold text-zinc-600">{filteredEquipment.length}</span> of{" "}
        {totalCount} items
      </p>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[40vh] rounded-xl">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
            <p className="text-sm text-gray-400 font-medium">
              Loading equipment...
            </p>
          </div>
        </div>
      ) : filteredEquipment.length === 0 ? (
        /* Empty State */
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
              <Camera className="h-5 w-5 text-zinc-400" />
            </div>
            <h3 className="text-[15px] font-semibold text-zinc-700">
              No equipment found
            </h3>
            <p className="text-[13px] text-zinc-400 mt-1">
              Try adjusting your search or filters
            </p>
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 justify-items-center [&>*]:w-full [&>*]:max-w-[300px]">
          {filteredEquipment.map((eq, i) => (
            <EquipmentGridCard key={eq.id} equipment={eq} index={i} onDelete={handleDelete} onEdit={onEdit} />
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-2">
          {filteredEquipment.map((eq, i) => (
            <EquipmentListRow key={eq.id} equipment={eq} index={i} onDelete={handleDelete} onEdit={onEdit} />
          ))}
        </div>
      )}

      {hasNextPage && (
        <div
          ref={sentinelRef}
          className="flex items-center justify-center py-10"
        >
          {isFetchingNextPage && (
            <div className="flex items-center gap-3 text-sm text-zinc-500">
              <div className="w-5 h-5 rounded-full border-2 border-zinc-200 border-t-zinc-500 animate-spin" />
              Loading more equipment...
            </div>
          )}
        </div>
      )}
    </div>
  );
};
