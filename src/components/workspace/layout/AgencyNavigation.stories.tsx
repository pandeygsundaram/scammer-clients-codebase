import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

import { AgencySideNavBar } from "./AgencySideNavBar";
import { AgencyTopNavBar } from "./AgencyTopNavBar";

const meta = {
  title: "Layout/Agency Navigation",
  parameters: {
    layout: "fullscreen",
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/marketing/orders",
      },
    },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const TopAndSideNav: Story = {
  render: () => {
    const [activePage, setActivePage] = useState("orders");

    return (
      <div className="flex h-screen bg-zinc-50 text-zinc-900">
        <aside className="w-[200px] shrink-0 border-r border-zinc-200 bg-white">
          <AgencySideNavBar
            activePage={activePage}
            setActivePage={setActivePage}
          />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <AgencyTopNavBar
            activePage={activePage}
            userName="John Doe"
            userEmail="john@example.com"
            userRole="Admin"
            accountType="Agency"
          />

          <div className="p-8">
            <h1 className="text-lg font-semibold text-zinc-900">
              Main Content
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Click sidebar items to test active navigation state.
            </p>
          </div>
        </main>
      </div>
    );
  },
};

export const CollapsedSideNav: Story = {
  render: () => {
    const [activePage, setActivePage] = useState("orders");

    return (
      <div className="flex h-screen bg-zinc-50">
        <aside className="w-[48px] shrink-0 border-r border-zinc-200 bg-white">
          <AgencySideNavBar
            activePage={activePage}
            setActivePage={setActivePage}
            collapsed
          />
        </aside>

        <main className="flex flex-1 flex-col">
          <AgencyTopNavBar activePage={activePage} />
          <div className="p-8">Collapsed sidebar preview</div>
        </main>
      </div>
    );
  },
};

export const MobileTopNav: Story = {
  parameters: {
    viewport: {
      defaultViewport: "mobile1",
    },
  },

  render: () => (
    <div className="min-h-screen bg-zinc-50">
      <AgencyTopNavBar
        activePage="orders"
        isMobile
        onHamburgerClick={() => alert("Open mobile menu")}
        userName="John Doe"
        userRole="Admin"
      />

      <div className="p-4 text-sm text-zinc-600">Mobile top nav preview</div>
    </div>
  ),
};

export const SideNavOnly: Story = {
  parameters: {
    layout: "centered",
  },

  decorators: [
    (Story) => (
      <div className="h-[640px] w-[240px] overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
        <Story />
      </div>
    ),
  ],

  render: () => {
    const [activePage, setActivePage] = useState("orders");

    return (
      <AgencySideNavBar
        activePage={activePage}
        setActivePage={setActivePage}
      />
    );
  },
};