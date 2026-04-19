import type { Meta, StoryObj } from "@storybook/react";
import CreateAuditionExpert from "./CreateAudition";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const meta: Meta<typeof CreateAuditionExpert> = {
  title: "Audition/CreateAudition",
  component: CreateAuditionExpert,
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
type Story = StoryObj<typeof CreateAuditionExpert>;

export const Default: Story = {
  args: {
    initialMovie: {
      id: "mock-movie-id",
      project_name: "Mock Movie",
      is_completed: true,
      project_type: { name: "Feature Film" },
    },
    initialAuditionMode: {
      status: false,
      id: null,
    },
  },
};

export const EditMode: Story = {
  args: {
    initialMovie: {
      id: "mock-movie-id",
      project_name: "Mock Movie",
      is_completed: true,
      project_type: { name: "Feature Film" },
    },
    initialAuditionMode: {
      status: true,
      id: "mock-audition-id",
    },
  },
};
