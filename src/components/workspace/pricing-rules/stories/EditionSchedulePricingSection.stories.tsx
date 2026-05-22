import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";


import type {
  EditionEditState,
  EditionFormState,
  UIScheduleEntry,
} from "../pricing.types";
import { EditionSchedulePricingSection } from "../editionScheduleTable/EditionSchedulePricingSection";

const meta: Meta<typeof EditionSchedulePricingSection> = {
  title: "Workspace/Magazine/Pricing/EditionSchedulePricingSection",
  component: EditionSchedulePricingSection,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof EditionSchedulePricingSection>;

const initialAddForm: EditionFormState = {
  name: "",
  date: undefined,
  multiplier: "1.0",
};

const emptyEditState: EditionEditState = {
  id: null,
  name: "",
  date: undefined,
  multiplier: "",
};

const upcomingEntries: UIScheduleEntry[] = [
  {
      id: "edition-1",
      name: "April 2027",
      start_date: "2027-04-15",
      price_multiplier: 1.25,
      is_active: true,
      end_date: null,
      deadline_date: null,
      is_expired: false,
      status: "upcoming"
  },
  {
      id: "edition-2",
      name: "May 2027",
      start_date: "2027-05-15",
      price_multiplier: 1,
      is_active: true,
      end_date: null,
      deadline_date: null,
      is_expired: false,
      status: "upcoming"
  },
];

const expiredEntries: UIScheduleEntry[] = [
  {
      id: "edition-old-1",
      name: "January 2025",
      start_date: "2025-01-15",
      price_multiplier: 1.1,
      is_active: false,
      end_date: null,
      deadline_date: null,
      is_expired: false,
      status: "upcoming"
  },
];

const Template = (args: any) => {
  const [addForm, setAddForm] = useState<EditionFormState>(args.addForm);
  const [editState, setEditState] = useState<EditionEditState>(
    args.editState
  );
  const [deadlineDays, setDeadlineDays] = useState(args.deadlineDays);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <EditionSchedulePricingSection
        {...args}
        addForm={addForm}
        editState={editState}
        deadlineDays={deadlineDays}
        onDeadlineDaysChange={(raw) => setDeadlineDays(Number(raw))}
        onAddFormChange={setAddForm}
        onAddEntry={() => console.log("Add edition", addForm)}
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
        onRefresh={() => console.log("Refresh")}
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    durationType: "monthly",
    isLoading: false,
    isLoadingExpired: false,
    upcomingEntries,
    expiredEntries,
    deadlineDays: 3,
    isSavingDeadline: false,
    hasDeadlineConfig: true,
    addForm: initialAddForm,
    isAdding: false,
    editState: emptyEditState,
    deletingId: null,
    togglingId: null,
    isSavingEdit: false,
    getDeadlineInfo: () => ({
      str: "12 Apr",
      isPast: false,
    }),
  },
};

export const Loading: Story = {
  render: Template,
  args: {
    durationType: "monthly",
    isLoading: true,
    isLoadingExpired: false,
    upcomingEntries: [],
    expiredEntries: [],
    deadlineDays: 3,
    isSavingDeadline: false,
    hasDeadlineConfig: true,
    addForm: initialAddForm,
    isAdding: false,
    editState: emptyEditState,
    deletingId: null,
    togglingId: null,
    isSavingEdit: false,
    getDeadlineInfo: () => null,
  },
};