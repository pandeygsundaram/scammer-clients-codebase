// ServiceCollapsed.stories.tsx

import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ServiceCollapsed } from "./ServiceCollapsed";
import { ServicePricing } from "../../../types/addStudio";

const meta: Meta<typeof ServiceCollapsed> = {
  title: "Features/Rental/Agency/ServiceCollapsed",
  component: ServiceCollapsed,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
};

export default meta;

type Story = StoryObj<typeof ServiceCollapsed>;

const Template = (args: any) => {
  const [enabled, setEnabled] = useState(args.pricing.enabled);
  const [expanded, setExpanded] = useState(args.isExpanded);

  return (
    <div className="w-[700px] rounded-xl border border-zinc-200 bg-white shadow-sm">
      <ServiceCollapsed
        {...args}
        isExpanded={expanded}
        pricing={{ ...args.pricing, enabled }}
        updateService={(key, field, value) => {
          if (field === "enabled") setEnabled(value);
          args.updateService?.(key, field, value);
        }}
        setExpandedService={(key) => {
          setExpanded(!expanded);
          args.setExpandedService?.(key);
        }}
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    isExpanded: false,
    pricing: {
      enabled: false,
      hourlyRate: "",
      dayShiftRate: "",
      dayShiftDuration: "",
      volumeDiscountTiers: [],
      fullPackageMaxDuration: "",
      fullPackagePrice: "",
      deliverables: [],
    },

    svc: {
      key: "photography",
      label: "Photography",
      description: "Capture studio photos for clients",
    },
    updateService: (key: string, field: keyof ServicePricing, value: any) => {
      console.log("updateService:", { key, field, value });
    },
    setExpandedService: (key: string | null) => {
      console.log("setExpandedService:", key);
    },
  },
};
