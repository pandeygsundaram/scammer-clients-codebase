import type { Meta, StoryObj } from "@storybook/react";
import BudgetVersionDropdown from "./BudgetVersionDropdown";

const meta: Meta<typeof BudgetVersionDropdown> = {
  title: "Budget/BudgetVersionDropdown",
  component: BudgetVersionDropdown,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof BudgetVersionDropdown>;

export const Default: Story = {
  args: { activeVersion: "Standard Budget" },
};

export const LowBudget: Story = {
  args: { activeVersion: "Low Budget Option" },
};
