"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { messagesAPI } from "@/lib/api/messages";
import { producerPlansAPI } from "@/lib/api/produderPlan";

import type {
  ChatListData,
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
  | "info"
  | "add-member"
  | "search"
  | "close"
  | "star"
  | "pin"
  | "mute"
  | "block"
  | "unblock"
  | "clear"
  | "exit"
  | "archive"
  | "delete";

export type RoomMemberMenuAction = "remove" | "make_admin" | "remove_admin";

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
    conversation.chat_state?.is_achrived,
  );
}

function sortConversations(list: ChatListItem[]) {
  return [...list].sort((a, b) => {
    if (a.chat_state.is_pinned !== b.chat_state.is_pinned) {
      return a.chat_state.is_pinned ? -1 : 1;
    }

    if (a.chat_state.is_starred !== b.chat_state.is_starred) {
      return a.chat_state.is_starred ? -1 : 1;
    }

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

function updateConversationById(
  list: ChatListItem[],
  conversationId: number,
  updater: (conversation: ChatListItem) => ChatListItem,
) {
  return list.map((conversation) =>
    conversation.id === conversationId ? updater(conversation) : conversation,
  );
}

type UseMessagesControllerOptions = {
  movie?: string | null;
};

export function useMessagesController({
  movie,
}: UseMessagesControllerOptions = {}) {
  const [chatHistory, setChatHistory] = useState<ChatListData>();
  const [conversations, setConversations] = useState<ChatListItem[]>([]);
  const [archivedConversations, setArchivedConversations] = useState<
    ChatListItem[]
  >([]);
  const [activeConversationId, setActiveConversationId] = useState<
    number | null
  >(null);
  const [addMemberConversation, setAddMemberConversation] =
    useState<ChatListItem | null>(null);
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

  const filteredConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) => !isConversationArchived(conversation),
      ),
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
          filterTypes: apiFilterTypes,
          search,
          movie,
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
              },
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
    [activeFilters, searchValue, movie],
  );

  const loadArchivedChatList = useCallback(
    async (search: string = searchValue) => {
      try {
        const data = await messagesAPI.getChatList({
          filterTypes: ["archived"],
          search,
          movie,
        });

        const archivedResults = Array.isArray(data.results)
          ? data.results.map((conversation) => ({
              ...conversation,
              chat_state: {
                ...conversation.chat_state,
                is_archived: true,
                is_achrived: true,
              },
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
    [searchValue, movie],
  );

  const refreshLists = async (preferredRoomSlug?: string) => {
    await loadChatList(preferredRoomSlug, activeFilters, searchValue);
    await loadArchivedChatList(searchValue);
  };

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

  // useEffect(() => {
  //   if (isCurrentUserLoading) return;

  //   void loadChatList();
  //   void loadArchivedChatList(searchValue);
  // }, [isCurrentUserLoading, loadChatList, loadArchivedChatList, searchValue]);

  useEffect(() => {
    if (isCurrentUserLoading) return;

    const timeoutId = window.setTimeout(() => {
      void loadChatList(undefined, activeFilters, searchValue);
      void loadArchivedChatList(searchValue);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [
    activeFilters,
    isCurrentUserLoading,
    loadArchivedChatList,
    loadChatList,
    searchValue,
  ]);

  useEffect(() => {
    setActiveConversationId(null);
  }, [movie]);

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
    if (!activeConversation?.slug || activeConversation.is_blocked) return null;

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
                  last: {
                    ...(conversation.last ?? {}),
                    content,
                    message_type: "text",
                    created_at: new Date().toISOString(),
                  } as ChatListItem["last"],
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
    if (!activeConversation?.slug || activeConversation.is_blocked) return null;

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
                  } as ChatListItem["last"],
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
    const conversationId = conversation.id;

    if (action === "close") {
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
      }

      return;
    }

    if (action === "add-member") {
      if (
        conversation.chat_type === "Group" ||
        conversation.chat_type === "Broadcast"
      ) {
        setAddMemberConversation(conversation);
      }

      return;
    }

    if (action === "info" || action === "search") {
      return;
    }

    if (!conversation.slug) return;

    const previousConversations = conversations;
    const previousArchivedConversations = archivedConversations;
    const wasActiveConversation = activeConversationId === conversationId;

    if (action === "exit") {
      const shouldExit = window.confirm(
        `Are you sure you want to exit this ${conversation.chat_type.toLowerCase()}?`,
      );

      if (!shouldExit) return;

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
        await messagesAPI.leaveRoom(conversation.slug);
        await refreshLists();
      } catch (error) {
        console.error("Unable to exit chat:", error);
        setConversations(previousConversations);
        setArchivedConversations(previousArchivedConversations);

        if (wasActiveConversation) {
          setActiveConversationId(conversationId);
        }
      }

      return;
    }

    if (action === "delete") {
      const shouldDelete = window.confirm(
        "Are you sure you want to delete this chat?",
      );

      if (!shouldDelete) return;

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
        await refreshLists();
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

    if (action === "block" || action === "unblock") {
      const targetUserId = getOtherParticipantId(
        conversation,
        currentUser?.id,
        currentUser?.username,
      );

      if (!targetUserId) {
        console.error(`Unable to ${action} chat: target user id not found.`);
        return;
      }

      const nextIsBlocked = action === "block";

      setConversations((current) =>
        sortConversations(
          updateConversationById(current, conversationId, (item) => ({
            ...item,
            is_blocked: nextIsBlocked,
          })),
        ),
      );
      setArchivedConversations((current) =>
        sortConversations(
          updateConversationById(current, conversationId, (item) => ({
            ...item,
            is_blocked: nextIsBlocked,
          })),
        ),
      );

      try {
        await messagesAPI.runChatAction({
          action,
          payload: {
            target_user_id: targetUserId,
          },
        });

        await refreshLists(conversation.slug);
      } catch (error) {
        console.error(`Unable to ${action} chat:`, error);
        setConversations(previousConversations);
        setArchivedConversations(previousArchivedConversations);
      }

      return;
    }

    const apiAction =
      action === "pin"
        ? "pinned"
        : action === "star"
          ? "star"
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
              ? {
                  ...item,
                  chat_state: {
                    ...item.chat_state,
                    is_pinned: !item.chat_state.is_pinned,
                  },
                }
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
              ? {
                  ...item,
                  chat_state: {
                    ...item.chat_state,
                    is_starred: !item.chat_state.is_starred,
                  },
                }
              : item,
          ),
        ),
      );
    }

    if (action === "mute") {
      setConversations((current) =>
        current.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                chat_state: {
                  ...item.chat_state,
                  is_muted: !item.chat_state.is_muted,
                },
              }
            : item,
        ),
      );
    }

    if (action === "archive") {
      const nextIsArchived = !isConversationArchived(conversation);

      const updatedConversation: ChatListItem = {
        ...conversation,
        chat_state: {
          ...conversation.chat_state,
          is_archived: nextIsArchived,
          is_achrived: nextIsArchived,
        },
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
                last: null,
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

      await refreshLists(conversation.slug);
    } catch (error) {
      console.error(`Unable to run ${action} action:`, error);
      setConversations(previousConversations);
      setArchivedConversations(previousArchivedConversations);

      if (wasActiveConversation) {
        setActiveConversationId(conversationId);
      }
    }
  };

  const handleRoomMemberAction = async ({
    conversation,
    userId,
    action,
  }: {
    conversation: ChatListItem;
    userId: string;
    action: RoomMemberMenuAction;
  }) => {
    if (!conversation.slug || !userId) return;

    try {
      if (action === "remove") {
        await messagesAPI.removeRoomMember(conversation.slug, userId);
      }

      if (action === "make_admin") {
        await messagesAPI.makeRoomAdmin(conversation.slug, userId);
      }

      if (action === "remove_admin") {
        await messagesAPI.removeRoomAdmin(conversation.slug, userId);
      }

      await refreshLists(conversation.slug);
    } catch (error) {
      console.error("Unable to update room member:", error);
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

  const closeAddMemberModal = () => {
    setAddMemberConversation(null);
  };

  const handleMemberAdded = async (
    _user: MessageUser,
    conversation: ChatListItem,
  ) => {
    setAddMemberConversation(null);
    await refreshLists(conversation.slug);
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
    handleRoomMemberAction,
    handleConversationCreated,
    handleGroupCreated,
    handleBroadcastCreated,
    addMemberConversation,
    closeAddMemberModal,
    handleMemberAdded,
  };
}
