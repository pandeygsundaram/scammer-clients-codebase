import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";


import type { DeadlineItem } from "@/lib/api/bookingDeadline";
import { SameDeadlineForm } from "../bookingDeadline/SameDeadlineForm";

const meta: Meta<typeof SameDeadlineForm> = {
  title: "Workspace/Pricing Rules/Booking Deadline/SameDeadlineForm",
  component: SameDeadlineForm,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SameDeadlineForm>;

const mockDeadline: DeadlineItem[] = [
  {
    publication_day: "mon",
    lead_time: "1_day_before",
    cutoff_time: "17:00",
  },
];

const Template = (args: any) => {
  const [deadline, setDeadline] = useState<DeadlineItem[]>(args.deadline);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <SameDeadlineForm
        {...args}
        deadline={deadline}
        onLeadTimeChange={(value) =>
          setDeadline((prev) =>
            prev.map((item) => ({
              ...item,
              lead_time: value as DeadlineItem["lead_time"],
            }))
          )
        }
        onCutoffTimeChange={(value) =>
          setDeadline((prev) =>
            prev.map((item) => ({
              ...item,
              cutoff_time: value,
            }))
          )
        }
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    deadline: mockDeadline,
  },
};