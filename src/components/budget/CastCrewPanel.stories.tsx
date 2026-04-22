import type { Meta, StoryObj } from "@storybook/react";
import CastCrewPanel from "./CastCrewPanel";

const meta: Meta<typeof CastCrewPanel> = {
  title: "Budget/CastCrewPanel",
  component: CastCrewPanel,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CastCrewPanel>;

export const Default: Story = {};
