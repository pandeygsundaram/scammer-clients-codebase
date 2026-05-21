import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";


import type { EditionEditState, UIScheduleEntry } from "../pricing.types";
import { EditionScheduleRow } from "../editionScheduleTable/EditionScheduleRow";

const meta: Meta<typeof EditionScheduleRow> = {
  title: "Workspace/Magazine/Pricing/EditionScheduleRow",
  component: EditionScheduleRow,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof EditionScheduleRow>;

const mockEntry: UIScheduleEntry = {
    id: "edition-1",
    name: "April 2027",
    start_date: "2027-04-15",
    price_multiplier: 1.25,
    is_active: true,
    end_date: null,
    deadline_date: null,
    is_expired: false,
    status: "upcoming"
};

const emptyEditState: EditionEditState = {
  id: null,
  name: "",
  date: undefined,
  multiplier: "",
};

const Template = (args: any) => {
  const [editState, setEditState] = useState<EditionEditState>(args.editState);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <EditionScheduleRow
          {...args}
          editState={editState}
          onEditStateChange={setEditState}
          onStartEdit={(entry) =>
            setEditState({
              id: entry.id,
              name: entry.name,
              date: new Date(entry.start_date),
              multiplier: String(entry.price_multiplier),
            })
          }
          onCancelEdit={() => setEditState(emptyEditState)}
          onSaveEdit={(id) => console.log("Save", id)}
          onDelete={(id, name) => console.log("Delete", id, name)}
          onToggleActive={(entry) => console.log("Toggle", entry)}
        />
      </div>
    </div>
  );
};

export const Upcoming: Story = {
  render: Template,
  args: {
    entry: mockEntry,
    index: 0,
    bucket: "upcoming",
    editState: emptyEditState,
    deletingId: null,
    togglingId: null,
    isSavingEdit: false,
    deadline: {
      str: "12 Apr",
      isPast: false,
    },
  },
};

export const Editing: Story = {
  render: Template,
  args: {
    entry: mockEntry,
    index: 0,
    bucket: "upcoming",
    editState: {
      id: "edition-1",
      name: "April 2027",
      date: new Date("2027-04-15"),
      multiplier: "1.25",
    },
    deletingId: null,
    togglingId: null,
    isSavingEdit: false,
    deadline: {
      str: "12 Apr",
      isPast: false,
    },
  },
};

export const Expired: Story = {
  render: Template,
  args: {
    entry: {
      ...mockEntry,
      start_date: "2025-04-15",
      is_active: false,
    },
    index: 0,
    bucket: "expired",
    editState: emptyEditState,
    deletingId: null,
    togglingId: null,
    isSavingEdit: false,
    deadline: null,
  },
};