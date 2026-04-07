import type { Meta, StoryObj } from "@storybook/react";
import { AuthButton } from "./AuthButton";

const meta: Meta<typeof AuthButton> = {
  title: "Auth/AuthButton",
  component: AuthButton,
  tags: ["autodocs"],
  argTypes: {
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof AuthButton>;

export const Default: Story = {
  args: {
    children: "Send verification code",
  },
};

export const Loading: Story = {
  args: {
    children: "Send verification code",
    loading: true,
    loadingText: "Sending...",
  },
};

export const Disabled: Story = {
  args: {
    children: "Verify & continue",
    disabled: true,
  },
};
