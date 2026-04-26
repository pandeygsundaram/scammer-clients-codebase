import type { Meta, StoryObj } from "@storybook/react";
import MarketingPanel from "./MarketingPanel";

const meta: Meta<typeof MarketingPanel> = {
  title: "Budget/MarketingPanel",
  component: MarketingPanel,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof MarketingPanel>;

export const Default: Story = {};
