import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingStep3 } from "./OnboardingStep3";

const meta: Meta<typeof OnboardingStep3> = {
  title: "Onboarding/OnboardingStep3",
  component: OnboardingStep3,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof OnboardingStep3>;

const pageVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export const CastCrewComplete: Story = {
  args: {
    categoryName: "Cast & Crew",
    moduleCount: 1,
    moduleNames: ["Camera & Lighting", "Director of Photography"],
    otherValue: "Assistant DOP",
    onBack: () => console.log("Back"),
    onComplete: () => console.log("Complete"),
    variants: pageVariants,
  },
};

export const ProductionComplete: Story = {
  args: {
    categoryName: "Production",
    moduleCount: 3,
    moduleNames: ["Studio Management", "Accounting", "HR & Legal"],
    onBack: () => console.log("Back"),
    onComplete: () => console.log("Complete"),
    variants: pageVariants,
  },
};

export const SavingState: Story = {
  args: {
    categoryName: "Rentals",
    moduleCount: 2,
    moduleNames: ["Equipment Catalog", "Inventory Tracking"],
    isPending: true,
    onBack: () => console.log("Back"),
    onComplete: () => console.log("Complete"),
    variants: pageVariants,
  },
};
