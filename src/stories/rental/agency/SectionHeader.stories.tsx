import type { Meta, StoryObj } from "@storybook/react";
import { Layers, ShieldCheck, CreditCard } from "lucide-react";
import SectionHeader from "../../../features/rental/studio/components/SectionHeader";

const meta: Meta<typeof SectionHeader> = {
  title: "Features/Rental/Agency/SectionHeader",
  component: SectionHeader,
  tags: ["autodocs"],
  args: {
    icon: Layers,
    title: "Type & Category",
    subtitle: "Select your studio type and specialization",
  },
};

export default meta;

type Story = StoryObj<typeof SectionHeader>;

export const Default: Story = {};
