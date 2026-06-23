"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChatListData, messagesAPI } from "@/lib/api/messages";
import { producerPlansAPI } from "@/lib/api/produderPlan";

import type {
  ChatListItem,
  CreateBroadcastSuccessResponse,
  CreateGroupResponse,
  MessageUser,
  MediaMessageType,
} from "@/lib/api/messages";

import type { ChatMessage, ConversationFilter } from "../messages.types";

type CurrentUserProfile = {
  id: string;
  username: string;
  name: string | null;
  email: string | null;
  first_name: string;
  last_name: string;
};

export type ConversationMenuAction =
  | "archive"
  | "pin"
  | "star"
  | "mute"
  | "block"
  | "clear"
  | "delete";

type UnknownObject = Record<string, any>;

const FILTER_API_VALUES: Partial<Record<ConversationFilter, string>> = {
  unread: "unread",
  groups: "groups",
  broadcasts: "broadcasts",
  starred: "starred",
};

function normalizeCurrentUser(
  response: UnknownObject,
): CurrentUserProfile | null {
  const root = response?.data?.data ?? response?.data ?? response;
  const profile =
    root?.user ?? root?.profile ?? root?.account ?? root?.results?.[0] ?? root;
  const user = profile?.user ?? profile?.account ?? profile;
  const id = user?.id ?? user?.user_id ?? user?.uuid ?? user?.pk ?? "";
  const username =
    user?.username ?? user?.phone ?? user?.mobile_number ?? user?.mobile ?? "";

  if (!id) return null;

  return {
    id: String(id),
    username: String(username),
    name: user?.name ?? user?.full_name ?? null,
    email: user?.email ?? null,
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
  };
}

