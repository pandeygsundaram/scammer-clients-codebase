import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import EventDetailDialog from "./EventDetailDialog";

const meta: Meta<typeof EventDetailDialog> = {
  title: "Schedule/EventDetailDialog",
  component: EventDetailDialog,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof EventDetailDialog>;

const sampleEvent = {
  id: "1",
  name: "Act 1 Chase Sequence Prep",
  phase: "Pre-Production" as const,
  category: "Storyboard",
  status: "In Progress" as const,
  startDate: "2026-04-24",
  endDate: "2026-04-29",
  tasks: [
    { id: "t1", text: "Finalize camera lens package for high-speed tracking", done: false },
    { id: "t2", text: "Coordinate with stunt lead on safety rig testing", done: false },
    { id: "t3", text: "Draft first-pass storyboard for motorcycle descent", done: true },
  ],
  assignedMembers: ["Alex Chen", "Sarah J. Miller", "Mark Stevens"],
  notes: "",
};

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    if (!open) return <button onClick={() => setOpen(true)}>Re-open</button>;
    return (
      <EventDetailDialog
        event={sampleEvent}
        onClose={() => setOpen(false)}
        onEdit={() => console.log("edit")}
      />
    );
  },
};
