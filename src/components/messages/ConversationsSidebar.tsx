"use client";

import {
  Archive,
  ArrowLeft,
  LoaderCircle,
  Megaphone,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { useState } from "react";

import type {
  ChatListItem,
  CreateBroadcastSuccessResponse,
  CreateGroupResponse,
  MessageUser,
} from "@/lib/api/messages";
import { ConversationItem } from "./ConversationItem";
import { CreateChatModal, type CreateChatMode } from "./modals/CreateChatModal";
import type { ConversationFilter } from "./messages.types";
import type { ConversationMenuAction } from "./hooks/useMessagesController";
import { getInitials } from "./messages.mock";
import Image from "next/image";

type ConversationsSidebarProps = {
  conversations: ChatListItem[];
  archivedConversations: ChatListItem[];
  activeConversationId: null | number;
  unReadCount: number;
  profileData: {
    id: string;
    name: string;
    image: string;
    department: string;
    subdepartment: string;
    user_type: string;
  };
  activeFilters: ConversationFilter[];
  searchValue: string;
  isLoading?: boolean;
  selectedMovieId?: string | null;
  canCreateIndividual?: boolean;
  canCreateGroup?: boolean;
  canCreateBroadcast?: boolean;
  onSearchChange: (value: string) => void;
  handleConversationMenuAction: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
  onFilterChange: (filter: ConversationFilter) => void;
  onConversationSelect: (conversationId: number) => void;
  onConversationCreated?: (
    response: unknown,
    selectedUser: MessageUser,
  ) => void | Promise<void>;
  onGroupCreated?: (response: CreateGroupResponse) => void | Promise<void>;
  onBroadcastCreated?: (
    response: CreateBroadcastSuccessResponse,
  ) => void | Promise<void>;
};

const FILTERS: Array<{ value: ConversationFilter; label: string }> = [
  { value: "all", label: "All" },

  { value: "unread", label: "Unread" },
  { value: "groups", label: "Groups" },
  { value: "broadcasts", label: "Broadcasts" },
  { value: "starred", label: "Starred" },
];

function isConversationArchived(conversation: ChatListItem) {
  return Boolean(
    conversation.chat_state?.is_archived ??
    (conversation.chat_state as { is_achrived?: boolean } | undefined)
      ?.is_achrived,
  );
}

export function ConversationsSidebar({
  conversations,
  archivedConversations,
  activeConversationId,
  activeFilters,
  searchValue,
  unReadCount,
  profileData,
  isLoading = false,
  selectedMovieId = null,
  canCreateIndividual = false,
  canCreateGroup = false,
  canCreateBroadcast = false,
  onSearchChange,
  onFilterChange,
  onConversationSelect,
  onConversationCreated,
  onGroupCreated,
  onBroadcastCreated,
  handleConversationMenuAction,
}: ConversationsSidebarProps) {
  const [createMode, setCreateMode] = useState<CreateChatMode | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const displayedConversations = isArchiveOpen
    ? archivedConversations
    : conversations;

  return (
    <>
      <aside className="flex h-full w-full shrink-0 flex-col bg-white md:w-[360px] md:border-r md:border-[#E2E8F0]">
        <div className="border-b border-[#E4E4E7] px-3 pb-3 pt-3 md:px-4 md:pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#007FFF] text-[12px] font-bold text-white">
                {profileData?.image ? (
                  <Image
                    src={profileData.image}
                    alt={profileData?.name || "Profile"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  getInitials(profileData?.name || "Na")
                )}
              </div>

              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold leading-[16px] text-[#27272A]">
                  {profileData?.name || "User Name"}
                </p>
                <p className="truncate text-[11px] font-medium leading-[14px] text-[#52525C]">
                  {(profileData?.user_type ?? "")
                    .split("_")
                    .filter(Boolean)
                    .map(
                      (word) =>
                        word.charAt(0).toUpperCase() +
                        word.slice(1).toLowerCase(),
                    )
                    .join(" ")}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {canCreateBroadcast && (
                <button
                  type="button"
                  onClick={() => setCreateMode("broadcast")}
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] bg-[#FEF3C6] text-[#BB4D00] transition hover:bg-[#FFEBAA]"
                  aria-label="Create broadcast"
                >
                  <Megaphone size={16} />
                </button>
              )}

              {canCreateGroup && (
                <button
                  type="button"
                  onClick={() => setCreateMode("group")}
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] bg-[#EDE9FE] text-[#7008E7] transition hover:bg-[#E4DEFD]"
                  aria-label="Create group"
                >
                  <Users size={16} />
                </button>
              )}

              {canCreateIndividual && (
                <button
                  type="button"
                  onClick={() => setCreateMode("conversation")}
                  className="flex h-[32px] w-[32px] items-center justify-center rounded-[10px] bg-[#007FFF] text-white transition hover:bg-[#0074E8]"
                  aria-label="Start new conversation"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 pt-3">
            {isArchiveOpen && (
              <button
                type="button"
                onClick={() => setIsArchiveOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#52525C] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                aria-label="Back to messages"
              >
                <ArrowLeft size={17} />
              </button>
            )}
            <h1 className="text-[13px] font-semibold uppercase tracking-[0.01em] text-[#323842]">
              {isArchiveOpen ? "Archived" : "Messages"}
            </h1>
            <span className="flex h-[20px] min-w-[19px] items-center justify-center rounded-[16777200px] bg-[#007FFF] px-1.5 text-[10px] font-semibold text-white">
              {displayedConversations.length}
            </span>
          </div>

          <div className="relative mt-3">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#727985]"
            />
            <input
              type="text"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search conversations..."
              className="h-[32px] w-full rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-3 text-[12px] text-[#18181B80] outline-none transition placeholder:text-[#969BA3] focus:border-[#0F83FF]"
            />
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            {FILTERS.map((filter) => {
              const isActive = activeFilters.includes(filter.value);
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => onFilterChange(filter.value)}
                  className={`shrink-0 rounded-[8px] border px-2 py-1 text-[11px] transition ${
                    isActive
                      ? "border-[#007FFF4D] bg-[#007FFF14] text-[#007FFF] font-semibold"
                      : "border-[#D9DDE3] bg-white text-[#52525C] hover:bg-slate-50 font-medium"
                  }`}
                >
                  {filter.label === "Unread"
                    ? filter.label.concat(`(${unReadCount})`)
                    : filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <LoaderCircle size={22} className="animate-spin text-[#0F83FF]" />
            </div>
          ) : (
            <>
              {!isArchiveOpen && archivedConversations.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsArchiveOpen(true)}
                  className="flex w-full items-center gap-3 border-b border-[#F4F4F5] bg-white px-3 py-3 text-left transition hover:bg-[#F8FAFC] md:gap-4 md:px-4 md:py-4"
                >
                  <div className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[#52525C] md:h-[48px] md:w-[48px]">
                    <Archive size={21} strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold leading-[20px] text-[#18181B]">
                      Archived
                    </p>
                  </div>
                  <span className="flex h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-full  px-1.5 text-[14px] font-semibold leading-[15px] text-[#18181B">
                    {archivedConversations.length}
                  </span>
                </button>
              )}

              {displayedConversations.length > 0 ? (
                displayedConversations.map((conversation) => (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    isActive={conversation.id === activeConversationId}
                    onSelect={onConversationSelect}
                    onMenuAction={handleConversationMenuAction}
                  />
                ))
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center">
                  <p className="text-[13px] text-slate-500">
                    {isArchiveOpen
                      ? "No archived conversations found."
                      : "No conversations found."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </aside>

      {createMode && (
        <CreateChatModal
          isOpen
          mode={createMode}
          onClose={() => setCreateMode(null)}
          onConversationCreated={onConversationCreated}
          onGroupCreated={onGroupCreated}
          onBroadcastCreated={onBroadcastCreated}
          selectedMovieId={selectedMovieId}
        />
      )}
    </>
  );
}
