import type { Meta, StoryObj } from "@storybook/react";
import { PricingTrustBar } from "./PricingTrustBar";

const meta: Meta<typeof PricingTrustBar> = {
    title: "Pricing/PricingTrustBar",
    component: PricingTrustBar,
    parameters: {
        layout: "fullscreen",
    },
};

export default meta;
type Story = StoryObj<typeof PricingTrustBar>;

export const NoSubscription: Story = {
    args: {
        onStartTrial: () => console.log("Trial started"),
        subStatus: null,
    },
};

export const TrialActive: Story = {
    args: {
        onStartTrial: () => console.log("Trial started"),
        subStatus: { isActive: true, isTrial: true, isExpired: false, daysLeft: 7 },
    },
};

export const TrialExpired: Story = {
    args: {
        onStartTrial: () => console.log("Trial started"),
        subStatus: { isActive: false, isTrial: false, isExpired: true, daysLeft: 0 },
    },
};
