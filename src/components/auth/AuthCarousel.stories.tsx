import type { Meta, StoryObj } from "@storybook/react";
import { AuthCarousel } from "./AuthCarousel";
import React from "react";

const meta: Meta<typeof AuthCarousel> = {
  title: "Auth/Carousel",
  component: AuthCarousel,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof AuthCarousel>;

const DEFAULT_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1600352898709-6bfb20eb821e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMGRpcmVjdG9yJTIwZmlsbWluZyUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTY3NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Film production set",
  },
  {
    src: "https://images.unsplash.com/flagged/photo-1597694823741-2d95a07c3167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwY3JldyUyMGNhbWVyYSUyMGVxdWlwbWVudCUyMGJlaGluZCUyMHNjZW5lc3xlbnwxfHx8fDE3NzEzNTk2NDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    alt: "Film crew with camera equipment",
  },
];

const DEFAULT_STATS = [
  { label: "Production Houses Active", value: 580, suffix: "+" },
  { label: "Cast & Crew Users", value: 24000, suffix: "+" },
  { label: "Rental & Market Vendors", value: 1200, suffix: "+" },
];

const DEFAULT_STUDIOS = [
  { name: "Yash Raj Films", color: "#d97706", style: "italic" as const },
  { name: "DHARMA", color: "#2563eb", style: "normal" as const, tracking: "0.25em" },
  { name: "Red Chillies", color: "#dc2626", style: "normal" as const },
];

const DEFAULT_PLATFORMS = [
  {
    name: "Google",
    rating: "4.8",
    logo: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    ),
  },
  {
    name: "App Store",
    rating: "4.9",
    logo: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path
          d="M17.05 20.28c-.98.95-2.05.8-3.08.36-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.36C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"
          fill="#ffffff"
        />
      </svg>
    ),
  },
];

export const Default: Story = {
  args: {
    slides: DEFAULT_SLIDES,
    stats: DEFAULT_STATS,
    studios: DEFAULT_STUDIOS,
    platforms: DEFAULT_PLATFORMS,
    interval: 5000,
  },
};

export const SlowTransition: Story = {
  args: {
    ...Default.args,
    interval: 10000,
  },
};

export const WithoutStats: Story = {
  args: {
    ...Default.args,
    stats: [],
  },
};
