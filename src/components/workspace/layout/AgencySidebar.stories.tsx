import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AgencySidebar } from "./AgencySidebar";

const nextNav = {
  appDirectory: true,
  navigation: {
    pathname: "/marketing/orders",
  },
};

const meta = {
  title: "Layout/Agency sidebar",
  component: AgencySidebar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    nextjs: nextNav,
  },
} satisfies Meta<typeof AgencySidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="min-h-screen bg-zinc-100">
      <AgencySidebar />
      <main className="pl-[200px] p-8">
        <h1 className="text-lg font-semibold text-zinc-900">Main area</h1>
        <p className="mt-2 max-w-prose text-sm text-zinc-600">
          Sidebar is fixed on the left; page content uses left padding to sit
          beside it, matching typical marketing workspace layouts.
        </p>
      </main>
    </div>
  ),
};

export const SidebarOnly: Story = {
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="relative h-[640px] w-[280px] overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 shadow-sm">
        <Story />
      </div>
    ),
  ],
  render: () => <AgencySidebar />,
};
