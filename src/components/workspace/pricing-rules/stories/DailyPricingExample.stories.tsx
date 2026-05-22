import type { Meta, StoryObj } from "@storybook/react";


import type { DayKey } from "../pricing.types";
import { DailyPricingExample } from "../dailyPricingCalendar/DailyPricingExample";

const meta: Meta<typeof DailyPricingExample> = {
  title: "Workspace/Pricing Rules/Daily Pricing/DailyPricingExample",
  component: DailyPricingExample,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DailyPricingExample>;

const mockDraft: Record<DayKey, number> = {
  mon: 1,
  tue: 1,
  wed: 1.1,
  thu: 1,
  fri: 1.25,
  sat: 1.5,
  sun: 1.5,
};

export const Default: Story = {
  args: {
    draft: mockDraft,
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <DailyPricingExample {...args} />
    </div>
  ),
};