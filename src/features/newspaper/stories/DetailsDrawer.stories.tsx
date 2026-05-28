import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DetailsDrawer } from "../components/DetailsDrawer";



const meta: Meta<typeof DetailsDrawer> = {
  title: "Marketplace/DetailsDrawer",
  component: DetailsDrawer,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof DetailsDrawer>;

const newspaperDetails = {
  id: "news-1",
  name: "Daily Times",
  description: "Leading regional newspaper with strong city reach.",
  image: "",
  readership: "1.5L",
  circulation: "50K",
  starting_price: 25000,
  schedule: "daily",
  languages: [{ name: "English" }],
};

const magazineDetails = {
  id: "mag-1",
  name: "Business Weekly",
  description: "Premium business magazine for founders and executives.",
  image: "",
  readership: "85K",
  circulation: "30K",
  starting_price: 45000,
  schedule: "monthly",
  languages: [{ name: "English" }],
};

const Template = (args: any) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <button
        className="rounded-lg bg-[#4880FF] px-4 py-2 text-sm font-medium text-white"
        onClick={() => setOpen(true)}
      >
        Open Drawer
      </button>

      <DetailsDrawer
        {...args}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
};

export const NewspaperDrawer: Story = {
  render: Template,
  args: {
    details: newspaperDetails as any,
    mediaType: "newsagency",
  },
};

export const MagazineDrawer: Story = {
  render: Template,
  args: {
    details: magazineDetails as any,
    mediaType: "magazine",
  },
};