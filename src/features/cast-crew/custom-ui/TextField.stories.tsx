import type { Meta, StoryObj } from "@storybook/react";
import { TextField } from "./TextField";

const meta: Meta<typeof TextField> = {
  title: "CastCrew/CustomUI/TextField",
  component: TextField,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  args: {
    label: "Full Name",
    placeholder: "Enter your full name",
  },
};

export const Required: Story = {
  args: {
    label: "Email Address",
    placeholder: "example@email.com",
    required: true,
  },
};

export const Disabled: Story = {
  args: {
    label: "Username",
    value: "johndoe",
    disabled: true,
  },
};
