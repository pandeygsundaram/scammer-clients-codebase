import type { Meta, StoryObj } from "@storybook/react";
import { PreviewPanel } from "../components/detail-drawer/PreviewPanel";


const meta: Meta<typeof PreviewPanel> = {
  title: "Marketplace/PreviewPanel",
  component: PreviewPanel,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof PreviewPanel>;

export const NewspaperFullPagePreview: Story = {
  args: {
    selectedFormatData: {
      id: "full-page",
      name: "Full Page",
      category: "Full Page",
      price: "25000",
      dimensions: "33 x 52",
      format_type: "standard",
    } as any,
    selectedCustomDim: null,
    selectedFormatImages: [],
  },
  render: (args) => (
    <div className="max-w-[600px] border bg-white">
      <PreviewPanel {...args} />
    </div>
  ),
};

export const MagazineCoverPreview: Story = {
  args: {
    selectedFormatData: {
      id: "front-cover",
      name: "Front Cover",
      category: "Premium Cover Positions",
      price: "50000",
      dimensions: "33 x 52",
      format_type: "standard",
    } as any,
    selectedCustomDim: null,
    selectedFormatImages: [],
  },
  render: (args) => (
    <div className="max-w-[600px] border bg-white">
      <PreviewPanel {...args} />
    </div>
  ),
};

export const CustomSizePreview: Story = {
  args: {
    selectedFormatData: {
      id: "__custom__",
      name: "Custom Sized Ad",
      category: "Custom",
      price: "12000",
      format_type: "custom",
    } as any,
    selectedCustomDim: {
      id: "custom-1",
      length: "10",
      width: "8",
      price: "12000",
    },
    selectedFormatImages: [],
  },
  render: (args) => (
    <div className="max-w-[600px] border bg-white">
      <PreviewPanel {...args} />
    </div>
  ),
};