import type { Meta, StoryObj } from "@storybook/react";
import { PhoneInput } from "./PhoneInput";
import { useState } from "react";

const meta: Meta<typeof PhoneInput> = {
  title: "Auth/PhoneInput",
  component: PhoneInput,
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
type Story = StoryObj<typeof PhoneInput>;

const PhoneInputWithState = (args: any) => {
  const [phoneNumber, setPhoneNumber] = useState(args.phoneNumber || "");
  return <PhoneInput {...args} phoneNumber={phoneNumber} onChange={setPhoneNumber} />;
};

export const Default: Story = {
  render: (args) => <PhoneInputWithState {...args} />,
  args: {
    phoneNumber: "",
    isPhoneValid: false,
    isPhoneValidIndian: false,
  },
};

export const Valid: Story = {
  render: (args) => <PhoneInputWithState {...args} />,
  args: {
    phoneNumber: "98765 43210",
    isPhoneValid: true,
    isPhoneValidIndian: true,
  },
};

export const InvalidPrefix: Story = {
  render: (args) => <PhoneInputWithState {...args} />,
  args: {
    phoneNumber: "58765 43210",
    isPhoneValid: true,
    isPhoneValidIndian: false,
    phoneTouched: true,
  },
};

export const ErrorState: Story = {
  render: (args) => <PhoneInputWithState {...args} />,
  args: {
    phoneNumber: "9876",
    isPhoneValid: false,
    phoneError: "Please enter a valid 10-digit phone number.",
    phoneTouched: true,
  },
};
