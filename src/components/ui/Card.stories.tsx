import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Button } from "./button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

const meta = {
  title: "UI/Card",
  component: Card,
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
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="border border-zinc-200 shadow-sm">
      <CardHeader>
        <CardTitle>Card title</CardTitle>
        <CardDescription>
          Supporting copy for this panel or summary block.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-zinc-600">
          Main content: metrics, forms, or lists go here.
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline" size="sm">
          Cancel
        </Button>
        <Button size="sm">Save</Button>
      </CardFooter>
    </Card>
  ),
};

export const Simple: Story = {
  render: () => (
    <Card className="border border-zinc-200 p-6 shadow-sm">
      <p className="text-sm text-zinc-700">
        A minimal card with only custom padding and content.
      </p>
    </Card>
  ),
};
