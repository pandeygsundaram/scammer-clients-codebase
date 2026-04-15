import type { Meta, StoryObj } from "@storybook/react";
import AuditionsPage from "./Auditions.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const meta: Meta<typeof AuditionsPage> = {
  title: "Audition/AuditionsPage",
  component: AuditionsPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/audition",
        query: {
          tab: "dashboard",
        },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AuditionsPage>;

export const Dashboard: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
};

export const ProjectSetup: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "projectsetup" },
      },
    },
  },
};

export const CreateAudition: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "create" },
      },
    },
  },
};

export const AllAuditions: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "all" },
      },
    },
  },
};

export const Pipeline: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "pipeline" },
      },
    },
  },
};

export const Talent: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "talent" },
      },
    },
  },
};

export const Collaboration: Story = {
  args: {
    user: { id: "1", role: "producer" },
  },
  parameters: {
    nextjs: {
      navigation: {
        query: { tab: "collaboration" },
      },
    },
  },
};

