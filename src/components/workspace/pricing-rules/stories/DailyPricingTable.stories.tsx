import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";


import type { DayKey } from "../pricing.types";
import { DailyPricingTable } from "../dailyPricingCalendar/DailyPricingTable";

const meta: Meta<typeof DailyPricingTable> = {
  title: "Workspace/Pricing Rules/Daily Pricing/DailyPricingTable",
  component: DailyPricingTable,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DailyPricingTable>;

const mockDraft: Record<DayKey, number> = {
  mon: 1,
  tue: 1,
  wed: 1.1,
  thu: 1,
  fri: 1.25,
  sat: 1.5,
  sun: 1.5,
};

const Template = (args: any) => {
  const [draft, setDraft] = useState<Record<DayKey, number>>(args.draft);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <DailyPricingTable
        {...args}
        draft={draft}
        handleChange={(day, value) =>
          setDraft((prev) => ({
            ...prev,
            [day]: value,
          }))
        }
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    draft: mockDraft,
    saving: false,
    BASE_AMOUNT: 100000,
  },
};

export const Saving: Story = {
  render: Template,
  args: {
    draft: mockDraft,
    saving: true,
    BASE_AMOUNT: 100000,
  },
};