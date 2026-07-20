"use client";

import { useCallback, useState } from "react";

import type { NewsAgency } from "@/features/newspaper/api/newsAgency";
import { CompareBar } from "@/features/newspaper/components/CompareBar";
import { CompareDrawer } from "@/features/newspaper/components/CompareDrawer";
import { CartDrawer } from "@/features/newspaper/components/CartDrawer";
import { ScriptMediaTopbarSlot } from "@/components/layout/nav/ScriptMediaTopbarSlot";
import { useCartStore } from "@/store/useCartStore";
import { useLayoutStore } from "@/store/useLayoutStore";
import { useNewspaperStore } from "@/store/useNewspaperStore";


import { PublicationListingHeader } from "./market-listing/MarketListingHeader";
import { PublicationResults } from "./market-listing/MarketResults";

import type { PublicationListingPageProps } from "../config/types";
import { PublicationFilters } from "./market-listing/MarketFilters";
import { usePublicationListing } from "../useMarketListing";
import { StudioPortfolio } from "@/features/budget/rental/components/StudioPortfolio";

export function PublicationListingPage({
  movieName,
  userName,
  userEmail,
  config,
}: PublicationListingPageProps) {
  const sidebarExpanded = useLayoutStore((state) => state.sidebarExpanded);
  const cartCount = useCartStore((state) => state.cartCount);
  const { compareList } = useNewspaperStore();

  const [compareOpen, setCompareOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [portfolioProductId, setPortfolioProductId] = useState<string | null>(
    null,
  );

  const [selectedNewspaper, setSelectedNewspaper] =
    useState<NewsAgency | null>(null);

  const listing = usePublicationListing({
    mediaType: config.mediaType,
    emptyLabel: config.emptyLabel,
    userName,
    userEmail,
    sidebarExpanded,
  });

  const DetailsDrawerComponent = config.DetailsDrawerComponent;

  const handleViewDetails = useCallback((newspaper: NewsAgency) => {
    setSelectedNewspaper(newspaper);
    setDetailsOpen(true);
  }, []);

  const handleViewProfile = useCallback((agencyId: string) => {
    setDetailsOpen(false);
    setPortfolioProductId(agencyId);
  }, []);

  const handlePortfolioBack = useCallback(() => {
    setPortfolioProductId(null);

    if (selectedNewspaper) {
      setDetailsOpen(true);
    }
  }, [selectedNewspaper]);

  return (
    <>
      <ScriptMediaTopbarSlot
        projectName={movieName || "Project"}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      {portfolioProductId ? (
        <div className="h-[calc(100dvh-64px)] overflow-y-auto bg-white">
          <StudioPortfolio
            productId={portfolioProductId}
            onBack={handlePortfolioBack}
            backLabel="Back to Details"
            showBackButton
          />
        </div>
      ) : (
        <div className="h-[calc(100dvh-64px)] overflow-y-scroll bg-background">
          <div>
            <PublicationListingHeader
              title={config.title}
              subtitle={config.subtitle}
              totalCount={listing.totalCount}
              viewMode={listing.viewMode}
              onViewModeChange={listing.setViewMode}
            />

            <PublicationFilters
              searchPlaceholder={config.searchPlaceholder}
              searchQuery={listing.searchQuery}
              onSearchChange={listing.setSearchQuery}
              locationOptions={listing.locationOptions}
              languageOptions={listing.languageOptions}
              isFilterOptionsLoading={listing.isFilterOptionsLoading}
              selectedLocations={listing.selectedLocations}
              selectedLanguages={listing.selectedLanguages}
              selectedFormats={listing.selectedFormats}
              sortOption={listing.sortOption}
              onSortChange={listing.setSortOption}
              onToggleLocation={listing.toggleLocation}
              onToggleLanguage={listing.toggleLanguage}
              onToggleFormat={listing.toggleFormat}
              onRemoveFilter={listing.removeFilter}
              onClearAllFilters={listing.clearAllFilters}
              hasActiveFilters={listing.hasActiveFilters}
            />

            <PublicationResults
              filteredNewspapers={listing.filteredNewspapers}
              isLoading={listing.isLoading}
              error={listing.error}
              newspapersLength={listing.newspapers.length}
              filteredNewspapersLength={listing.filteredNewspapers.length}
              emptyLabel={config.emptyLabel}
              hasActiveFilters={listing.hasActiveFilters}
              skeletonGridClass={listing.skeletonGridClass}
              rows={listing.rows}
              virtualRows={listing.virtualRows}
              virtualizer={listing.virtualizer}
              scrollParentRef={listing.scrollParentRef}
              rowGridClass={listing.rowGridClass}
              CardComponent={config.CardComponent}
              viewMode={listing.viewMode}
              onViewDetails={handleViewDetails}
              onRetry={() => listing.loadPage(1, true)}
              onClearFilters={listing.clearAllFilters}
              isFetchingMore={listing.isFetchingMore}
              hasMore={listing.hasMore}
              totalCount={listing.totalCount}
            />
          </div>

          {compareList.length > 0 && (
            <CompareBar onCompare={() => setCompareOpen(true)} />
          )}

          <CompareDrawer
            open={compareOpen}
            onClose={() => setCompareOpen(false)}
          />

          <DetailsDrawerComponent
            open={detailsOpen}
            mediaType={config.mediaType}
            details={selectedNewspaper}
            onClose={() => setDetailsOpen(false)}
            onViewProfile={handleViewProfile}
          />

          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </div>
      )}
    </>
  );
}