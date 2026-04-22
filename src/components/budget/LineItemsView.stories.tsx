import type { Meta, StoryObj } from "@storybook/react";
import LineItemsView from "./LineItemsView";

const meta: Meta<typeof LineItemsView> = {
  title: "Budget/LineItemsView",
  component: LineItemsView,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LineItemsView>;

export const Default: Story = {};
