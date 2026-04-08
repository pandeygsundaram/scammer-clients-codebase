import type { Meta, StoryObj } from "@storybook/react";
import { PricingTrialBanner } from "./PricingTrialBanner";

const meta: Meta<typeof PricingTrialBanner> = {
    title: "Pricing/PricingTrialBanner",
    component: PricingTrialBanner,
    parameters: {
        layout: "centered",
    },
};

export default meta;
type Story = StoryObj<typeof PricingTrialBanner>;

export const Default: Story = {
    args: {
        planDescription: "Try CineArtery Integrated Production Ecosystem for 15 days.",
        onStartTrial: () => console.log("Start free trial clicked"),
    },
};
