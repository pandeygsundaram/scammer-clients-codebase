import type { Meta, StoryObj } from "@storybook/react";
import AllAudition from "./AllAudition";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const meta: Meta<typeof AllAudition> = {
  title: "Audition/AllAudition",
  component: AllAudition,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof AllAudition>;

export const Default: Story = {
  args: {},
};
