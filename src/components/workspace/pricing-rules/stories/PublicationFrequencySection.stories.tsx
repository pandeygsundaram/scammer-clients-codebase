import type { Meta, StoryObj } from "@storybook/react";
import { PublicationFrequencySection } from "../publicationFrequency/PublicationFrequencySection";



const meta: Meta<typeof PublicationFrequencySection> = {
  title: "Workspace/Magazine/Pricing/PublicationFrequencySection",
  component: PublicationFrequencySection,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof PublicationFrequencySection>;

export const Monthly: Story = {
  args: {
    durationType: "monthly",
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <PublicationFrequencySection {...args} />
    </div>
  ),
};

export const Weekly: Story = {
  args: {
    durationType: "weekly",
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <PublicationFrequencySection {...args} />
    </div>
  ),
};

export const NoFrequency: Story = {
  args: {
    durationType: null,
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <PublicationFrequencySection {...args} />
    </div>
  ),
};