import type { Meta, StoryObj } from "@storybook/react";
import { PricingComparisonTable } from "./PricingComparisonTable";
import { Layers, Users, Building2, Package, Tag, MessageSquare } from "lucide-react";

const meta: Meta<typeof PricingComparisonTable> = {
    title: "Pricing/PricingComparisonTable",
    component: PricingComparisonTable,
    parameters: {
        layout: "fullscreen",
    },
};

export default meta;
type Story = StoryObj<typeof PricingComparisonTable>;

const mockPlans = [
    {
        id: "1",
        name: "Basic",
        prices: [{ amount: 499, is_most_popular: false }],
        limits: [{ key: "limit_1", label: "10 Actions" }],
        features: [{ feature: "Feature A", enabled: true }, { feature: "Feature B", enabled: false }]
    },
    {
        id: "2",
        name: "Growth",
        prices: [{ amount: 999, is_most_popular: true }],
        limits: [{ key: "limit_1", label: "50 Actions" }],
        features: [{ feature: "Feature A", enabled: true }, { feature: "Feature B", enabled: true }]
    },
    {
        id: "3",
        name: "Enterprise",
        prices: [{ amount: 2499, is_most_popular: false }],
        limits: [{ key: "limit_1", label: "Unlimited" }],
        features: [{ feature: "Feature A", enabled: true }, { feature: "Feature B", enabled: true }]
    }
];

const mockRows = [
    { type: "limit", key: "limit_1", label: "Action Limit" },
    { type: "feature", key: "Feature A", label: "Feature A" },
    { type: "feature", key: "Feature B", label: "Feature B" }
];

const mockIcons = {
    "Action Limit": Layers,
    "Feature A": MessageSquare,
    "Feature B": Tag,
};

export const Default: Story = {
    args: {
        activePlans: mockPlans as any,
        comparisonRows: mockRows,
        featureIconMap: mockIcons,
    },
};
