import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RentalLayout } from "./RentalLayout";

// Mock sidebar pages
const pages = ["dashboard", "inventory-studios", "bookings", "settings"];

// Mock children
const DummyContent = () => (
  <div className="p-6 text-sm text-zinc-600">Main content area</div>
);

const meta: Meta<typeof RentalLayout> = {
  title: "Layout/Rental/RentalLayout",
  component: RentalLayout,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Responsive sidebar layout with desktop sidebar, mobile drawer, and bottom navigation.",
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof RentalLayout>;

export const Default: Story = {
  render: () => {
    const [activePage, setActivePage] = useState("dashboard");

    return (
      <div className="h-screen">
        <RentalLayout activePage={activePage} setActivePage={setActivePage}>
          <DummyContent />
        </RentalLayout>
      </div>
    );
  },
};
