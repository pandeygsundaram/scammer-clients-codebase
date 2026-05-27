import type { Meta, StoryObj } from "@storybook/react";


import type { DayKey, DeadlineItem } from "@/lib/api/bookingDeadline";
import { BookingDeadlineSummary } from "../bookingDeadline/BookingDeadlineSummary";

const meta: Meta<typeof BookingDeadlineSummary> = {
  title: "Workspace/Pricing Rules/Booking Deadline/BookingDeadlineSummary",
  component: BookingDeadlineSummary,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof BookingDeadlineSummary>;

const mockDeadlineMap: Record<DayKey, DeadlineItem> = {
  mon: { publication_day: "mon", lead_time: "1_day_before", cutoff_time: "17:00" },
  tue: { publication_day: "tue", lead_time: "1_day_before", cutoff_time: "17:00" },
  wed: { publication_day: "wed", lead_time: "1_day_before", cutoff_time: "17:00" },
  thu: { publication_day: "thu", lead_time: "1_day_before", cutoff_time: "17:00" },
  fri: { publication_day: "fri", lead_time: "1_day_before", cutoff_time: "17:00" },
  sat: { publication_day: "sat", lead_time: "2_day_before", cutoff_time: "14:00" },
  sun: { publication_day: "sun", lead_time: "2_day_before", cutoff_time: "14:00" },
};

export const Default: Story = {
  args: {
    deadlineMap: mockDeadlineMap,
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <BookingDeadlineSummary {...args} />
    </div>
  ),
};