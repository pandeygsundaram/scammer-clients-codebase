import type { Meta, StoryObj } from "@storybook/react";
import ScheduleTopbar from "./ScheduleTopbar";

const meta: Meta<typeof ScheduleTopbar> = {
  title: "Schedule/ScheduleTopbar",
  component: ScheduleTopbar,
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
type Story = StoryObj<typeof ScheduleTopbar>;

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
