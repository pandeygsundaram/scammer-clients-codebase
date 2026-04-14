import type { Meta, StoryObj } from "@storybook/react";
import { ProjectSetup } from "./ProjectSetup";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const meta: Meta<typeof ProjectSetup> = {
  title: "Audition/ProjectSetup",
  component: ProjectSetup,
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
type Story = StoryObj<typeof ProjectSetup>;

export const NewProject: Story = {
  args: {
    initialMovie: {
      id: "mock-movie-id",
      title: "Sample Movie Title",
      is_completed: false,
    },
  },
};

export const ExistingProject: Story = {
  args: {
    initialMovie: {
      id: "mock-movie-id",
      project_name: "Inception 2",
      description: "A sequel to the mind-bending thriller.",
      is_completed: true,
      project_type: { id: "p1", name: "Feature Film", code: "feature" },
      film_industry: [{ id: "i1", name: "Bollywood" }],
      category: [{ id: "g1", name: "Action" }],
      language: [{ id: "l1", name: "English" }],
    },
  },
};
