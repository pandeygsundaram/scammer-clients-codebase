import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { PublicationHeaderCard } from "../PublicationHeaderCard";

import { WithNewspaperWorkspaceStore } from "../decorators/withNewspaperWorkspaceStore";
import { WithMagazineWorkspaceStore } from "../decorators/withMagazineWorkspaceStore";

import type { MainTabType } from "../workspaceTypes";

const meta: Meta<typeof PublicationHeaderCard> = {
  title: "Workspace/Common/PublicationHeaderCard",
  component: PublicationHeaderCard,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
};

export default meta;

type Story = StoryObj<typeof PublicationHeaderCard>;

const mockPublicationData = {
  newspaperName: "Times Daily",
  establishedYear: "2005",
  language: "English",
  languageId: "english",
  schedule: "Daily",
  readership: "150000",
  circulation: "50000",
  description: "Manage newspaper profile, ad formats and pricing rules.",
  logo: "",
  stateIds: ["gujarat"],
  cityIds: ["surat"],
};

const NewspaperTemplate = (args: any) => {
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>(
    args.activeMainTab
  );

  return (
    <WithNewspaperWorkspaceStore>
      <div className="w-[900px]">
        <PublicationHeaderCard
          {...args}
          activeMainTab={activeMainTab}
          setActiveMainTab={setActiveMainTab}
        />
      </div>
    </WithNewspaperWorkspaceStore>
  );
};

const MagazineTemplate = (args: any) => {
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>(
    args.activeMainTab
  );

  return (
    <WithMagazineWorkspaceStore>
      <div className="w-[900px]">
        <PublicationHeaderCard
          {...args}
          activeMainTab={activeMainTab}
          setActiveMainTab={setActiveMainTab}
        />
      </div>
    </WithMagazineWorkspaceStore>
  );
};

export const Newspaper: Story = {
  render: NewspaperTemplate,
  args: {
    publicationData: mockPublicationData,
    selectedStateNames: ["Gujarat"],
    selectedCityNames: ["Surat"],
    activeMainTab: "List of Ads" as MainTabType,
  },
};

export const NewspaperProfileSetting: Story = {
  render: NewspaperTemplate,
  args: {
    publicationData: mockPublicationData,
    selectedStateNames: ["Gujarat"],
    selectedCityNames: ["Surat"],
    activeMainTab: "Profile Setting" as MainTabType,
  },
};

export const Magazine: Story = {
  render: MagazineTemplate,
  args: {
    publicationData: {
      ...mockPublicationData,
      newspaperName: "Business Weekly",
      schedule: "Weekly",
      description: "Magazine-style publication profile setup preview.",
    },
    selectedStateNames: ["Maharashtra"],
    selectedCityNames: ["Mumbai"],
    activeMainTab: "List of Ads" as MainTabType,
  },
};

export const MagazineProfileSetting: Story = {
  render: MagazineTemplate,
  args: {
    publicationData: {
      ...mockPublicationData,
      newspaperName: "Business Weekly",
      schedule: "Weekly",
      description: "Magazine-style publication profile setup preview.",
    },
    selectedStateNames: ["Maharashtra"],
    selectedCityNames: ["Mumbai"],
    activeMainTab: "Profile Setting" as MainTabType,
  },
};

export const WithoutLogoAndLocation: Story = {
  render: NewspaperTemplate,
  args: {
    publicationData: {
      ...mockPublicationData,
      newspaperName: "City Bulletin",
      logo: "",
    },
    selectedStateNames: [],
    selectedCityNames: [],
    activeMainTab: "List of Ads" as MainTabType,
  },
};