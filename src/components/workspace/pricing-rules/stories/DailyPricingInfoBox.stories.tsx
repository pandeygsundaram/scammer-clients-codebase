import type { Meta, StoryObj } from "@storybook/react";
import { DailyPricingInfoBox } from "../dailyPricingCalendar/DailyPricingInfoBox";



const meta: Meta<typeof DailyPricingInfoBox> = {
  title: "Workspace/Pricing Rules/Daily Pricing/DailyPricingInfoBox",
  component: DailyPricingInfoBox,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DailyPricingInfoBox>;

export const Default: Story = {
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <DailyPricingInfoBox />
    </div>
  ),
};