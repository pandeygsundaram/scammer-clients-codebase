import type { Meta, StoryObj } from "@storybook/react";
import { SelectField } from "./SelectField";

const meta: Meta<typeof SelectField> = {
  title: "CastCrew/CustomUI/SelectField",
  component: SelectField,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof SelectField>;

const options = [
  { id: "1", name: "Option 1" },
  { id: "2", name: "Option 2" },
  { id: "3", name: "Option 3" },
];

export const Default: Story = {
  args: {
    label: "Category",
    placeholder: "Select a category",
    options: options,
  },
};

export const Disabled: Story = {
  args: {
    label: "Category",
    placeholder: "Select a category",
    options: options,
    disabled: true,
  },
};
