import type { Meta, StoryObj } from "@storybook/react";
import { ProfileSectionCard } from "./ProfileSectionCard";
import { User, Shield, Globe } from "lucide-react";

const meta: Meta<typeof ProfileSectionCard> = {
  title: "CastCrew/CustomUI/ProfileSectionCard",
  component: ProfileSectionCard,
  tags: ["autodocs"],
  argTypes: {
    title: { control: "text" },
    icon: { control: "select", options: ["User", "Shield", "Globe"] },
  },
};

export default meta;
type Story = StoryObj<typeof ProfileSectionCard>;

export const Default: Story = {
  args: {
    title: "Basic Information",
    icon: User,
    children: (
      <div className="p-4 bg-zinc-50 rounded-lg border border-dashed border-zinc-200 text-center text-zinc-500">
        Content goes here
      </div>
    ),
  },
};

export const WithCustomIcon: Story = {
  args: {
    title: "Security Settings",
    icon: Shield,
    children: (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">Secure your account by enabling two-factor authentication.</p>
        <button className="px-4 py-2 bg-[#007FFF] text-white rounded-lg text-sm font-medium">Enable 2FA</button>
      </div>
    ),
  },
};
