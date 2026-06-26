import type { Meta, StoryObj } from "@storybook/react";
import { useEffect } from "react";

import apiClient from "../../../lib/api-client";
import { messagesAPI, type ChatListItem } from "../../../lib/api/messages";
import { ConversationInfoPanel } from "../modals/ConversationInfoPanel";

const meta: Meta<typeof ConversationInfoPanel> = {
  title: "Messages/Major/ConversationInfoPanel",
  component: ConversationInfoPanel,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ConversationInfoPanel>;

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
      user_type: "cast_crew",
      department: "Acting",
      sub_department: "Lead Actor",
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
  participants: [
    {
      id: "user-1",
      name: "Aarav Sharma",
      first_name: "Aarav",
      last_name: "Sharma",
      username: "aarav",
      is_admin: true,
      user_type: "cast_crew",
      department: "Acting",
      sub_department: "Lead Actor",
    },
    {
      id: "user-2",
      name: "Priya Mehta",
      first_name: "Priya",
      last_name: "Mehta",
      username: "priya",
      user_type: "producer",
      department: "Production",
      sub_department: "Producer",
    },
    {
      id: "user-3",
      name: "Rahul Verma",
      first_name: "Rahul",
      last_name: "Verma",
      username: "rahul",
      user_type: "cast_crew",
      department: "Direction",
      sub_department: "Director",
    },
  ],
};

const broadcastConversation: ChatListItem = {
  ...groupConversation,
  id: 3,
  slug: "broadcast_schedule_updates",
  chat_type: "Broadcast",
  group_name: "Schedule Updates",
  participants: groupConversation.participants.slice(0, 2),
};

const mockInfoApis = () => {
  (apiClient as any).get = async () => ({
    data: {
      data: {
        contact_details: {
          user_id: "user-1",
          name: "Aarav Sharma",
          image: null,
          email: "aarav@example.com",
          phone: "+91 98765 43210",
          user_type: "Cast & Crew",
        },
        shared_media: {
          images: [
            {
              image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742",
              name: "location-reference.jpg",
            },
          ],
          files: [
            {
              file: "https://example.com/script.pdf",
              name: "Final Script.pdf",
            },
            {
              file: "https://example.com/schedule.xlsx",
              name: "Shoot Schedule.xlsx",
            },
          ],
        },
      },
    },
  });

  (messagesAPI as any).getRoomDetails = async (slug: string) => ({
    group: {
      id: slug,
      group_name:
        slug === "broadcast_schedule_updates"
          ? "Schedule Updates"
          : "Movie Production Team",
      group_image: null,
      created_at: "2026-06-20T10:00:00Z",
      is_admin: true,
      participants:
        slug === "broadcast_schedule_updates"
          ? broadcastConversation.participants
          : groupConversation.participants,
      past_participants: [
        {
          id: "old-user",
          name: "Old Member",
          first_name: "Old",
          last_name: "Member",
          username: "oldmember",
          removed_at: "2026-06-22T10:00:00Z",
        },
      ],
      shared_media: {
        images: [
          {
            image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742",
            name: "team-reference.jpg",
          },
        ],
        files: [
          {
            file: "https://example.com/call-sheet.pdf",
            name: "Call Sheet.pdf",
          },
        ],
      },
    },
  });

  (messagesAPI as any).updateRoom = async () => ({
    status: true,
    data: {},
  });
};

const Template = (args: any) => {
  useEffect(() => {
    mockInfoApis();
  }, []);

  return (
    <div className="h-screen bg-zinc-50 p-6">
      <div className="ml-auto h-full w-[390px] overflow-hidden rounded-xl border bg-white">
        <ConversationInfoPanel
          {...args}
          onClose={() => console.log("Close info panel")}
          onMenuAction={(action, conversation) =>
            console.log("Info action", action, conversation)
          }
          onRoomMemberAction={(params) =>
            console.log("Room member action", params)
          }
        />
      </div>
    </div>
  );
};

export const PersonalInfo: Story = {
  render: Template,
  args: {
    conversation: personalConversation,
  },
};

export const GroupInfo: Story = {
  render: Template,
  args: {
    conversation: groupConversation,
  },
};

export const BroadcastInfo: Story = {
  render: Template,
  args: {
    conversation: broadcastConversation,
  },
};