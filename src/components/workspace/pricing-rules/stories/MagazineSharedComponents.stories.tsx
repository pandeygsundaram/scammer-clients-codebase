import type { Meta, StoryObj } from "@storybook/react";

import {
  ButtonLoader,
  EmptyState,
  InfoBox,
  SectionHeader,
  SkeletonRow,
  SurchargeListItem,
} from "../MagazineSharedComponents";

const meta = {
  title: "Workspace/Magazine/SharedComponents",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const InfoBoxStory: Story = {
  name: "InfoBox",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <InfoBox>
        <span className="font-semibold">How it works:</span> Configure pricing
        rules for magazine editions.
      </InfoBox>
    </div>
  ),
};

export const SectionHeaderStory: Story = {
  name: "SectionHeader",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <SectionHeader
          title="Duration Type"
          subtitle="Select the magazine publication frequency"
        />
      </div>
    </div>
  ),
};

export const SkeletonRowStory: Story = {
  name: "SkeletonRow",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <SkeletonRow />
      </div>
    </div>
  ),
};

export const EmptyStateStory: Story = {
  name: "EmptyState",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <EmptyState
        title="No editions scheduled yet"
        subtitle="Use the form below to add your first edition"
      />
    </div>
  ),
};

export const SurchargeListItemStory: Story = {
  name: "SurchargeListItem",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <SurchargeListItem
        surcharge={{
          id: "surcharge-1",
          label: "Diwali Special",
          multiplier: 3,
          startDate: "01 Nov 2026",
          endDate: "07 Nov 2026",
          active: true,
        }}
        onToggle={(id) => console.log("Toggle", id)}
        onDelete={(id) => console.log("Delete", id)}
      />
    </div>
  ),
};

export const ButtonLoaderStory: Story = {
  name: "ButtonLoader",
  render: () => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <button className="h-9 rounded-lg bg-[#4880FF] px-4 text-sm font-medium text-white inline-flex items-center">
        <ButtonLoader label="Saving…" />
      </button>
    </div>
  ),
};