import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Label } from "./label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const meta = {
  title: "UI/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select defaultValue="mumbai">
      <SelectTrigger>
        <SelectValue placeholder="Pick a city" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="mumbai">Mumbai</SelectItem>
        <SelectItem value="delhi">Delhi</SelectItem>
        <SelectItem value="bangalore">Bangalore</SelectItem>
        <SelectItem value="pune">Pune</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="space-y-2">
      <Label htmlFor="story-select">City</Label>
      <Select defaultValue="delhi">
        <SelectTrigger id="story-select">
          <SelectValue placeholder="Select city" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="mumbai">Mumbai</SelectItem>
          <SelectItem value="delhi">Delhi</SelectItem>
          <SelectItem value="bangalore">Bangalore</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled defaultValue="mumbai">
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="mumbai">Mumbai</SelectItem>
      </SelectContent>
    </Select>
  ),
};
