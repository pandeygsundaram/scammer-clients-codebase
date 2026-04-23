import type { Meta, StoryObj } from "@storybook/react";
import ScheduleDashboard from "./ScheduleDashboard";

const meta: Meta<typeof ScheduleDashboard> = {
  title: "Schedule/ScheduleDashboard",
  component: ScheduleDashboard,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ScheduleDashboard>;

export const Empty: Story = {};
