"use client";

import type React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GSTConfiguration } from "@/components/workspace/newspaper/GSTConfiguration";
import { PublicationDetails } from "@/components/workspace/newspaper/PublicationDetails";
import ListOfAdsSection from "@/components/workspace/list-of-ads/ListOfAdsSection";
import LivePreviewSection from "@/components/workspace/live-preview/LivePreviewSection";
import PositionsSection from "@/components/workspace/positions/PositionsSection";
import type { LocationItem } from "@/lib/api/PublicationProfiles/agencyProfile";
import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import type { AdFormat } from "@/lib/api/adFormats";
import type { ListOfAdsSubTab, MainTabType, SubTabType, WorkspacePageConfig } from "./workspaceTypes";

type Props = {
  config: WorkspacePageConfig;
  activeMainTab: MainTabType;
  activeListOfAdsSubTab: ListOfAdsSubTab;
  setActiveListOfAdsSubTab: (tab: ListOfAdsSubTab) => void;
  activeSubTab: SubTabType;
  setActiveSubTab: (tab: SubTabType) => void;
  editingFormat: AdFormat | null;
  setEditingFormat: (format: AdFormat | null) => void;
  refreshKey: number;
  setRefreshKey: (updater: (prev: number) => number) => void;
  publicationData: PublicationDetailsData;
  states: LocationItem[];
  cities: LocationItem[];
  onPublicationSave: (details: PublicationDetailsData) => void;
  onPublicationUpdate: (details: PublicationDetailsData) => void;
  onGSTSave: (gstRate: number) => void;
};

export function WorkspacePanels({
  config,
  activeMainTab,
  activeListOfAdsSubTab,
  setActiveListOfAdsSubTab,
  activeSubTab,
  setActiveSubTab,
  editingFormat,
  setEditingFormat,
  refreshKey,
  setRefreshKey,
  publicationData,
  states,
  cities,
  onPublicationSave,
  onPublicationUpdate,
  onGSTSave,
}: Props) {
  const { mediaType, AdFormatForm, AdFormatList, PricingRules } = config;
  const mediaProps = mediaType ? { mediaType } : {};

  return (
    <AnimatePresence mode="wait">
      {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "List of Ads" && (
        <MotionPanel key="list-ads-content">
          <ListOfAdsSection
            {...mediaProps}
            onEditFormat={(format) => {
              setEditingFormat(format);
              setActiveListOfAdsSubTab("Manage Settings");
              setActiveSubTab("Ad Formats");
            }}
          />
        </MotionPanel>
      )}

      {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Live Preview" && (
        <MotionPanel key="live-preview">
          <LivePreviewSection refreshTrigger={refreshKey} publicationData={publicationData} {...mediaProps} />
        </MotionPanel>
      )}

      {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
        <MotionPanel key={`settings-${activeSubTab}`}>
          {activeSubTab === "Ad Formats" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <AdFormatForm
                editingFormat={editingFormat}
                onCancelEdit={() => setEditingFormat(null)}
                onSuccess={() => {
                  setEditingFormat(null);
                  setRefreshKey((prev) => prev + 1);
                }}
                {...mediaProps}
              />
              <AdFormatList refreshTrigger={refreshKey} {...mediaProps} />
            </div>
          )}

          {activeSubTab === "Positions" && <PositionsSection refreshTrigger={refreshKey} {...mediaProps} />}

          {activeSubTab === "Pricing Rules" && (
            <PricingRules
              refreshTrigger={refreshKey}
              publicationData={publicationData}
              agencyReady={!!publicationData.newspaperName}
              {...mediaProps}
            />
          )}

          {activeSubTab === "GST Slab" && <GSTConfiguration onSave={onGSTSave} {...mediaProps} />}
        </MotionPanel>
      )}

      {activeMainTab === "Profile Setting" && (
        <MotionPanel key="profile">
          <PublicationDetails
            onSave={onPublicationSave}
            onUpdate={onPublicationUpdate}
            initialData={publicationData}
            isInitialSetup={false}
            states={states}
            cities={cities}
            {...mediaProps}
          />
        </MotionPanel>
      )}
    </AnimatePresence>
  );
}

function MotionPanel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
