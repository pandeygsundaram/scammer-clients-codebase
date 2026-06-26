import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";

import { CreateChatModal } from "../modals/CreateChatModal";
import { messagesAPI } from "../../../lib/api/messages";
import { MessageUser } from "../messages.types";

const meta: Meta<typeof CreateChatModal> = {
  title: "Messages/Major/CreateChatModal",
  component: CreateChatModal,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof CreateChatModal>;

const mockUsers: MessageUser[] = [
  {
    id: "user-1",
    name: "Aarav Sharma",
    first_name: "Aarav",
    last_name: "Sharma",
    username: "aarav",
    email: "aarav@example.com",
    user_type: "cast_crew",
    account_type: "Actor",
  } as any,
  {
    id: "user-2",
    name: "Priya Mehta",
    first_name: "Priya",
    last_name: "Mehta",
    username: "priya",
    email: "priya@example.com",
    user_type: "producer",
    account_type: "Producer",
  } as any,
  {
    id: "user-3",
    name: "Royal Camera Rentals",
    first_name: "Royal",
    last_name: "Rentals",
    username: "royalrentals",
    email: "rental@example.com",
    user_type: "rental",
    account_type: "Rental Vendor",
  } as any,
];

const mockUserApi = () => {
  (messagesAPI as any).getAllUsers = async () => ({
    links: {
      next: "",
      previous: "",
    },
    page: {
      previous: null,
      next: null,
    },
    count: mockUsers.length,
    total_count: mockUsers.length,
    results: mockUsers,
  });

  (messagesAPI as any).createPrivateRoom = async () => ({
    status: true,
    data: {
      id: 10,
      slug: "private_user_1_user_2",
    },
  });

  (messagesAPI as any).createGroup = async () => ({
    status: true,
    data: {
      id: 11,
      slug: "group_project_alpha",
      group_name: "Project Alpha",
    },
  });

  (messagesAPI as any).createBroadcast = async () => ({
    status: true,
    data: {
      room_id: 12,
      slug: "broadcast_project_alpha",
      is_channel: true,
    },
  });
};

const Template = (args: any) => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    mockUserApi();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-lg bg-[#007FFF] px-4 py-2 text-sm font-semibold text-white"
      >
        Open Modal
      </button>

      <CreateChatModal
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};

export const NewPersonalConversation: Story = {
  render: Template,
  args: {
    mode: "conversation",
    selectedMovieId: "movie-1",
    onConversationCreated: (response, user) =>
      console.log("Conversation created", response, user),
  },
};

export const NewGroup: Story = {
  render: Template,
  args: {
    mode: "group",
    selectedMovieId: "movie-1",
    onGroupCreated: (response) => console.log("Group created", response),
  },
};

export const NewBroadcast: Story = {
  render: Template,
  args: {
    mode: "broadcast",
    selectedMovieId: "movie-1",
    onBroadcastCreated: (response) => console.log("Broadcast created", response),
  },
};