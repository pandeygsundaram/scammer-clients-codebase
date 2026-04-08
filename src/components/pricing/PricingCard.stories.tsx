import type { Meta, StoryObj } from "@storybook/react";
import { PricingCard } from "./PricingCard";

const meta: Meta<typeof PricingCard> = {
    title: "Pricing/PricingCard",
    component: PricingCard,
    parameters: {
        layout: "centered",
    },
};

export default meta;
type Story = StoryObj<typeof PricingCard>;

const mockPlan = {
    id: "plan_1",
    name: "Starter",
    description: "Perfect for beginners",
    prices: [
        {
            id: "price_1",
            period: "monthly",
            amount: 999,
            actual_amount: 1499,
            discount_percentage: 33,
            tagline: "Basic features for everyone",
            is_most_popular: false,
        },
        {
            id: "price_2",
            period: "yearly",
            amount: 9990,
            display_monthly_equivalent: 832,
            display_regular_monthly_equivalent: 1249,
            actual_amount: 14990,
            discount_percentage: 33,
            tagline: "Basic features for everyone",
            is_most_popular: false,
        }
    ],
    limits: [
        { key: "inventory_limit", label: "Up to 50 Items" },
        { key: "user_limit", label: "2 Team Members" }
    ],
    features: [
        { feature: "Workspace Access", enabled: true },
        { feature: "Analytics", enabled: false }
    ]
};

const mockPopularPlan = {
    ...mockPlan,
    id: "plan_2",
    name: "Pro",
    prices: [
        {
            ...mockPlan.prices[0],
            id: "price_3",
            amount: 2499,
            is_most_popular: true,
        }
    ]
};

export const Monthly: Story = {
    args: {
        plan: mockPlan as any,
        billingCycle: "monthly",
        onSelect: () => console.log("Plan selected"),
        onStartTrial: () => console.log("Trial started"),
        subStatus: null,
        index: 0,
    },
};

export const YearlyMostPopular: Story = {
    args: {
        plan: mockPopularPlan as any,
        billingCycle: "yearly",
        onSelect: () => console.log("Plan selected"),
        onStartTrial: () => console.log("Trial started"),
        subStatus: { isActive: true, isTrial: true, isExpired: false, daysLeft: 10 },
        index: 1,
    },
    decorators: [
        (Story) => (
            <div className="pt-8">
                <Story />
            </div>
        ),
    ],
};
