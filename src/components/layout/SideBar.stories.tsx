"use client";

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Sidebar } from "./SideBar";

const meta = {
  title: "Layout/Production sidebar",
  parameters: {
    layout: "fullscreen",
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/script/story-movie/overview",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function SidebarFrame({ movieId }: { movieId: string }) {
  const [submenuOpen, setSubmenuOpen] = useState(false);

  return (
    <div className="min-h-[800px] w-full bg-zinc-100">
      <Sidebar
        movieId={movieId}
        submenuOpen={submenuOpen}
        setSubmenuOpen={setSubmenuOpen}
      />
      <main className="pl-[220px] p-6">
        <p className="text-sm text-zinc-600">
          Production sidebar with Budget department toggle. Use the Budget item
          to open the department panel.
        </p>
      </main>
    </div>
  );
}

export const Overview: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/script/story-movie/overview",
      },
    },
  },
  render: () => <SidebarFrame movieId="story-movie" />,
};

export const PrintMediaActive: Story = {
  parameters: {
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/script/story-movie/print-media/newspaper",
      },
    },
  },
  render: () => <SidebarFrame movieId="story-movie" />,
};
