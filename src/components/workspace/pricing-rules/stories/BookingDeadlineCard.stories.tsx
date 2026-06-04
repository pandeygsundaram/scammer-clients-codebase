import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { BookingDeadlineCard } from "../BookingDeadlineCard";

const meta: Meta<typeof BookingDeadlineCard> = {
  title: "Workspace/Magazine/Pricing/BookingDeadlineCard",
  component: BookingDeadlineCard,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof BookingDeadlineCard>;

const Template = (args: any) => {
  const [deadlineDays, setDeadlineDays] = useState(args.deadlineDays ?? 3);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <BookingDeadlineCard
        {...args}
        deadlineDays={deadlineDays}
        onDeadlineDaysChange={(raw) => {
          console.log("Deadline changed", raw);
          setDeadlineDays(Number(raw));
        }}
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    deadlineDays: 3,
    isSavingDeadline: false,
    hasDeadlineConfig: true,
    isLoading: false,
  },
};

export const Saving: Story = {
  render: Template,
  args: {
    deadlineDays: 5,
    isSavingDeadline: true,
    hasDeadlineConfig: true,
    isLoading: false,
  },
};

export const ConfigNotFound: Story = {
  render: Template,
  args: {
    deadlineDays: 2,
    isSavingDeadline: false,
    hasDeadlineConfig: false,
    isLoading: false,
  },
};