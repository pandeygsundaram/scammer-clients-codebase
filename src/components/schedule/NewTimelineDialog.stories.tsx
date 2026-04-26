import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import NewTimelineDialog from "./NewTimelineDialog";

const meta: Meta<typeof NewTimelineDialog> = {
  title: "Schedule/NewTimelineDialog",
  component: NewTimelineDialog,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof NewTimelineDialog>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <NewTimelineDialog
        open={open}
        onClose={() => setOpen(false)}
        onCreate={(name, type) => console.log("created", name, type)}
      />
    );
  },
};
