// components/newspaper/DetailsDrawer.tsx

"use client";

import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { NewsAgency } from "@/types/newspaper";
import { useDetailsDrawer } from "../useDetailsDrawer";

import { DetailsDrawerHeader } from "./detail-drawer/DetailsDrawerHeader";
import { AdFormatSidebar } from "./detail-drawer/AdFormatSidebar";
import { PreviewPanel } from "./detail-drawer/PreviewPanel";
import { DrawerConfigPanel } from "./detail-drawer/DrawerConfigPanel";
import { QuoteModal } from "./detail-drawer/QuoteModal";
import { MediaType } from "../config/types";


interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  details: NewsAgency | null;
  mediaType: MediaType;
  onViewProfile: (agencyId: string) => void;
}

export function DetailsDrawer({
  open,
  onClose,
  details,
  mediaType,
  onViewProfile,
}: DetailsDrawerProps) {


  const { state, actions, budgetLists } = useDetailsDrawer({
    open,
    onClose,
    details,
  });

  if (!open || !details) return null;

  const productId = details.agency_details
    ? String(details.agency_details)
    : "";

  const handleClose = () => {
   
    onClose();
  };

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(nextOpen) => !nextOpen && handleClose()}
      >
        <SheetContent className="w-full sm:max-w-[960px] p-0 gap-0 flex flex-col overflow-hidden [&>[data-radix-collection-item]]:hidden [&>button]:!hidden">
         <DetailsDrawerHeader
  mediaType={mediaType}
  newspaper={details}
  newspaperDetails={state.newspaperDetails}
  onClose={onClose}
  onCompare={actions.handleCompareClick}
  onSave={actions.handleSaveClick}
  onViewProfile={() => {
    if (!details.agency_details) return;

    onViewProfile(String(details.agency_details));
  }}
/>

          <div className="flex-1 flex min-h-0 overflow-hidden">
            <AdFormatSidebar
              isLoading={state.isLoading}
              formats={state.formats}
              nonCustomByCategory={state.nonCustomByCategory}
              allCustomDimensions={state.allCustomDimensions}
              customSentinelFormat={state.customSentinelFormat}
              selectedFormat={state.selectedFormat}
              isCustomSelected={state.isCustomSelected}
              onSelectFormat={actions.setSelectedFormat}
            />

            <div className="flex-1 flex flex-col min-w-0 bg-white">
              <PreviewPanel
                selectedFormatData={state.selectedFormatData}
                selectedCustomDim={state.selectedCustomDim}
                selectedFormatImages={state.selectedFormatImages}
              />

              <DrawerConfigPanel
                mediaType={state.mediaType}
                issuePricing={state.issuePricing}
                selectedIssueIds={state.selectedIssueIds}
                onToggleIssue={actions.handleIssueToggle}
                getIssuePrice={actions.getIssuePrice}
                gst={state.gst}
                deadlines={state.deadlines}
                isLoading={state.isLoading}
                isCustomSelected={state.isCustomSelected}
                allCustomDimensions={state.allCustomDimensions}
                selectedCustomDim={state.selectedCustomDim}
                selectedCustomDimIdx={state.selectedCustomDimIdx}
                selectedFormatData={state.selectedFormatData}
                positions={state.positions}
                selectedPosition={state.selectedPosition}
                selectedPositionData={state.selectedPositionData}
                dailyPricing={state.dailyPricing}
                selectedDays={state.selectedDayLabels}
                specialDays={state.specialDays}
                priceSummary={state.priceSummary}
                isBookDisabled={state.isBookDisabled}
                onSelectCustomDim={actions.setSelectedCustomDimIdx}
                onSelectPosition={actions.setSelectedPosition}
                selectedBookingDates={state.selectedBookingDates}
                onToggleBookingDate={actions.handleBookingDateToggle}
                getDayPrice={actions.getDayPrice}
                onAddToCart={actions.handleAddToCart}
                budgetLists={budgetLists}
                onAddToBudget={actions.handleAddToBudget}
                onRequestQuote={() => actions.setShowQuoteModal(true)}
              />
            </div>
          </div>
        </SheetContent>

      </Sheet>



      <QuoteModal
        open={state.showQuoteModal}
        projectName={state.projectName}
        adRequirements={state.adRequirements}
        onOpenChange={actions.setShowQuoteModal}
        onProjectNameChange={actions.setProjectName}
        onAdRequirementsChange={actions.setAdRequirements}
        onSubmit={actions.handleQuoteRequest}
      />
    </>
  );
}