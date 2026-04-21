import type { Meta, StoryObj } from "@storybook/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InventoryHeaderCard } from "../../../features/rental/studio/components/InventoryHeaderCard";

const meta: Meta<typeof InventoryHeaderCard> = {
  title: "Features/Rental/Agency/InventoryHeaderCard",
  component: InventoryHeaderCard,
  tags: ["autodocs"],
  argTypes: {
    title: {
      description: "Main heading text",
      control: "text",
      table: {
        type: { summary: "string" },
      },
    },
    description: {
      description: "Subheading description text",
      control: "text",
      table: {
        type: { summary: "string" },
      },
    },
    children: {
      description: "Optional action element displayed on the right",
      control: false,
      table: {
        type: { summary: "React.ReactNode" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof InventoryHeaderCard>;

export const Default: Story = {
  args: {
    title: "Studio Inventory",
    description: "Manage your available studios and resources",
    children: (
      <Button size="sm" className="gap-2">
        <Plus className="h-4 w-4" />
        Add Studio
      </Button>
    ),
  },
};
