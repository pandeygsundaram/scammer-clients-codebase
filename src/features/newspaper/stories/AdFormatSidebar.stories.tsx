import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { AdFormatSidebar } from "../components/detail-drawer/AdFormatSidebar";



const meta: Meta<typeof AdFormatSidebar> = {
  title: "Marketplace/AdFormatSidebar",
  component: AdFormatSidebar,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof AdFormatSidebar>;

const formats = [
  {
    id: "full-page",
    name: "Full Page",
    category: "Standard Formats",
    price: "25000",
    dimensions: "33 x 52",
    format_type: "standard",
  },
  {
    id: "half-page",
    name: "Half Page",
    category: "Standard Formats",
    price: "15000",
    dimensions: "33 x 26",
    format_type: "standard",
  },
  {
    id: "front-cover",
    name: "Front Cover",
    category: "Premium Cover Positions",
    price: "50000",
    dimensions: "33 x 52",
    format_type: "standard",
  },
];

const nonCustomByCategory = {
  "Standard Formats": formats.slice(0, 2),
  "Premium Cover Positions": formats.slice(2),
};

const Template = (args: any) => {
  const [selectedFormat, setSelectedFormat] = useState(args.selectedFormat);

  return (
    <div className="h-screen bg-white">
      <AdFormatSidebar
        {...args}
        selectedFormat={selectedFormat}
        onSelectFormat={setSelectedFormat}
      />
    </div>
  );
};

export const NewspaperFormats: Story = {
  render: Template,
  args: {
    isLoading: false,
    formats: formats as any,
    nonCustomByCategory: nonCustomByCategory as any,
    allCustomDimensions: [
      { id: "custom-1", length: "10", width: "8", price: "12000" },
    ],
    customSentinelFormat: undefined,
    selectedFormat: "full-page",
    isCustomSelected: false,
  },
};

export const MagazineFormats: Story = {
  render: Template,
  args: {
    isLoading: false,
    formats: formats as any,
    nonCustomByCategory: {
      "Page Formats": formats.slice(0, 2),
      "Premium Cover Positions": formats.slice(2),
    } as any,
    allCustomDimensions: [
      { id: "custom-1", length: "10", width: "8", price: "12000" },
    ],
    customSentinelFormat: undefined,
    selectedFormat: "front-cover",
    isCustomSelected: false,
  },
};