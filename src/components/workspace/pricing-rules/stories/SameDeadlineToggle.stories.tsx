import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SameDeadlineToggle } from "../bookingDeadline/SameDeadlineToggle";



const meta: Meta<typeof SameDeadlineToggle> = {
  title: "Workspace/Pricing Rules/Booking Deadline/SameDeadlineToggle",
  component: SameDeadlineToggle,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SameDeadlineToggle>;

const Template = (args: any) => {
  const [sameForAll, setSameForAll] = useState(args.sameForAll ?? false);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <SameDeadlineToggle
        {...args}
        sameForAll={sameForAll}
        onChange={setSameForAll}
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    sameForAll: false,
  },
};

export const Enabled: Story = {
  render: Template,
  args: {
    sameForAll: true,
  },
};