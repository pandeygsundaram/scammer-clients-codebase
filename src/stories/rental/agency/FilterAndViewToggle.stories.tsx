import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Mic2, Video } from "lucide-react";
import { FilterAndViewToggle } from "../../../features/rental/studio/components/FilterAndViewToggle";
const filterTabs = [
  {
    value: "Audio",
    label: "Audio",
    icon: Mic2,
  },
  {
    value: "Video",
    label: "Video",
    icon: Video,
  },
];

const counts = {
  all: 12,
  Audio: 7,
  Video: 5,
};

const meta: Meta<typeof FilterAndViewToggle> = {
  title: "Features/Rental/Agency/FilterAndViewToggle",
  component: FilterAndViewToggle,
  tags: ["autodocs"],
  argTypes: {
    activeTab: {
      description: "Currently selected filter tab",
      control: "text",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: "all" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof FilterAndViewToggle>;

export const Default: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    return (
      <FilterAndViewToggle
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        counts={counts}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        viewMode={viewMode}
        setViewMode={setViewMode}
        filterTabs={filterTabs}
      />
    );
  },
};
