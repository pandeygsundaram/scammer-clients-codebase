import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Textarea } from "./textarea";
import { Label } from "./label";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    disabled: { control: "boolean" },
    placeholder: { control: "text" },
    rows: { control: "number" },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Scene description, notes, feedback…",
    rows: 4,
  },
};

export const WithLabel: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="story-textarea">Notes</Label>
      <Textarea id="story-textarea" {...args} />
    </div>
  ),
  args: {
    placeholder: "Add production notes…",
    rows: 5,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "Read-only content",
    rows: 3,
  },
};
