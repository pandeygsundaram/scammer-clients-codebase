// SidebarContent.stories.tsx

import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RentalSidebar } from "./RentalSidebar";

const meta: Meta<typeof RentalSidebar> = {
  title: "Layout/Rental/RentalSidebar",
  component: RentalSidebar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    activePage: {
      control: "text",
    },
    collapsed: {
      control: "boolean",
    },
    setActivePage: {
      action: "setActivePage",
    },
    setIsMobileMenuOpen: {
      action: "setIsMobileMenuOpen",
    },
  },
};

export default meta;

type Story = StoryObj<typeof RentalSidebar>;

const SidebarTemplate = (args: any) => {
  const [activePage, setActivePage] = useState(args.activePage || "dashboard");

  return (
    <div className="h-screen w-[260px] border-r border-zinc-200 bg-white">
      <RentalSidebar
        {...args}
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          args.setActivePage?.(page);
        }}
      />
    </div>
  );
};

export const Default: Story = {
  render: SidebarTemplate,
  args: {
    activePage: "dashboard",
    collapsed: false,
  },
};
