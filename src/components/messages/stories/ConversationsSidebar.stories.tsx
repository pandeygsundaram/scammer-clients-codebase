import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { ConversationsSidebar } from "../ConversationsSidebar";
import type { ChatListItem } from "../../../lib/api/messages";
import type { ConversationFilter } from "../messages.types";

const meta: Meta<typeof ConversationsSidebar> = {
  title: "Messages/Major/ConversationsSidebar",
  component: ConversationsSidebar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof ConversationsSidebar>;

const baseChatState = {
  is_starred: false,
  is_pinned: false,
  is_muted: false,
  is_archived: false,
  muted_until: null,
};

const mockConversations: ChatListItem[] = [
  {
    id: 1,
    slug: "private_user_1_user_2",
    chat_type: "Personal",
    group_name: null,
    display_name: "Aarav Sharma",
    image: null,
    unread_count: 4,
    is_admin: false,
    is_live: true,
    is_blocked: false,
    chat_state: {
      ...baseChatState,
      is_pinned: true,
    },
    participants: [
      {
        id: "user-1",
        name: "Aarav Sharma",
        first_name: "Aarav",
        last_name: "Sharma",
        username: "aarav",
      },
    ],
    last: {
      id: 11,
      content: "Please share the final quotation.",
      file: null,
      image: null,
      audio: null,
      offer: null,
      counter_offer: null,
      message_type: "text",
      created_at: new Date().toISOString(),
      sender: {
        id: "user-1",
        name: "Aarav Sharma",
        first_name: "Aarav",
        last_name: "Sharma",
        username: "aarav",
      },
    },
  },
  {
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
      is_muted: true,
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
      {
        id: "user-3",
        name: "Rahul Verma",
        first_name: "Rahul",
        last_name: "Verma",
        username: "rahul",
      },
    ],
    last: {
      id: 12,
      content: "Call time updated for tomorrow.",
      file: null,
      image: null,
      audio: null,
      offer: null,
      counter_offer: null,
      message_type: "text",
      created_at: new Date().toISOString(),
      sender: {
        id: "user-2",
        name: "Priya Mehta",
        first_name: "Priya",
        last_name: "Mehta",
        username: "priya",
      },
    },
  },
  {
    id: 3,
    slug: "broadcast_schedule_updates",
    chat_type: "Broadcast",
    group_name: "Schedule Updates",
    display_name: null,
    image: null,
    unread_count: 2,
    is_admin: true,
    is_live: true,
    is_blocked: false,
    chat_state: baseChatState,
    participants: [
      {
        id: "user-4",
        name: "Marketing Vendor",
        first_name: "Marketing",
        last_name: "Vendor",
        username: "marketing",
      },
      {
        id: "user-5",
        name: "Rental Vendor",
        first_name: "Rental",
        last_name: "Vendor",
        username: "rental",
      },
    ],
    last: {
      id: 13,
      content: "New schedule announcement sent.",
      file: null,
      image: null,
      audio: null,
      offer: null,
      counter_offer: null,
      message_type: "text",
      created_at: new Date().toISOString(),
      sender: {
        id: "producer-1",
        name: "Producer",
        first_name: "Producer",
        last_name: "",
        username: "producer",
      },
    },
  },
];

const archivedConversations: ChatListItem[] = [
  {
    ...mockConversations[0],
    id: 4,
    display_name: "Archived Contact",
    slug: "private_archived",
    chat_state: {
      ...baseChatState,
      is_archived: true,
    },
  },
];

const Template = (args: any) => {
  const [activeFilters, setActiveFilters] = useState<ConversationFilter[]>(
    args.activeFilters ?? ["all"],
  );

  const [searchValue, setSearchValue] = useState(args.searchValue ?? "");
  const [activeConversationId, setActiveConversationId] = useState<number | null>(
    args.activeConversationId,
  );

  const handleFilterChange = (filter: ConversationFilter) => {
    setActiveFilters((current) => {
      if (filter === "all") return ["all"];

      const withoutAll = current.filter((item) => item !== "all");

      if (withoutAll.includes(filter)) {
        const next = withoutAll.filter((item) => item !== filter);
        return next.length ? next : ["all"];
      }

      return [...withoutAll, filter];
    });
  };

  return (
    <div className="h-screen bg-zinc-50">
      <ConversationsSidebar
        {...args}
        activeConversationId={activeConversationId}
        activeFilters={activeFilters}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onFilterChange={handleFilterChange}
        onConversationSelect={setActiveConversationId}
        handleConversationMenuAction={(action, conversation) =>
          console.log("Conversation menu", action, conversation)
        }
      />
    </div>
  );
};

export const ProducerSidebar: Story = {
  render: Template,
  args: {
    conversations: mockConversations,
    archivedConversations,
    activeConversationId: 1,
    activeFilters: ["all"],
    searchValue: "",
    unReadCount: 6,
    isLoading: false,
    profileData: {
      id: "producer-1",
      name: "Producer Admin",
      image: "",
      department: "Production",
      subdepartment: "Film",
      user_type: "producer",
    },
    selectedMovieId: "movie-1",
    canCreateIndividual: true,
    canCreateGroup: true,
    canCreateBroadcast: true,
    onConversationCreated: (response, user) =>
      console.log("Conversation created", response, user),
    onGroupCreated: (response) => console.log("Group created", response),
    onBroadcastCreated: (response) => console.log("Broadcast created", response),
  },
};

export const VendorSidebar: Story = {
  render: Template,
  args: {
    conversations: mockConversations.filter(
      (item) => item.chat_type !== "Broadcast",
    ),
    archivedConversations,
    activeConversationId: 2,
    activeFilters: ["groups"],
    searchValue: "",
    unReadCount: 1,
    isLoading: false,
    profileData: {
      id: "vendor-1",
      name: "Rental Vendor",
      image: "",
      department: "Rental",
      subdepartment: "Camera",
      user_type: "rental",
    },
    selectedMovieId: null,
    canCreateIndividual: true,
    canCreateGroup: false,
    canCreateBroadcast: false,
  },
};