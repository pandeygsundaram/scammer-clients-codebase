"use client";

import { AlertCircle, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { NewsAgency } from "@/features/newspaper/api/newsAgency";
import { ITEMS_PER_PAGE } from "../../config/constants";
import type { ViewMode } from "../../config/types";
import { useEffect, useState } from "react";

interface Props {
  isLoading: boolean;
  error: string | null;
  newspapersLength: number;
  filteredNewspapersLength: number;
  emptyLabel: string;
  hasActiveFilters: boolean;
  skeletonGridClass: string;

  rows: NewsAgency[][];
  virtualRows: any[];
  virtualizer: any;
  scrollParentRef: React.RefObject<HTMLDivElement | null>;
  rowGridClass: string;

  CardComponent: React.ComponentType<{
    newspaper: NewsAgency;
    onViewDetails: (item: NewsAgency) => void;
    viewMode: ViewMode;
  }>;

  viewMode: ViewMode;
  onViewDetails: (item: NewsAgency) => void;
  onRetry: () => void;
  onClearFilters: () => void;

  isFetchingMore: boolean;
  hasMore: boolean;
  totalCount: number;
}

export function PublicationResults({
  isLoading,
  error,
  newspapersLength,
  filteredNewspapersLength,
  emptyLabel,
  hasActiveFilters,
  skeletonGridClass,
  rows,
  virtualRows,
  virtualizer,
  scrollParentRef,
  rowGridClass,
  CardComponent,
  viewMode,
  onViewDetails,
  onRetry,
  onClearFilters,
  isFetchingMore,
  hasMore,
  totalCount,
}: Props) {
const [isBelowLg, setIsBelowLg] = useState(false);
    const isMobileGrid = isBelowLg; // however you're detecting below lg
const effectiveView = isMobileGrid ? "grid" : viewMode;

useEffect(() => {
  const checkScreen = () => {
    setIsBelowLg(window.innerWidth < 1024);
  };

  checkScreen();

  window.addEventListener("resize", checkScreen);

  return () => window.removeEventListener("resize", checkScreen);
}, []);

  return (
    <div className="bg-[#F5F6FA] dark:bg-[#030213] relative z-0">
      {isLoading ? (
        <PublicationSkeleton skeletonGridClass={skeletonGridClass} />
      ) : error && newspapersLength === 0 ? (
        <ErrorState error={error} emptyLabel={emptyLabel} onRetry={onRetry} />
      ) : filteredNewspapersLength === 0 ? (
        <EmptyState
          emptyLabel={emptyLabel}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={onClearFilters}
        />
      ) : (
        <div
          ref={scrollParentRef}
          className="h-full"
        
        >
          <div
            style={{
              height: virtualizer.getTotalSize(),
              position: "relative",
            }}
            className="px-6 py-6"
          >
            {virtualRows.map((virtualRow) => {
              const rowCards = rows[virtualRow.index];

              if (!rowCards) return null;

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  style={{
                    position: "absolute",
                    top: 24,
                    left: 24,
                    right: 24,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div className={cn(rowGridClass, "pb-5")}>
                    {rowCards.map((newspaper) => (
                      <div key={newspaper.id}>
                        <CardComponent
                          newspaper={newspaper}
                          onViewDetails={onViewDetails}
                          viewMode={effectiveView}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {isFetchingMore && (
              <div
                style={{
                  position: "absolute",
                  top: virtualizer.getTotalSize() + 8,
                  left: 0,
                  right: 0,
                }}
                className="flex items-center justify-center py-8 gap-3"
              >
                <Loader2 className="w-5 h-5 animate-spin text-[#030213] dark:text-white" />

                <span className="text-[14px] text-[#717182] font-medium">
                  Loading more placements...
                </span>
              </div>
            )}

            {!hasMore && !isFetchingMore && (
              <div
                style={{
                  position: "absolute",
                  top: virtualizer.getTotalSize() + 8,
                  left: 0,
                  right: 0,
                }}
                className="flex items-center justify-center py-8 gap-4"
              >
                <div className="h-px flex-1 bg-[#E8E8EF] dark:bg-border max-w-[140px]" />

                <span className="text-[12px] text-[#B0B0C0] font-medium tracking-wide uppercase">
                  All {totalCount} placements shown
                </span>

                <div className="h-px flex-1 bg-[#E8E8EF] dark:bg-border max-w-[140px]" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PublicationSkeleton({
  skeletonGridClass,
}: {
  skeletonGridClass: string;
}) {
  return (
    <div className="p-6">
      <div className={skeletonGridClass}>
        {Array.from({ length: ITEMS_PER_PAGE }, (_, index) => (
          <div
            key={index}
            className="bg-white dark:bg-card rounded-xl p-4 animate-pulse border border-[#E8E8EF]"
          >
            <div className="h-44 bg-[#ECECF0] rounded mb-4" />
            <div className="h-6 bg-[#ECECF0] rounded mb-2" />
            <div className="h-4 bg-[#ECECF0] rounded mb-4" />
            <div className="h-10 bg-[#ECECF0] rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ErrorState({
  error,
  emptyLabel,
  onRetry,
}: {
  error: string;
  emptyLabel: string;
  onRetry: () => void;
}) {
  return (
    <div className="p-6 text-center py-20">
      <div className="flex justify-center mb-4">
        <AlertCircle className="w-16 h-16 text-[#d4183d]" />
      </div>

      <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">
        Unable to Load {emptyLabel}
      </h3>

      <p className="text-[#717182] mb-4 max-w-md mx-auto">{error}</p>

      <button
        onClick={onRetry}
        className="px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium"
      >
        Try Again
      </button>
    </div>
  );
}

function EmptyState({
  emptyLabel,
  hasActiveFilters,
  onClearFilters,
}: {
  emptyLabel: string;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}) {
  return (
    <div className="p-6 text-center py-20">
      <div className="text-6xl mb-4">{hasActiveFilters ? "🔍" : "📰"}</div>

      <h3 className="text-[18px] font-medium text-[#030213] dark:text-white mb-2">
        {hasActiveFilters
          ? `No matching ${emptyLabel}`
          : `No ${emptyLabel} found`}
      </h3>

      <p className="text-[#717182]">
        {hasActiveFilters ? "Try removing some filters" : "Try adjusting your search"}
      </p>

      <button
        onClick={onClearFilters}
        className="mt-4 px-6 py-2 bg-[#030213] text-white rounded-lg hover:bg-[#1a1a2e] font-medium"
      >
        Clear Filters
      </button>
    </div>
  );
}