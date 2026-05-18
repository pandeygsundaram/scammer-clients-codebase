import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { PublicationSetupScreen } from "../PublicationSetupScreen";

import { WithNewspaperWorkspaceStore } from "../decorators/withNewspaperWorkspaceStore";
import { WithMagazineWorkspaceStore } from "../decorators/withMagazineWorkspaceStore";

const meta: Meta<typeof PublicationSetupScreen> = {
  title: "Workspace/Common/PublicationSetupScreen",
  component: PublicationSetupScreen,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof PublicationSetupScreen>;

const mockPublicationData = {
  newspaperName: "Daily Times",

  establishedYear: "2005",

  language: "English",
  languageId: "english",

  schedule: "Daily",

  readership: "150000",
  circulation: "50000",

  description: "Leading regional publication",

  logo: "",

  stateIds: [],
  cityIds: [],
};

const NewspaperTemplate = (args: any) => {
  const [showForm, setShowForm] = useState(
    args.showForm ?? true
  );

  return (
    <WithNewspaperWorkspaceStore>
      <div className="min-h-screen bg-zinc-50 p-6">
        <PublicationSetupScreen
          {...args}
          showForm={showForm}
          setShowForm={setShowForm}
        />
      </div>
    </WithNewspaperWorkspaceStore>
  );
};

const MagazineTemplate = (args: any) => {
  const [showForm, setShowForm] = useState(
    args.showForm ?? true
  );

  return (
    <WithMagazineWorkspaceStore>
      <div className="min-h-screen bg-zinc-50 p-6">
        <PublicationSetupScreen
          {...args}
          showForm={showForm}
          setShowForm={setShowForm}
        />
      </div>
    </WithMagazineWorkspaceStore>
  );
};

export const NewspaperSetup: Story = {
  render: NewspaperTemplate,

  args: {
    className: "",

    showForm: true,

    publicationData: mockPublicationData,

    states: [],
    cities: [],

    setupDescription:
      "Create your newspaper profile before managing ads and pricing.",

    mediaType: "newsagency",

    onSave: (details) => {
      console.log("Saved", details);
    },

    onUpdate: (details) => {
      console.log("Updated", details);
    },
  },
};

export const MagazineSetup: Story = {
  render: MagazineTemplate,

  args: {
    className: "",

    showForm: true,

    publicationData: {
      ...mockPublicationData,
      newspaperName: "Business Weekly",
      schedule: "Weekly",
    },

    states: [],
    cities: [],

    setupDescription:
      "Create your magazine profile before managing ads and pricing.",

    mediaType: "magazine",

    onSave: (details) => {
      console.log("Saved", details);
    },

    onUpdate: (details) => {
      console.log("Updated", details);
    },
  },
};

export const NewspaperClosedForm: Story = {
  render: NewspaperTemplate,

  args: {
    className: "",

    showForm: false,

    publicationData: mockPublicationData,

    states: [],
    cities: [],

    setupDescription:
      "Create your publication profile before managing ads and pricing.",

    mediaType: "newsagency",

    onSave: (details) => {
      console.log("Saved", details);
    },

    onUpdate: (details) => {
      console.log("Updated", details);
    },
  },
};

export const MagazineClosedForm: Story = {
  render: MagazineTemplate,

  args: {
    className: "",

    showForm: false,

    publicationData: {
      ...mockPublicationData,
      newspaperName: "Business Weekly",
      schedule: "Weekly",
    },

    states: [],
    cities: [],

    setupDescription:
      "Create your magazine profile before managing ads and pricing.",

    mediaType: "magazine",

    onSave: (details) => {
      console.log("Saved", details);
    },

    onUpdate: (details) => {
      console.log("Updated", details);
    },
  },
};