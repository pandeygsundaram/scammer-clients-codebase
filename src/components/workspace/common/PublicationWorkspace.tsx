"use client";

import { Inter } from "next/font/google";

import { PublicationHeaderCard } from "./PublicationHeaderCard";
import { PublicationSetupScreen } from "./PublicationSetupScreen";
import { usePublicationWorkspace } from "./usePublicationWorkspace";
import { WorkspaceLoading } from "./WorkspaceLoading";
import { WorkspacePanels } from "./WorkspacePanels";
import { WorkspaceTabs } from "./WorkspaceTabs";

import type { WorkspacePageConfig } from "./workspaceTypes";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

type Props = {
  config: WorkspacePageConfig;
  syncSessionToken?: boolean;
};

export function PublicationWorkspace({
  config,
  syncSessionToken = false,
}: Props) {
  const workspace = usePublicationWorkspace({
    mediaType: config.mediaType,
    syncSessionToken,
  });

  const store = config.store;

  // =========================
  // Zustand UI State
  // =========================

  const activeMainTab = store((s) => s.activeMainTab);
  const setActiveMainTab = store((s) => s.setActiveMainTab);

  const activeSubTab = store((s) => s.activeSubTab);
  const handleSubTabChange = store((s) => s.handleSubTabChange);

  const activeListOfAdsSubTab = store(
    (s) => s.activeListOfAdsSubTab
  );

  const setActiveListOfAdsSubTab = store(
    (s) => s.setActiveListOfAdsSubTab
  );

  const editingFormat = store((s) => s.editingFormat);
  const setEditingFormat = store((s) => s.setEditingFormat);

  const refreshKey = store((s) => s.refreshKey);
  const setRefreshKey = store((s) => s.setRefreshKey);

  const showForm = store((s) => s.showForm);
  const setShowForm = store((s) => s.setShowForm);

  // =========================
  // Loading
  // =========================

  if (workspace.isLoadingSetup) {
    return <WorkspaceLoading className={inter.className} />;
  }

  // =========================
  // Setup Screen
  // =========================

  if (workspace.currentStep === "publication_profile") {
    return (
      <PublicationSetupScreen
        className={inter.className}
        showForm={showForm}
        setShowForm={setShowForm}
        publicationData={workspace.publicationData}
        states={workspace.states}
        cities={workspace.cities}
        setupDescription={config.setupDescription}
        mediaType={config.mediaType}
        onSave={workspace.handlePublicationSave}
        onUpdate={workspace.handlePublicationUpdate}
      />
    );
  }

  // =========================
  // Main Workspace
  // =========================

  return (
    <main
      className={`flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 ${inter.className}`}
    >
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <PublicationHeaderCard
          publicationData={workspace.publicationData}
          selectedStateNames={workspace.selectedStateNames}
          selectedCityNames={workspace.selectedCityNames}
          activeMainTab={activeMainTab}
          setActiveMainTab={setActiveMainTab}
        />

        <WorkspaceTabs
          activeMainTab={activeMainTab}
          activeListOfAdsSubTab={activeListOfAdsSubTab}
          setActiveListOfAdsSubTab={setActiveListOfAdsSubTab}
          activeSubTab={activeSubTab}
          handleSubTabChange={handleSubTabChange}
        />

        <WorkspacePanels
          config={config}
          activeMainTab={activeMainTab}
          activeListOfAdsSubTab={activeListOfAdsSubTab}
          setActiveListOfAdsSubTab={setActiveListOfAdsSubTab}
          activeSubTab={activeSubTab}
          setActiveSubTab={handleSubTabChange}
          editingFormat={editingFormat}
          setEditingFormat={setEditingFormat}
          refreshKey={refreshKey}
          setRefreshKey={setRefreshKey}
          publicationData={workspace.publicationData}
          states={workspace.states}
          cities={workspace.cities}
          onPublicationSave={workspace.handlePublicationSave}
          onPublicationUpdate={workspace.handlePublicationUpdate}
          onGSTSave={workspace.handleGSTSave}
        />
      </div>
    </main>
  );
}