import type { Meta, StoryObj } from "@storybook/react";
import { PrimaryWelcomeButton, SecondaryWelcomeButton } from "./WelcomeButtons";
import { IoAdd, IoSearch } from "react-icons/io5";

const meta: Meta = {
  title: "UI/WelcomeButtons",
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;

export const Primary: StoryObj<typeof PrimaryWelcomeButton> = {
  render: (args) => <PrimaryWelcomeButton {...args} />,
  args: {
    label: "Post A Job",
    onClick: () => console.log("Primary clicked"),
    icon: <IoAdd />,
  },
};

export const Secondary: StoryObj<typeof SecondaryWelcomeButton> = {
  render: (args) => <SecondaryWelcomeButton {...args} />,
  args: {
    label: "Find Talent",
    onClick: () => console.log("Secondary clicked"),
    icon: <IoSearch />,
  },
};
