import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingStep1 } from "./OnboardingStep1";

const meta: Meta<typeof OnboardingStep1> = {
  title: "Onboarding/OnboardingStep1",
  component: OnboardingStep1,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof OnboardingStep1>;

const mockCategories = [
  { id: "1", name: "Cast & Crew Talents", description: "Actors, DOPs, Art Directors, and other set technicians." },
  { id: "2", name: "Film/ Ad/ Corporate Companies", description: "Studio houses and corporate production entities." },
  { id: "3", name: "Rental Vendors", description: "Camera, lighting, and specialized equipment rentals." },
  { id: "4", name: "Marketing & Publicity Platform", description: "Media, PR, and advertising platform services." },
];

const containerStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

const itemFadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const pageVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export const Default: Story = {
  args: {
    categories: mockCategories,
    onSelect: (cat) => console.log("Selected:", cat),
    variants: pageVariants,
    containerStagger,
    itemFadeUp,
  },
};
