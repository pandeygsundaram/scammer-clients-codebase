import type { Meta, StoryObj } from "@storybook/react";
import { WorkspaceLoading } from "../WorkspaceLoading";

const meta: Meta<typeof WorkspaceLoading> = {
  title: "Workspace/Common/WorkspaceLoading",
  component: WorkspaceLoading,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
};

export default meta;

type Story = StoryObj<typeof WorkspaceLoading>;

export const Default: Story = {};