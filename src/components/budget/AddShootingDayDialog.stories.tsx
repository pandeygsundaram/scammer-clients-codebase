import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import AddShootingDayDialog from "./AddShootingDayDialog";

const meta: Meta<typeof AddShootingDayDialog> = {
  title: "Budget/AddShootingDayDialog",
  component: AddShootingDayDialog,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof AddShootingDayDialog>;

export const Open: Story = {
  args: {
    open: true,
    onClose: () => {},
    onCreateDay: () => {},
    nextDayNo: 6,
    listId: "mock-list",
  },
};
