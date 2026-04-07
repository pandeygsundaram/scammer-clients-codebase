import type { Meta, StoryObj } from "@storybook/react";
import { OTPInput } from "./OTPInput";
import { useState } from "react";

const meta: Meta<typeof OTPInput> = {
  title: "Auth/OTPInput",
  component: OTPInput,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-[400px] p-8 bg-white border border-zinc-200 rounded-3xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof OTPInput>;

const OTPInputWithState = (args: any) => {
  const [otp, setOtp] = useState(args.otp || "");
  return <OTPInput {...args} otp={otp} onChange={setOtp} />;
};

export const Default: Story = {
  render: (args) => <OTPInputWithState {...args} />,
  args: {
    otp: "",
  },
};

export const PartiallyFilled: Story = {
  render: (args) => <OTPInputWithState {...args} />,
  args: {
    otp: "123",
  },
};

export const ErrorState: Story = {
  render: (args) => <OTPInputWithState {...args} />,
  args: {
    otp: "123456",
    otpError: "Invalid OTP or session expired. Please try again.",
    otpAttempts: 1,
    maxAttempts: 3,
  },
};

export const LastAttempt: Story = {
  render: (args) => <OTPInputWithState {...args} />,
  args: {
    otp: "",
    otpAttempts: 2,
    maxAttempts: 3,
  },
};

export const Loading: Story = {
  render: (args) => <OTPInputWithState {...args} />,
  args: {
    otp: "123456",
    loading: true,
  },
};
