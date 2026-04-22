import type { Meta, StoryObj } from "@storybook/react";
import DayWiseView from "./DayWiseView";

const meta: Meta<typeof DayWiseView> = {
  title: "Budget/DayWiseView",
  component: DayWiseView,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof DayWiseView>;

export const Default: Story = {};
