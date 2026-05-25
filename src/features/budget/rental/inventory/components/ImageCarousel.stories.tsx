import type { Meta, StoryObj } from "@storybook/react";
import { ImageCarousel } from "./ImageCarousel";

export const Default: Story = {
  args: {
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
      "https://images.unsplash.com/photo-1492724441997-5dc865305da7",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba",
      "https://images.unsplash.com/photo-1526779259212-756e0c1c61b4",
    ],
    featured: true,
    className: "h-[300px]",
  },
};

const meta: Meta<typeof ImageCarousel> = {
  title: "Components/ImageCarousel",
  component: ImageCarousel,
  tags: ["autodocs"],
  args: {
    alt: "Studio Images",
  },
};

export default meta;

type Story = StoryObj<typeof ImageCarousel>;
