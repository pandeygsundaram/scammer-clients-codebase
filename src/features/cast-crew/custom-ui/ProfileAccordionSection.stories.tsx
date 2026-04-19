import type { Meta, StoryObj } from "@storybook/react";
import { ProfileAccordionSection } from "./ProfileAccordionSection";
import { Accordion } from "@/components/ui/accordion";
import { User, Shield, Briefcase } from "lucide-react";

const meta: Meta<typeof ProfileAccordionSection> = {
  title: "CastCrew/CustomUI/ProfileAccordionSection",
  component: ProfileAccordionSection,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <Accordion type="multiple" className="w-full max-w-3xl border rounded-xl p-4">
        <Story />
      </Accordion>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProfileAccordionSection>;

export const Default: Story = {
  args: {
    value: "basic-info",
    title: "Basic Information",
    icon: User,
    completed: true,
    children: (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">This is where your basic profile information lives.</p>
        <div className="h-20 bg-zinc-50 rounded-xl border border-dashed border-zinc-200 flex items-center justify-center text-zinc-400">
          Component Content
        </div>
      </div>
    ),
  },
};

export const Pending: Story = {
  args: {
    value: "security",
    title: "Security Settings",
    icon: Shield,
    completed: false,
    children: (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">Please complete your security settings.</p>
      </div>
    ),
  },
};

export const Mixed: Story = {
  render: () => (
    <Accordion type="multiple" className="space-y-4 w-full max-w-3xl">
      <ProfileAccordionSection value="p1" title="Personal Info" icon={User} completed={true}>
        <p className="p-4">Personal Details Content</p>
      </ProfileAccordionSection>
      <ProfileAccordionSection value="p2" title="Work History" icon={Briefcase} completed={false}>
        <p className="p-4">Work History Content</p>
      </ProfileAccordionSection>
    </Accordion>
  ),
};
