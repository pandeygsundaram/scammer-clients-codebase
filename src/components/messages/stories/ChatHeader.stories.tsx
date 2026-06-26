import type { Meta, StoryObj } from "@storybook/react";

import { ChatHeader } from "../ChatHeader";
import type { ChatListItem } from "../../../lib/api/messages";

const meta: Meta<typeof ChatHeader> = {
  title: "Messages/Major/ChatHeaderMenus",
  component: ChatHeader,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ChatHeader>;

const baseChatState = {
  is_starred: false,
  is_pinned: false,
  is_muted: false,
  is_archived: false,
  muted_until: null,
};

const personalConversation: ChatListItem = {
  id: 1,
  slug: "private_user_1_user_2",
  chat_type: "Personal",
  group_name: null,
  display_name: "Aarav Sharma",
  image: null,
  unread_count: 0,
  is_admin: false,
  is_live: true,
  is_blocked: false,
  chat_state: baseChatState,
  participants: [
    {
      id: "user-1",
      name: "Aarav Sharma",
      first_name: "Aarav",
      last_name: "Sharma",
      username: "aarav",
    },
  ],
  last: null,
};

const groupConversation: ChatListItem = {
  ...personalConversation,
  id: 2,
  slug: "group_movie_team",
  chat_type: "Group",
  group_name: "Movie Production Team",
  display_name: null,
  is_admin: true,
  chat_state: {
    ...baseChatState,
    is_starred: true,
    is_pinned: true,
  },
  participants: [
    ...personalConversation.participants,
    {
      id: "user-2",
      name: "Priya Mehta",
      first_name: "Priya",
      last_name: "Mehta",
      username: "priya",
    },
    {
      id: "user-3",
      name: "Rahul Verma",
      first_name: "Rahul",
      last_name: "Verma",
      username: "rahul",
    },
  ],
};

const broadcastConversation: ChatListItem = {
  ...groupConversation,
  id: 3,
  slug: "broadcast_schedule_updates",
  chat_type: "Broadcast",
  group_name: "Schedule Updates",
  chat_state: {
    ...baseChatState,
    is_muted: true,
  },
};

export const PersonalHeaderMenu: Story = {
  args: {
    conversation: personalConversation,
    onMenuAction: (action, conversation) =>
      console.log("Header action", action, conversation),
  },
  render: (args) => (
    <div className="bg-zinc-50 p-6">
      <div className="overflow-visible rounded-xl border bg-white">
        <ChatHeader {...args} />
      </div>
    </div>
  ),
};

export const GroupHeaderMenu: Story = {
  args: {
    conversation: groupConversation,
    onMenuAction: (action, conversation) =>
      console.log("Header action", action, conversation),
  },
  render: (args) => (
    <div className="bg-zinc-50 p-6">
      <div className="overflow-visible rounded-xl border bg-white">
        <ChatHeader {...args} />
      </div>
    </div>
  ),
};

export const BroadcastHeaderMenu: Story = {
  args: {
    conversation: broadcastConversation,
    onMenuAction: (action, conversation) =>
      console.log("Header action", action, conversation),
  },
  render: (args) => (
    <div className="bg-zinc-50 p-6">
      <div className="overflow-visible rounded-xl border bg-white">
        <ChatHeader {...args} />
      </div>
    </div>
  ),
};

export const ProducerMovieSelector: Story = {
  args: {
    conversation: groupConversation,
    canSelectMovie: true,
    selectedMovieId: "movie-1",
    movies: [
      {
        id: "movie-1",
        title: "Project Alpha",
      } as any,
      {
        id: "movie-2",
        title: "Project Beta",
      } as any,
    ],
    onMenuAction: (action, conversation) =>
      console.log("Header action", action, conversation),
  },
  render: (args) => (
    <div className="bg-zinc-50 p-6">
      <div className="overflow-visible rounded-xl border bg-white">
        <ChatHeader {...args} />
      </div>
    </div>
  ),
};