import type { Meta, StoryObj } from "@storybook/react";
import { createRef, useState } from "react";
import {
  Building2,
  LayoutDashboard,
  CreditCard,
  Percent,
  ShieldCheck,
} from "lucide-react";
import { TabBar } from "../../../features/rental/studio/components/addStudio/TabBar";

const tabs = [
  { id: "details", label: "Basic info", icon: Building2 },
  { id: "layout", label: "Layout & Equipment", icon: LayoutDashboard },
  { id: "pricing", label: "Services & Payment", icon: CreditCard },
  { id: "gst", label: "GST", icon: Percent },
  { id: "policies", label: "Policies", icon: ShieldCheck },
];

const meta: Meta<typeof TabBar> = {
  title: "Features/Rental/Agency/TabBar",
  component: TabBar,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof TabBar>;

export const Default: Story = {
  render: () => {
    const [currentTab, setCurrentTab] = useState("details");

    return (
      <TabBar
        scrollRef={createRef()}
        currentTab={currentTab}
        setActiveSection={setCurrentTab}
        tabs={tabs}
      />
    );
  },
};
