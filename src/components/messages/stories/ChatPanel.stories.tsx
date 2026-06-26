import type { Meta, StoryObj } from "@storybook/react";

import { ChatPanel } from "../ChatPanel";
import type { ChatListItem } from "../../../lib/api/messages";

const meta: Meta<typeof ChatPanel> = {
  title: "Messages/Major/ChatPanel",
  component: ChatPanel,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof ChatPanel>;

const baseChatState = {
  is_starred: false,
  is_pinned: false,
  is_muted: false,
  is_archived: false,
  muted_until: null,
};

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
    ...baseChatState,
    is_starred: true,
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

export const GroupChatPanel: Story = {
  args: {
    conversation: groupConversation,
    isInfoPanelOpen: false,
    onSendMessage: async (content) => {
      console.log("Send message", content);
      return null;
    },
    onSendMedia: async (file, messageType) => {
      console.log("Send media", file, messageType);
      return null;
    },
    onMenuAction: (action, conversation) =>
      console.log("Menu action", action, conversation),
  },
  render: (args) => (
    <div className="h-screen bg-zinc-50">
      <ChatPanel {...args} />
    </div>
  ),
};

export const GroupChatPanelWithInfo: Story = {
  args: {
    conversation: groupConversation,
    isInfoPanelOpen: true,
    onCloseInfoPanel: () => console.log("Close info"),
    onSendMessage: async (content) => {
      console.log("Send message", content);
      return null;
    },
    onSendMedia: async (file, messageType) => {
      console.log("Send media", file, messageType);
      return null;
    },
    onMenuAction: (action, conversation) =>
      console.log("Menu action", action, conversation),
    onRoomMemberAction: (params) => console.log("Room member action", params),
  },
  render: (args) => (
    <div className="h-screen bg-zinc-50">
      <ChatPanel {...args} />
    </div>
  ),
};

export const BlockedPersonalChatPanel: Story = {
  args: {
    conversation: {
      ...groupConversation,
      id: 1,
      slug: "private_user_1_user_2",
      chat_type: "Personal",
      group_name: null,
      display_name: "Aarav Sharma",
      is_blocked: true,
      is_admin: false,
      participants: groupConversation.participants.slice(0, 1),
    },
    isInfoPanelOpen: false,
    onSendMessage: async () => null,
    onSendMedia: async () => null,
    onMenuAction: (action, conversation) =>
      console.log("Menu action", action, conversation),
  },
  render: (args) => (
    <div className="h-screen bg-zinc-50">
      <ChatPanel {...args} />
    </div>
  ),
};