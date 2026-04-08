import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Input } from "./input";
import { Label } from "./label";

const meta = {
  title: "UI/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-sm space-y-2">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    type: { control: "text" },
    disabled: { control: "boolean" },
    placeholder: { control: "text" },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Email address",
    type: "email",
  },
};

export const WithLabel: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="story-input">Label</Label>
      <Input id="story-input" {...args} />
    </div>
  ),
  args: {
    placeholder: "Type here…",
  },
};

export const Password: Story = {
  args: {
    type: "password",
    placeholder: "Password",
    autoComplete: "current-password",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Disabled",
    disabled: true,
    defaultValue: "Cannot edit",
  },
};

export const Invalid: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="story-invalid">City</Label>
      <Input id="story-invalid" aria-invalid {...args} />
      <p className="text-sm text-destructive">This field is required.</p>
    </div>
  ),
  args: {
    placeholder: "Required",
    defaultValue: "",
  },
};
