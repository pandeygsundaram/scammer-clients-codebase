import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";


import type { DayKey, DeadlineItem } from "@/lib/api/bookingDeadline";
import { DeadlineDaysTable } from "../bookingDeadline/DeadlineDaysTable";

const meta: Meta<typeof DeadlineDaysTable> = {
  title: "Workspace/Pricing Rules/Booking Deadline/DeadlineDaysTable",
  component: DeadlineDaysTable,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DeadlineDaysTable>;

const mockDeadlineMap: Record<DayKey, DeadlineItem> = {
  mon: { publication_day: "mon", lead_time: "1_day_before", cutoff_time: "17:00" },
  tue: { publication_day: "tue", lead_time: "1_day_before", cutoff_time: "17:00" },
  wed: { publication_day: "wed", lead_time: "1_day_before", cutoff_time: "17:00" },
  thu: { publication_day: "thu", lead_time: "1_day_before", cutoff_time: "17:00" },
  fri: { publication_day: "fri", lead_time: "1_day_before", cutoff_time: "17:00" },
  sat: { publication_day: "sat", lead_time: "2_day_before", cutoff_time: "14:00" },
  sun: { publication_day: "sun", lead_time: "2_day_before", cutoff_time: "14:00" },
};

const Template = (args: any) => {
  const [deadlineMap, setDeadlineMap] =
    useState<Record<DayKey, DeadlineItem>>(args.deadlineMap);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <DeadlineDaysTable
        {...args}
        deadlineMap={deadlineMap}
        onUpdateDeadline={(dayKey, field, value) =>
          setDeadlineMap((prev) => ({
            ...prev,
            [dayKey]: {
              ...prev[dayKey],
              [field]: value,
            },
          }))
        }
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    deadlineMap: mockDeadlineMap,
    sameForAll: false,
  },
};

export const SameForAllDisabledRows: Story = {
  render: Template,
  args: {
    deadlineMap: mockDeadlineMap,
    sameForAll: true,
  },
};