import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";

import { AddMemberModal } from "../modals/AddMemberModal";
import { messagesAPI, type ChatListItem, type MessageUser } from "../../../lib/api/messages";

const meta: Meta<typeof AddMemberModal> = {
  title: "Messages/Major/AddMemberModal",
  component: AddMemberModal,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof AddMemberModal>;

const mockUsers: MessageUser[] = [
  {
    id: "user-3",
    name: "Rahul Verma",
    first_name: "Rahul",
    last_name: "Verma",
    username: "rahul",
    email: "rahul@example.com",
    user_type: "cast_crew",
    account_type: "Director",
  } as any,
  {
    id: "user-4",
    name: "Royal Camera Rentals",
    first_name: "Royal",
    last_name: "Rentals",
    username: "royalrentals",
    email: "rental@example.com",
    user_type: "rental",
    account_type: "Rental Vendor",
  } as any,
];

const groupConversation: ChatListItem = {
  id: 2,
  slug: "group_movie_team",
  chat_type: "Group",
  group_name: "Movie Production Team",
  display_name: null,
  image: null,
  unread_count: 0,
  is_admin: true,
  is_live: true,
  is_blocked: false,
  chat_state: {
    is_starred: false,
    is_pinned: false,
    is_muted: false,
    is_archived: false,
    muted_until: null,
  },
  participants: [
    {
      id: "user-1",
      name: "Aarav Sharma",
      first_name: "Aarav",
      last_name: "Sharma",
      username: "aarav",
    },
    {
      id: "user-2",
      name: "Priya Mehta",
      first_name: "Priya",
      last_name: "Mehta",
      username: "priya",
    },
  ],
  last: null,
};

const mockApi = () => {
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

  (messagesAPI as any).addRoomMembers = async () => ({
    status: true,
    data: {},
  });
};

const Template = (args: any) => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    mockApi();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-lg bg-[#007FFF] px-4 py-2 text-sm font-semibold text-white"
      >
        Open Add Member
      </button>

      <AddMemberModal
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};

export const AddMemberToGroup: Story = {
  render: Template,
  args: {
    conversation: groupConversation,
    onMemberAdded: (user, conversation) =>
      console.log("Member added", user, conversation),
  },
};

export const AddMemberToBroadcast: Story = {
  render: Template,
  args: {
    conversation: {
      ...groupConversation,
      id: 3,
      slug: "broadcast_schedule_updates",
      chat_type: "Broadcast",
      group_name: "Schedule Updates",
    },
    onMemberAdded: (user, conversation) =>
      console.log("Member added", user, conversation),
  },
};