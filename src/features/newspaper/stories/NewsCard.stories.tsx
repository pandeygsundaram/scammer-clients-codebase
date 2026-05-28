import type { Meta, StoryObj } from "@storybook/react";
import { NewsCard } from "../components/NewsCard";


const meta: Meta<typeof NewsCard> = {
  title: "Marketplace/NewsCard",
  component: NewsCard,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof NewsCard>;

const mockNews = {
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

export const GridView: Story = {
  args: {
    newspaper: mockNews as any,
    viewMode: "grid",
    onViewDetails: (item) => console.log("View details", item),
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-[285px]">
        <NewsCard {...args} />
      </div>
    </div>
  ),
};

export const ListView: Story = {
  args: {
    newspaper: mockNews as any,
    viewMode: "list",
    onViewDetails: (item) => console.log("View details", item),
  },
  render: (args) => (
    <div className="min-h-screen bg-zinc-50 p-6">
      <NewsCard {...args} />
    </div>
  ),
};