function formatCurrentTime() {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

function isConversationArchived(conversation: ChatListItem) {
  return Boolean(
    conversation.chat_state?.is_archived ??
    (conversation.chat_state as { is_achrived?: boolean } | undefined)
      ?.is_achrived,
  );
}

function sortConversations(list: ChatListItem[]) {
  return [...list].sort((a, b) => {
    if (a.chat_state.is_pinned !== b.chat_state.is_pinned)
      return a.chat_state.is_pinned ? -1 : 1;
    if (a.chat_state.is_starred !== b.chat_state.is_starred)
      return a.chat_state.is_starred ? -1 : 1;
    return 0;
  });
}

function getOtherParticipantId(
  conversation: ChatListItem,
  currentUserId?: string,
  currentUsername?: string,
) {
  const participants = Array.isArray(conversation.participants)
    ? conversation.participants
    : [];

  const otherParticipant = participants.find((participant: any) => {
    const id = String(participant?.id ?? "");
    const username = String(participant?.username ?? "");

    return id !== currentUserId && username !== currentUsername;
  });

  return otherParticipant?.id ? String(otherParticipant.id) : "";
}

export function useMessagesController() {
  const [chatHistory, setChatHistory] = useState<ChatListData>();
  const [conversations, setConversations] = useState<ChatListItem[]>([]);
  const [archivedConversations, setArchivedConversations] = useState<ChatListItem[]>([]);

  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [isChatListLoading, setIsChatListLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<CurrentUserProfile | null>(
    null,
  );
  const [isCurrentUserLoading, setIsCurrentUserLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState<ConversationFilter[]>([
    "all",
  ]);
  const [searchValue, setSearchValue] = useState("");

  const activeConversation =
    [...conversations, ...archivedConversations].find(
      (conversation) => conversation.id === activeConversationId,
    ) ?? null;

  // API is handling filters/search now. Keep this only as the rendered list.
  const filteredConversations = useMemo(
    () => conversations.filter((conversation) => !isConversationArchived(conversation)),
    [conversations],
  );

  const loadCurrentUser = useCallback(async () => {
    setIsCurrentUserLoading(true);

    try {
      const response = await producerPlansAPI.getUserProfile();
      setCurrentUser(normalizeCurrentUser(response as UnknownObject));
    } catch (error) {
      console.error("Unable to load current user:", error);
      setCurrentUser(null);
    } finally {
      setIsCurrentUserLoading(false);
    }
  }, []);

  const loadChatList = useCallback(
    async (
      preferredRoomSlug?: string,
      filters: ConversationFilter[] = activeFilters,
      search: string = searchValue,
    ) => {
      setIsChatListLoading(true);

      try {
        const apiFilterTypes = filters
          .filter((filter) => filter !== "all")
          .map((filter) => FILTER_API_VALUES[filter])
          .filter(Boolean) as string[];

        const data = await messagesAPI.getChatList({
          page: 1,
          filterTypes: apiFilterTypes,
          search,
        });

        const incomingConversations = Array.isArray(data.results)
          ? data.results
          : [];

        const visibleConversations = incomingConversations.filter(
          (conversation) => !isConversationArchived(conversation),
        );
        const incomingArchivedConversations = incomingConversations.filter(
          isConversationArchived,
        );

        setChatHistory(data);
        setConversations(sortConversations(visibleConversations));
        setArchivedConversations((current) => {
          const archivedById = new Map<number, ChatListItem>();

          current.forEach((conversation) => {
            archivedById.set(conversation.id, conversation);
          });

          incomingArchivedConversations.forEach((conversation) => {
            archivedById.set(conversation.id, {
              ...conversation,
              chat_state: {
                ...conversation.chat_state,
                is_archived: true,
                is_achrived: true,
              } as ChatListItem["chat_state"] & { is_achrived?: boolean },
            });
          });

          visibleConversations.forEach((conversation) => {
            archivedById.delete(conversation.id);
          });

          return sortConversations(Array.from(archivedById.values()));
        });

        const preferred = preferredRoomSlug
          ? visibleConversations.find(
              (conversation) => conversation.slug === preferredRoomSlug,
            )
          : null;

        setActiveConversationId((currentActiveId) => {
          if (preferred?.id) return preferred.id;

          const stillExists = visibleConversations.some(
            (conversation) => conversation.id === currentActiveId,
          );
          return stillExists ? currentActiveId : null;
        });
      } catch (error) {
        console.error("Unable to load conversations:", error);
        setConversations([]);
        setActiveConversationId(null);
      } finally {
        setIsChatListLoading(false);
      }
    },
    [activeFilters, currentUser?.username, searchValue],
  );

  const loadArchivedChatList = useCallback(
    async (search: string = searchValue) => {
      try {
        const data = await messagesAPI.getChatList({
          page: 1,
          filterTypes: ["archived"],
          search,
        });

        const archivedResults = Array.isArray(data.results)
          ? data.results.map((conversation) => ({
              ...conversation,
              chat_state: {
                ...conversation.chat_state,
                is_archived: true,
                is_achrived: true,
              } as ChatListItem["chat_state"] & { is_achrived?: boolean },
            }))
          : [];

        if (archivedResults.length === 0) return;

        setArchivedConversations((current) => {
          const archivedById = new Map<number, ChatListItem>();

          current.forEach((conversation) => {
            archivedById.set(conversation.id, conversation);
          });

          archivedResults.forEach((conversation) => {
            archivedById.set(conversation.id, conversation);
          });

          return sortConversations(Array.from(archivedById.values()));
        });
      } catch (error) {
        console.error("Unable to load archived conversations:", error);
      }
    },
    [searchValue],
  );

  const handleFilterChange = (filter: ConversationFilter) => {
    const isAlreadySelected = activeFilters.includes(filter);

    const nextFilters: ConversationFilter[] = isAlreadySelected ? [] : [filter];

    setActiveFilters(nextFilters);
    setActiveConversationId(null);
    void loadChatList(undefined, nextFilters, searchValue);
  };

  const clearFilters = () => {
    setActiveFilters(["all"]);
    setActiveConversationId(null);
    void loadChatList(undefined, ["all"], searchValue);
  };

  useEffect(() => {
    void loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    if (isCurrentUserLoading) return;
    void loadChatList();
    void loadArchivedChatList(searchValue);
  }, [isCurrentUserLoading, loadChatList, loadArchivedChatList, searchValue]);

  useEffect(() => {
    if (isCurrentUserLoading) return;

    const timeoutId = window.setTimeout(() => {
      void loadChatList(undefined, activeFilters, searchValue);
      void loadArchivedChatList(searchValue);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [activeFilters, isCurrentUserLoading, loadArchivedChatList, loadChatList, searchValue]);

  const selectConversation = (conversationId: number) => {
    setActiveConversationId(conversationId);

    const markRead = (conversation: ChatListItem) =>
      conversation.id === conversationId
        ? { ...conversation, unread_count: 0 }
        : conversation;

    setConversations((current) => current.map(markRead));
    setArchivedConversations((current) => current.map(markRead));
  };

  const sendMessage = async (content: string): Promise<ChatMessage | null> => {
    if (!activeConversation?.slug) return null;

    try {
      await messagesAPI.sendMessage(activeConversation.slug, content);

      const message: ChatMessage = {
        id: `temporary-${Date.now()}`,
        sender: "me",
        type: "text",
        content,
        createdAt: formatCurrentTime(),
        status: "sent",
      };

      setConversations((current) =>
        sortConversations(
          current.map((conversation) =>
            conversation.id === activeConversation.id
              ? {
                  ...conversation,
                  lastMessage: content,
                  lastMessageAt: message.createdAt,
                  messages: [...[], message],
                }
              : conversation,
          ),
        ),
      );

      return message;
    } catch (error) {
      console.error("Unable to send message:", error);
      return null;
    }
  };

  const sendMediaMessage = async (
    file: File,
    messageType: MediaMessageType,
  ): Promise<ChatMessage | null> => {
    if (!activeConversation?.slug) return null;

    try {
      const uploadResponse = await messagesAPI.uploadMedia({
        roomSlug: activeConversation.slug,
        messageType,
        file,
      });

      const fileUrl = uploadResponse?.data?.file;

      if (!fileUrl) {
        throw new Error("Media upload response does not contain file URL.");
      }

      await messagesAPI.sendMediaMessage({
        roomSlug: activeConversation.slug,
        fileUrl,
        messageType,
      });

      const message: ChatMessage = {
        id: `temporary-media-${Date.now()}`,
        sender: "me",
        type: messageType,
        content: fileUrl,
        createdAt: formatCurrentTime(),
        status: "sent",
      };

      setConversations((current) =>
        sortConversations(
          current.map((conversation) =>
            conversation.id === activeConversation.id
              ? {
                  ...conversation,
                  last: {
                    ...(conversation.last ?? {}),
                    content: file.name,
                    file: messageType === "file" ? fileUrl : null,
                    image: messageType === "image" ? fileUrl : null,
                    audio: messageType === "audio" ? fileUrl : null,
                    message_type: messageType,
                    created_at: new Date().toISOString(),
                  } as any,
                }
              : conversation,
          ),
        ),
      );

      return message;
    } catch (error) {
      console.error("Unable to send media message:", error);
      return null;
    }
  };

  const handleConversationMenuAction = async (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ): Promise<void> => {
    if (!conversation.slug) return;

    const conversationId = conversation.id;
    const previousConversations = conversations;
    const previousArchivedConversations = archivedConversations;
    const wasActiveConversation = activeConversationId === conversationId;

    if (action === "delete") {
      setConversations((current) =>
        current.filter((item) => item.id !== conversationId),
      );
      setArchivedConversations((current) =>
        current.filter((item) => item.id !== conversationId),
      );

      if (wasActiveConversation) {
        setActiveConversationId(null);
      }

      try {
        await messagesAPI.deleteChat(conversation.slug);
      } catch (error) {
        console.error("Unable to delete chat:", error);
        setConversations(previousConversations);
        setArchivedConversations(previousArchivedConversations);

        if (wasActiveConversation) {
          setActiveConversationId(conversationId);
        }
      }

      return;
    }

    if (action === "block") {
      const targetUserId = getOtherParticipantId(
        conversation,
        currentUser?.id,
        currentUser?.username,
      );

      if (!targetUserId) {
        console.error("Unable to block chat: target user id not found.");
        return;
      }

      try {
        await messagesAPI.runChatAction({
          action: "block",
          payload: {
            target_user_id: targetUserId,
          },
        });

        await loadChatList(undefined, activeFilters, searchValue);
      await loadArchivedChatList(searchValue);
      } catch (error) {
        console.error("Unable to block chat:", error);
      }

      return;
    }

    const apiAction =
      action === "pin"
        ? conversation.chat_state.is_pinned
          ? "pinned"
          : "pinned"
        : action === "star"
          ? conversation.chat_state.is_starred
            ? "star"
            : "star"
          : action === "mute"
            ? conversation.chat_state.is_muted
              ? "unmute"
              : "mute"
            : action === "archive"
              ? isConversationArchived(conversation)
                ? "unarchive"
                : "archive"
              : action;

    if (action === "pin") {
      setConversations((current) =>
        sortConversations(
          current.map((item) =>
            item.id === conversationId
              ? { ...item, isPinned: !item.chat_state.is_pinned }
              : item,
          ),
        ),
      );
    }

    if (action === "star") {
      setConversations((current) =>
        sortConversations(
          current.map((item) =>
            item.id === conversationId
              ? { ...item, isStarred: !item.chat_state.is_starred }
              : item,
          ),
        ),
      );
    }

    if (action === "archive") {
      const nextIsArchived = !isConversationArchived(conversation);
      const updatedConversation = {
        ...conversation,
        chat_state: {
          ...conversation.chat_state,
          is_archived: nextIsArchived,
          is_achrived: nextIsArchived,
        } as ChatListItem["chat_state"] & { is_achrived?: boolean },
      };

      if (nextIsArchived) {
        setConversations((current) =>
          current.filter((item) => item.id !== conversationId),
        );
        setArchivedConversations((current) => {
          const withoutCurrent = current.filter(
            (item) => item.id !== conversationId,
          );
          return sortConversations([updatedConversation, ...withoutCurrent]);
        });

        if (wasActiveConversation) {
          setActiveConversationId(null);
        }
      } else {
        setArchivedConversations((current) =>
          current.filter((item) => item.id !== conversationId),
        );
        setConversations((current) =>
          sortConversations([
            updatedConversation,
            ...current.filter((item) => item.id !== conversationId),
          ]),
        );
      }
    }

    if (action === "clear") {
      setConversations((current) =>
        current.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                lastMessage: "No messages yet",
                messages: [],
              }
            : item,
        ),
      );
    }

    try {
      await messagesAPI.runChatAction({
        action: apiAction,
        room: conversation.slug,
      });

      await loadChatList(undefined, activeFilters, searchValue);
      await loadArchivedChatList(searchValue);
    } catch (error) {
      console.error(`Unable to run ${action} action:`, error);
      setConversations(previousConversations);
      setArchivedConversations(previousArchivedConversations);

      if (wasActiveConversation) {
        setActiveConversationId(conversationId);
      }
    }
  };

  const handleConversationCreated = async (
    response: unknown,
    _selectedUser: MessageUser,
  ) => {
    const result = response as {
      name?: string;
      slug?: string;
      data?: {
        name?: string;
        slug?: string;
        room?: { name?: string; slug?: string };
      };
    };

    const room =
      result.name ??
      result.data?.name ??
      result.data?.room?.name ??
      result.slug ??
      result.data?.slug ??
      result.data?.room?.slug ??
      "";

    await loadChatList(room);
  };

  const handleGroupCreated = async (response: CreateGroupResponse) => {
    await loadChatList(response.group.slug);
  };

  const handleBroadcastCreated = async (
    response: CreateBroadcastSuccessResponse,
  ) => {
    await loadChatList(response.slug);
  };

  return {
    conversations: filteredConversations,
    archivedConversations,
    chatHistory,
    activeConversation,
    activeConversationId,
    activeFilters,
    searchValue,
    currentUser,
    isLoading: isChatListLoading || isCurrentUserLoading,
    setSearchValue,
    handleFilterChange,
    clearFilters,
    selectConversation,

    sendMessage,
    sendMediaMessage,
    handleConversationMenuAction,
    handleConversationCreated,
    handleGroupCreated,
    handleBroadcastCreated,
  };
}
