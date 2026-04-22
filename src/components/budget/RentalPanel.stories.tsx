import type { Meta, StoryObj } from "@storybook/react";
import RentalPanel from "./RentalPanel";

const meta: Meta<typeof RentalPanel> = {
  title: "Budget/RentalPanel",
  component: RentalPanel,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof RentalPanel>;

export const Default: Story = {};
