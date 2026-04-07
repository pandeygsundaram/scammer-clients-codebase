import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingDropdown } from "./OnboardingDropdown";

const meta: Meta<typeof OnboardingDropdown> = {
  title: "Onboarding/OnboardingDropdown",
  component: OnboardingDropdown,
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof OnboardingDropdown>;

const mockOptions = [
  { id: "1", name: "Art & Aesthetics" },
  { id: "2", name: "Camera & Lighting" },
  { id: "3", name: "Direction & VFX" },
  { id: "4", name: "Sound & Music" },
  { id: "5", name: "Others (Specify)", is_other: true },
];

export const Closed: Story = {
  args: {
    label: "Department",
    subtitle: "Select your primary department",
    options: mockOptions,
    selectedId: null,
    isOpen: false,
    onToggle: () => console.log("Toggle"),
    onSelect: (opt) => console.log("Selected:", opt),
  },
};

export const OpenWithSelection: Story = {
  args: {
    label: "Department",
    subtitle: "Select your primary department",
    options: mockOptions,
    selectedId: "2",
    isOpen: true,
    onToggle: () => console.log("Toggle"),
    onSelect: (opt) => console.log("Selected:", opt),
  },
};

export const Disabled: Story = {
  args: {
    label: "Role",
    subtitle: "Choose your primary role",
    options: [],
    selectedId: null,
    isOpen: false,
    disabled: true,
    onToggle: () => console.log("Toggle"),
    onSelect: (opt) => console.log("Selected:", opt),
  },
};
