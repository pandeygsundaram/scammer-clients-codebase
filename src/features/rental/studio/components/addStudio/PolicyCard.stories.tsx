import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { PolicyCard } from "./PolicyCard";
import { PolicyItem } from "../../types/addStudio";

const meta: Meta<typeof PolicyCard> = {
  title: "Features/Rental/Studio/PolicyCard",
  component: PolicyCard,
};

export default meta;

type Story = StoryObj<typeof PolicyCard>;

const PolicyCardWrapper = (args: { policy: PolicyItem }) => {
  const [policies, setPolicies] = useState<PolicyItem[]>([args.policy]);

  return (
    <div className="max-w-md rounded-xl border border-zinc-200 p-4 group">
      {policies.map((policy) => (
        <PolicyCard key={policy.id} policy={policy} setPolicies={setPolicies} />
      ))}
    </div>
  );
};

export const Default: Story = {
  render: () => (
    <PolicyCardWrapper
      policy={{
        id: "1",
        heading: "Cancellation Policy",
        details: "Bookings cancelled within 24 hours are non-refundable.",
        isEditing: false,
      }}
    />
  ),
};

export const Editing: Story = {
  render: () => (
    <PolicyCardWrapper
      policy={{
        id: "2",
        heading: "Rescheduling Policy",
        details: "Rescheduling is allowed once without extra charges.",
        isEditing: true,
      }}
    />
  ),
};
