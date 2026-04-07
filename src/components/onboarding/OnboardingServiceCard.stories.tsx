import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingServiceCard } from "./OnboardingServiceCard";

const meta: Meta<typeof OnboardingServiceCard> = {
  title: "Onboarding/OnboardingServiceCard",
  component: OnboardingServiceCard,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof OnboardingServiceCard>;

export const Unselected: Story = {
  args: {
    id: "1",
    name: "Camera Rentals",
    description: "ARRI · Sony · Red · Panavision",
    isSelected: false,
    onClick: () => console.log("Toggle"),
  },
};

export const Selected: Story = {
  args: {
    id: "1",
    name: "Camera Rentals",
    description: "ARRI · Sony · Red · Panavision",
    isSelected: true,
    onClick: () => console.log("Toggle"),
  },
};

export const Marketing: Story = {
  args: {
    id: "2",
    name: "Digital Marketing",
    description: "Social Media · SEO · Influencer · Campaigns",
    isSelected: true,
    onClick: () => console.log("Toggle"),
  },
};
