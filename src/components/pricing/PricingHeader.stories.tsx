import type { Meta, StoryObj } from "@storybook/react";
import { PricingHeader } from "./PricingHeader";

const meta: Meta<typeof PricingHeader> = {
    title: "Pricing/PricingHeader",
    component: PricingHeader,
    parameters: {
        layout: "fullscreen",
    },
};

export default meta;
type Story = StoryObj<typeof PricingHeader>;

export const Default: Story = {
    args: {
        title: "Simple Pricing for Cast & Crew",
        description: "Showcase your talent, apply for auditions, and collaborate on projects — purpose-built for film industry professionals.",
        billingCycle: "monthly",
        setBillingCycle: (cycle) => console.log("Set billing cycle:", cycle),
    },
};

export const Yearly: Story = {
    args: {
        title: "Amplify Your Market Presence in Simple Pricing",
        description: "Showcase your services, and streamline your entire marketing operation through one integrated platform.",
        billingCycle: "yearly",
        setBillingCycle: (cycle) => console.log("Set billing cycle:", cycle),
    },
};
