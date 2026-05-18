import type { Meta, StoryObj } from "@storybook/react";

import { WorkspaceTabs } from "../WorkspaceTabs";
import type { MainTabType } from "../workspaceTypes";

import { useNewspaperWorkspaceUiStore } from "@/store/useNewspaperWorkspaceUiStore";
import { useMagazineWorkspaceUiStore } from "@/store/useMagazineWorkspaceUiStore";

import { WithNewspaperWorkspaceStore } from "../decorators/withNewspaperWorkspaceStore";
import { WithMagazineWorkspaceStore } from "../decorators/withMagazineWorkspaceStore";

const meta: Meta<typeof WorkspaceTabs> = {
  title: "Workspace/Common/WorkspaceTabs",
  component: WorkspaceTabs,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
};

export default meta;

type Story = StoryObj<typeof WorkspaceTabs>;

const NewspaperTabsWithStore = () => {
  const activeMainTab = useNewspaperWorkspaceUiStore((s) => s.activeMainTab);
  const activeListOfAdsSubTab = useNewspaperWorkspaceUiStore(
    (s) => s.activeListOfAdsSubTab
  );
  const setActiveListOfAdsSubTab = useNewspaperWorkspaceUiStore(
    (s) => s.setActiveListOfAdsSubTab
  );
  const activeSubTab = useNewspaperWorkspaceUiStore((s) => s.activeSubTab);
  const handleSubTabChange = useNewspaperWorkspaceUiStore(
    (s) => s.handleSubTabChange
  );

  return (
    <WorkspaceTabs
      activeMainTab={activeMainTab}
      activeListOfAdsSubTab={activeListOfAdsSubTab}
      setActiveListOfAdsSubTab={setActiveListOfAdsSubTab}
      activeSubTab={activeSubTab}
      handleSubTabChange={handleSubTabChange}
    />
  );
};

const MagazineTabsWithStore = () => {
  const activeMainTab = useMagazineWorkspaceUiStore((s) => s.activeMainTab);
  const activeListOfAdsSubTab = useMagazineWorkspaceUiStore(
    (s) => s.activeListOfAdsSubTab
  );
  const setActiveListOfAdsSubTab = useMagazineWorkspaceUiStore(
    (s) => s.setActiveListOfAdsSubTab
  );
  const activeSubTab = useMagazineWorkspaceUiStore((s) => s.activeSubTab);
  const handleSubTabChange = useMagazineWorkspaceUiStore(
    (s) => s.handleSubTabChange
  );

  return (
    <WorkspaceTabs
      activeMainTab={activeMainTab}
      activeListOfAdsSubTab={activeListOfAdsSubTab}
      setActiveListOfAdsSubTab={setActiveListOfAdsSubTab}
      activeSubTab={activeSubTab}
      handleSubTabChange={handleSubTabChange}
    />
  );
};

export const NewspaperListOfAds: Story = {
  render: () => (
    <WithNewspaperWorkspaceStore
      initialState={{ activeMainTab: "List of Ads" as MainTabType }}
    >
      <NewspaperTabsWithStore />
    </WithNewspaperWorkspaceStore>
  ),
};

export const NewspaperProfileSetting: Story = {
  render: () => (
    <WithNewspaperWorkspaceStore
      initialState={{ activeMainTab: "Profile Setting" as MainTabType }}
    >
      <NewspaperTabsWithStore />
    </WithNewspaperWorkspaceStore>
  ),
};

export const MagazineListOfAds: Story = {
  render: () => (
    <WithMagazineWorkspaceStore
      initialState={{ activeMainTab: "List of Ads" as MainTabType }}
    >
      <MagazineTabsWithStore />
    </WithMagazineWorkspaceStore>
  ),
};

export const MagazineProfileSetting: Story = {
  render: () => (
    <WithMagazineWorkspaceStore
      initialState={{ activeMainTab: "Profile Setting" as MainTabType }}
    >
      <MagazineTabsWithStore />
    </WithMagazineWorkspaceStore>
  ),
};