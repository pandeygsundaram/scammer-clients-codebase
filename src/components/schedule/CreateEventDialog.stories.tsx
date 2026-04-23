import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import CreateEventDialog from "./CreateEventDialog";

const meta: Meta<typeof CreateEventDialog> = {
  title: "Schedule/CreateEventDialog",
  component: CreateEventDialog,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CreateEventDialog>;

export const CreateMode: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <CreateEventDialog
        open={open}
        onClose={() => setOpen(false)}
        onSave={(ev) => { console.log("saved", ev); setOpen(false); }}
        timelineName="Main Shoot"
      />
    );
  },
};

export const EditMode: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <CreateEventDialog
        open={open}
        onClose={() => setOpen(false)}
        onSave={(ev) => { console.log("saved", ev); }}
        onDelete={() => console.log("deleted")}
        timelineName="Main Shoot"
        initial={{
          id: "1",
          name: "Act 1 Chase Sequence Prep",
          phase: "Pre-Production",
          category: "Storyboard",
          status: "In Progress",
          startDate: "2026-04-01",
          endDate: "2026-04-15",
          tasks: [
            { id: "t1", text: "Finalize camera lens package", done: false },
            { id: "t2", text: "Coordinate with stunt lead", done: true },
          ],
          assignedMembers: ["Alex Chen", "Sarah J. Miller"],
          notes: "Need to confirm locations before start.",
        }}
      />
    );
  },
};
