"use client";

import { LayoutGrid, Users, Camera, Megaphone, Clapperboard } from "lucide-react";
import { cn } from "@/lib/utils";

export type BudgetCategory = "all" | "cast-crew" | "rental" | "marketing" | "release";

interface CategoryCard {
  id: BudgetCategory;
  label: string;
  icon: React.ReactNode;
  itemCount: number;
  total: number;
}

interface BudgetCategoryCardsProps {
  activeCategory?: BudgetCategory;
  onCategoryChange?: (category: BudgetCategory) => void;
  categoryCounts?: Record<BudgetCategory, { items: number; total: number }>;
}

const defaultCounts: Record<BudgetCategory, { items: number; total: number }> = {
  all: { items: 0, total: 0 },
  "cast-crew": { items: 0, total: 0 },
  rental: { items: 0, total: 0 },
  marketing: { items: 0, total: 0 },
  release: { items: 0, total: 0 },
};

export default function BudgetCategoryCards({
  activeCategory = "all",
  onCategoryChange,
  categoryCounts = defaultCounts,
}: BudgetCategoryCardsProps) {
  const categories: CategoryCard[] = [
    {
      id: "all",
      label: "All",
      icon: <LayoutGrid className="w-5 h-5" />,
      itemCount: categoryCounts.all.items,
      total: categoryCounts.all.total,
    },
    {
      id: "cast-crew",
      label: "Cast & Crew",
      icon: <Users className="w-5 h-5" />,
      itemCount: categoryCounts["cast-crew"].items,
      total: categoryCounts["cast-crew"].total,
    },
    {
      id: "rental",
      label: "Rental",
      icon: <Camera className="w-5 h-5" />,
      itemCount: categoryCounts.rental.items,
      total: categoryCounts.rental.total,
    },
    {
      id: "marketing",
      label: "Marketing",
      icon: <Megaphone className="w-5 h-5" />,
      itemCount: categoryCounts.marketing.items,
      total: categoryCounts.marketing.total,
    },
    {
      id: "release",
      label: "Release",
      icon: <Clapperboard className="w-5 h-5" />,
      itemCount: categoryCounts.release.items,
      total: categoryCounts.release.total,
    },
  ];

  return (
    <div className="flex items-stretch gap-3">
      {categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onCategoryChange?.(cat.id)}
            className={cn(
              "flex-1 flex flex-col justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer min-w-0",
              isActive
                ? "border-blue-500 bg-blue-50/50"
                : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
            )}
          >
            <div className="flex items-start justify-between mb-2">
              <span
                className={cn(
                  "text-sm font-semibold",
                  isActive ? "text-gray-900" : "text-gray-700"
                )}
              >
                {cat.label}
              </span>
              <span
                className={cn(
                  "p-1.5 rounded-lg",
                  isActive
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-500"
                )}
              >
                {cat.icon}
              </span>
            </div>
            <div>
              <span
                className={cn(
                  "text-xs",
                  isActive ? "text-blue-600" : "text-gray-400"
                )}
              >
                {cat.itemCount} Items
              </span>
              <p
                className={cn(
                  "text-sm font-semibold mt-0.5",
                  isActive ? "text-gray-900" : "text-gray-600"
                )}
              >
                ₹{cat.total.toLocaleString("en-IN")}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
