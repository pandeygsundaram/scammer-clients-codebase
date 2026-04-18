import type { Meta, StoryObj } from "@storybook/react";
import BudgetTopbar from "./BudgetTopbar";

const meta: Meta<typeof BudgetTopbar> = {
  title: "Budget/BudgetTopbar",
  component: BudgetTopbar,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
  argTypes: {
    notificationCount: { control: "number" },
    version: { control: "text" },
    projectName: { control: "text" },
    name: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof BudgetTopbar>;

export const Default: Story = {
  args: {
    name: "Sam",
    projectName: "Project Name",
    version: "V2",
    notificationCount: 6,
  },
};

export const NoNotifications: Story = {
  args: {
    name: "Sam",
    projectName: "My Film Project",
    version: "V1",
    notificationCount: 0,
  },
};

export const LongProjectName: Story = {
  args: {
    name: "Priya Sharma",
    projectName: "The Grand Bollywood Production 2025",
    version: "V3",
    notificationCount: 12,
  },
};
