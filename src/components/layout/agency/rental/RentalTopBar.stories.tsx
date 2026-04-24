import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RentalTopBar } from "./RentalTopBar";

const meta: Meta<typeof RentalTopBar> = {
  title: "Layout/Rental/RentalTopBar",
  component: RentalTopBar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Top navigation bar with breadcrumb, search, notifications, and responsive mobile behavior.",
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof RentalTopBar>;

export const Default: Story = {
  render: () => {
    const [activePage] = useState("inventory-studios");

    return <RentalTopBar activePage={activePage} isMobile={false} />;
  },
};
