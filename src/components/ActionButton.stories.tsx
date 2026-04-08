import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Plus, Radio, Tv } from "lucide-react";

import { ActionButton } from "./ActionButton";

const meta = {
  title: "UI/ActionButton",
  component: ActionButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  args: {
    onClick: fn(),
  },
  argTypes: {
    variantType: {
      control: "select",
      options: ["ghost-soft", "primary"],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof ActionButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GhostSoft: Story = {
  args: {
    label: "Add format",
    variantType: "ghost-soft",
    icon: <Plus className="size-4" />,
  },
};

export const Primary: Story = {
  args: {
    label: "Continue",
    variantType: "primary",
  },
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <ActionButton
        label="Radio"
        variantType="ghost-soft"
        icon={<Radio className="size-4" />}
        onClick={fn()}
      />
      <ActionButton
        label="TV"
        variantType="ghost-soft"
        icon={<Tv className="size-4" />}
        onClick={fn()}
      />
      <ActionButton
        label="Get started"
        variantType="primary"
        onClick={fn()}
      />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    label: "Unavailable",
    variantType: "primary",
    disabled: true,
  },
};
