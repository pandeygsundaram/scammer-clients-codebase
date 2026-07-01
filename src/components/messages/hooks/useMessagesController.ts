"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { messagesAPI } from "@/lib/api/messages";

import type {
  ChatListData,
  ChatListItem,
  CreateBroadcastSuccessResponse,
  CreateGroupResponse,
  MessageUser,
  MediaMessageType,
} from "@/lib/api/messages";

import type {
  ChatMessage,
  ConversationFilter,
  MessageMenuAction,
} from "../messages.types";
import { getAuthToken } from "@/lib/api/auth-utils";
import { getUserAccount } from "@/lib/api/services/accountService";
import type { UserAccountData } from "@/types/userAccount";

type CurrentUserProfile = {
  id: string;
  registeredName: string;
  displayName: string | null;
  email: string | null;
  mobile: string | null;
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

export type ChatWebSocketStatus =
  | "idle"
  | "missing-token"
  | "connecting"
  | "open"
  | "closed"
  | "error";

export type SendMessageOptions = {
  replyToMessageId?: string;
};

type UnknownObject = Record<string, any>;

const FILTER_API_VALUES: Partial<Record<ConversationFilter, string>> = {
  unread: "unread",
  groups: "groups",
  broadcasts: "broadcasts",
  starred: "starred",
};

const MAX_CHAT_RECONNECT_ATTEMPTS = 5;
const EDIT_ACK_TIMEOUT_MS = 8000;

function getChatWebSocketBaseUrl() {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_CHAT_WS_BASE_URL?.trim()
  || "wss://django-backend-to6oqnny4a-el.a.run.app/ws/chat"

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/$/, "");
  }

  if (typeof window === "undefined") {
    throw new Error(
      "NEXT_PUBLIC_CHAT_WS_BASE_URL is required when WebSocket base URL cannot be derived from window.location.",
    );
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";

  return `${protocol}//${window.location.host}/ws/chat`;
}

async function buildChatWebSocketUrl(roomSlug: string) {
  const baseUrl = getChatWebSocketBaseUrl();
  const token = await getAuthToken();

  const url = new URL(`${baseUrl}/${encodeURIComponent(roomSlug)}/`);

  if (token) {
    url.searchParams.set("token", token);
  }

  return {
    url: url.toString(),
    hasToken: Boolean(token),
  };
}

function maskTokenFromUrl(url: string) {
  return url.replace(/token=[^&]+/g, "token=***");
}

function normalizeCurrentUser(
  response: UserAccountData | UnknownObject,
): CurrentUserProfile | null {
  const root =
    (response as UnknownObject)?.data?.data ??
    (response as UnknownObject)?.data ??
    response;

  const account = root as UserAccountData;
  const user = account.user as
    | (NonNullable<UserAccountData["user"]> & { id?: string })
    | null
    | undefined;

  const id = user?.id ?? "";

  if (!id) return null;

  const registeredName = String(account.registered_name || "").trim();
  const displayName =
    registeredName ||
    account.brand_name ||
    account.screen_name ||
    user?.full_name ||
    null;

  return {
    id: String(id),
    registeredName,
    displayName: displayName ? String(displayName) : null,
    email: user?.email ?? account.contact_person_email ?? null,
    mobile: user?.mobile ?? account.contact_person_phone ?? null,
  };
}

function formatCurrentTime() {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

function formatMessageDateTime(value?: string | null) {
  if (!value) return formatCurrentTime();

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return formatCurrentTime();
  }

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function isEmptySenderValue(value: unknown) {
  const sender = String(value ?? "")
    .trim()
    .toLowerCase();

  return (
    !sender || sender === "none" || sender === "null" || sender === "undefined"
  );
}

function getCurrentUserPossibleNames(currentUser?: CurrentUserProfile | null) {
  return [
    currentUser?.id,
    currentUser?.registeredName,
    currentUser?.displayName,
    currentUser?.email,
    currentUser?.mobile,
  ]
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());
}

function isSameAsCurrentUserSender(
  senderValue: unknown,
  currentUser?: CurrentUserProfile | null,
) {
  const sender = String(senderValue ?? "")
    .trim()
    .toLowerCase();

  if (isEmptySenderValue(sender)) return false;

  return getCurrentUserPossibleNames(currentUser).includes(sender);
}
function normalizeUploadedMediaMessageType(
  value: unknown,
  fallback: MediaMessageType,
): MediaMessageType {
  const messageType = String(value || fallback).toLowerCase();

  if (messageType === "image" || messageType === "audio") {
    return messageType;
  }

  return "file";
}

function normalizeReplyPreview(replyTo: any): ChatMessage["replyTo"] {
  if (!replyTo) return undefined;

  if (typeof replyTo === "string" || typeof replyTo === "number") {
    return {
      id: String(replyTo),
      content: "Replied message",
    };
  }

  const replyId = replyTo?.id ?? replyTo?.message_id;

  if (!replyId) return undefined;

  const replyContent =
    replyTo?.content ||
    replyTo?.message ||
    replyTo?.text ||
    replyTo?.file_name ||
    replyTo?.filename ||
    "Message";

  const replySender =
    typeof replyTo?.sender === "string"
      ? replyTo.sender
      : replyTo?.sender?.registered_name ||
        replyTo?.sender?.name ||
        replyTo?.sender?.full_name ||
        replyTo?.sender?.username ||
        replyTo?.senderName ||
        undefined;

  return {
    id: String(replyId),
    content: String(replyContent),
    senderName: replySender ? String(replySender) : undefined,
  };
}

function getMessageCopyText(message: ChatMessage) {
  return message.content || message.fileUrl || "";
}
function normalizeSocketMessage(
  message: any,
  currentUser?: CurrentUserProfile | null,
): ChatMessage {
  const messageType = String(message?.message_type || "text").toLowerCase();

  const type =
    messageType === "image"
      ? "image"
      : messageType === "audio"
        ? "audio"
        : messageType === "file" || messageType === "document"
          ? "file"
          : "text";

  const rawContent = message?.content || message?.message || message?.text || "";

  const fileUrl =
    message?.file_url ||
    message?.file ||
    message?.image ||
    message?.audio ||
    (type !== "text" ? rawContent : "");

  const content = type === "text" ? rawContent : message?.caption || "";

  const senderId =
    message?.sender?.id ??
    message?.sender_id ??
    message?.user?.id ??
    message?.user_id ??
    "";

  const senderDisplayName =
    typeof message?.sender === "string"
      ? message.sender
      : (message?.sender?.registered_name ??
        message?.sender?.name ??
        message?.sender?.full_name ??
        message?.sender?.username ??
        message?.user?.registered_name ??
        message?.user?.name ??
        message?.user?.username ??
        "");

  const isSystemMessage =
    messageType === "system" ||
    String(senderDisplayName).trim().toLowerCase() === "system" ||
    String(senderId).trim().toLowerCase() === "system";

  const currentRegisteredName = String(currentUser?.registeredName || "")
    .trim()
    .toLowerCase();

  const incomingSenderName = String(senderDisplayName || "")
    .trim()
    .toLowerCase();

  const isMine =
    !isSystemMessage &&
    Boolean(currentUser) &&
    (String(senderId || "") === currentUser?.id ||
      (Boolean(currentRegisteredName) &&
        incomingSenderName === currentRegisteredName) ||
      isSameAsCurrentUserSender(senderDisplayName, currentUser));

  const rawCreatedAt =
    message?.created_at || message?.createdAt || message?.timestamp || null;

  return {
    id: String(
      message?.id ||
        message?.message_id ||
        `${isSystemMessage ? "system" : "socket"}-${Date.now()}-${Math.random()}`,
    ),
    sender: isSystemMessage ? "system" : isMine ? "me" : "other",
    type,
    content: String(content || ""),
    createdAt: rawCreatedAt
      ? formatMessageDateTime(rawCreatedAt)
      : formatCurrentTime(),
    rawCreatedAt: rawCreatedAt ? String(rawCreatedAt) : undefined,
    senderName:
      isMine || isSystemMessage || isEmptySenderValue(senderDisplayName)
        ? undefined
        : String(senderDisplayName),
    fileName: message?.file_name || message?.filename || "Attachment",
    fileUrl: fileUrl ? String(fileUrl) : undefined,
    status: isMine ? "delivered" : undefined,
    isPinned: Boolean(
      message?.is_pinned ?? message?.pinned ?? message?.pin ?? false,
    ),
    isStarred: Boolean(
      message?.is_starred ?? message?.starred ?? message?.star ?? false,
    ),
    edited: Boolean(message?.edited ?? message?.is_edited ?? false),
    forwarded: Boolean(message?.forwarded ?? message?.is_forwarded ?? false),
    replyTo: normalizeReplyPreview(message?.reply_to ?? message?.replyTo),
  };
}

function normalizeHistoryMessages(
  payload: any,
  currentUser?: CurrentUserProfile | null,
): ChatMessage[] {
  if (payload?.type !== "history" || !Array.isArray(payload.messages)) {
    return [];
  }

  return [...payload.messages]
    .sort((a: any, b: any) => {
      const aTime = new Date(a?.created_at || 0).getTime();
      const bTime = new Date(b?.created_at || 0).getTime();

      return aTime - bTime;
    })
    .map((message: any) => normalizeSocketMessage(message, currentUser));
}

function reconcileIncomingMessage(
  currentMessages: ChatMessage[],
  incomingMessage: ChatMessage,
) {
  const existingMessageIndex = currentMessages.findIndex(
    (message) => message.id === incomingMessage.id,
  );

  if (existingMessageIndex !== -1) {
    return currentMessages.map((message, index) =>
      index === existingMessageIndex ? incomingMessage : message,
    );
  }

  return [...currentMessages, incomingMessage];
}

function updateMessageById(
  messages: ChatMessage[],
  messageId: string,
  updater: (message: ChatMessage) => ChatMessage,
) {
  return messages.map((message) =>
    message.id === messageId ? updater(message) : message,
  );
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
) {
  const participants = Array.isArray(conversation.participants)
    ? conversation.participants
    : [];

  const otherParticipant = participants.find((participant: any) => {
    const id = String(participant?.id ?? "");

    return id && id !== currentUserId;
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

  const [chatWebSocketStatus, setChatWebSocketStatus] =
    useState<ChatWebSocketStatus>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const chatSocketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef(0);
  const editRollbackTimersRef = useRef<
    Map<string, ReturnType<typeof setTimeout>>
  >(new Map());
  const isManualSocketCloseRef = useRef(false);
  const connectingSocketPromiseRef = useRef<Promise<WebSocket | null> | null>(
    null,
  );
  const activeRoomSlugRef = useRef<string | null>(null);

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
      const response = await getUserAccount();
      setCurrentUser(normalizeCurrentUser(response as UserAccountData));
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
    setMessages([]);
    setChatWebSocketStatus("idle");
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

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const clearEditRollbackTimers = useCallback(() => {
    editRollbackTimersRef.current.forEach((timer) => clearTimeout(timer));
    editRollbackTimersRef.current.clear();
  }, []);

  const clearEditRollbackTimer = useCallback((messageId: string) => {
    const timer = editRollbackTimersRef.current.get(messageId);

    if (!timer) return;

    clearTimeout(timer);
    editRollbackTimersRef.current.delete(messageId);
  }, []);

  const closeCurrentSocket = useCallback(() => {
    isManualSocketCloseRef.current = true;
    clearReconnectTimer();

    const socket = chatSocketRef.current;

    if (
      socket &&
      socket.readyState !== WebSocket.CLOSED &&
      socket.readyState !== WebSocket.CLOSING
    ) {
      socket.close();
    }

    chatSocketRef.current = null;
    connectingSocketPromiseRef.current = null;
  }, [clearReconnectTimer]);

  const connectChatSocket = useCallback(
    async (roomSlug: string): Promise<WebSocket | null> => {
      if (!roomSlug) return null;

      const existingSocket = chatSocketRef.current;

      if (existingSocket?.readyState === WebSocket.OPEN) {
        return existingSocket;
      }

      if (
        existingSocket?.readyState === WebSocket.CONNECTING &&
        connectingSocketPromiseRef.current
      ) {
        return connectingSocketPromiseRef.current;
      }

      if (connectingSocketPromiseRef.current) {
        return connectingSocketPromiseRef.current;
      }

      activeRoomSlugRef.current = roomSlug;
      isManualSocketCloseRef.current = false;

      const connectPromise = new Promise<WebSocket | null>(async (resolve) => {
        try {
          const { url, hasToken } = await buildChatWebSocketUrl(roomSlug);

          if (activeRoomSlugRef.current !== roomSlug) {
            resolve(null);
            return;
          }

          if (!hasToken) {
            console.warn("Chat websocket skipped: auth token missing.");
            connectingSocketPromiseRef.current = null;
            setChatWebSocketStatus("missing-token");
            resolve(null);
            return;
          }

          console.info("Chat websocket connecting:", {
            roomSlug,
            url: maskTokenFromUrl(url),
          });

          setChatWebSocketStatus("connecting");

          const socket = new WebSocket(url);
          chatSocketRef.current = socket;

          socket.onopen = () => {
            reconnectAttemptRef.current = 0;
            connectingSocketPromiseRef.current = null;

            console.info("Chat websocket opened:", {
              roomSlug,
              url: maskTokenFromUrl(url),
            });

            setChatWebSocketStatus("open");
            resolve(socket);
          };

          socket.onmessage = (event) => {
            try {
              const payload = JSON.parse(event.data);

              console.info("Chat websocket message received:", payload);

              if (payload?.type === "message_edited") {
                const editedMessageId = String(
                  payload?.message_id || payload?.id || "",
                );
                const editedContent = String(
                  payload?.message || payload?.content || "",
                );

                if (editedMessageId) {
                  clearEditRollbackTimer(editedMessageId);

                  setMessages((current) =>
                    updateMessageById(current, editedMessageId, (message) => ({
                      ...message,
                      content: editedContent || message.content,
                      edited: Boolean(payload?.edited ?? true),
                    })),
                  );
                }

                return;
              }

              if (payload?.type === "history") {
                const historyMessages = normalizeHistoryMessages(
                  payload,
                  currentUser,
                );

                console.info("Chat websocket history received:", {
                  messageCount: historyMessages.length,
                });

                setMessages(historyMessages);
                return;
              }

              const nextMessage = normalizeSocketMessage(payload, currentUser);

              if (!nextMessage.content && !nextMessage.fileUrl) return;

              setMessages((current) =>
                reconcileIncomingMessage(current, nextMessage),
              );

              setConversations((current) =>
                sortConversations(
                  current.map((conversation) =>
                    conversation.slug === roomSlug
                      ? {
                          ...conversation,
                          last: {
                            ...(conversation.last ?? {}),
                            sender:
                              typeof payload?.sender === "string"
                                ? payload.sender
                                : payload?.sender?.name ||
                                  payload?.sender?.full_name ||
                                  payload?.sender?.registered_name ||
                                  conversation.last?.sender,
                            content:
                              payload?.content ||
                              payload?.message ||
                              nextMessage.content ||
                              "",
                            message:
                              payload?.message ||
                              payload?.content ||
                              nextMessage.content ||
                              "",
                            file: payload?.file ?? null,
                            image: payload?.image ?? null,
                            audio: payload?.audio ?? null,
                            message_type:
                              payload?.message_type || nextMessage.type,
                            created_at:
                              payload?.created_at || new Date().toISOString(),
                          } as ChatListItem["last"],
                        }
                      : conversation,
                  ),
                ),
              );

              setArchivedConversations((current) =>
                sortConversations(
                  current.map((conversation) =>
                    conversation.slug === roomSlug
                      ? {
                          ...conversation,
                          last: {
                            ...(conversation.last ?? {}),
                            sender:
                              typeof payload?.sender === "string"
                                ? payload.sender
                                : payload?.sender?.name ||
                                  payload?.sender?.full_name ||
                                  payload?.sender?.registered_name ||
                                  conversation.last?.sender,
                            content:
                              payload?.content ||
                              payload?.message ||
                              nextMessage.content ||
                              "",
                            message:
                              payload?.message ||
                              payload?.content ||
                              nextMessage.content ||
                              "",
                            file: payload?.file ?? null,
                            image: payload?.image ?? null,
                            audio: payload?.audio ?? null,
                            message_type:
                              payload?.message_type || nextMessage.type,
                            created_at:
                              payload?.created_at || new Date().toISOString(),
                          } as ChatListItem["last"],
                        }
                      : conversation,
                  ),
                ),
              );
            } catch {
              console.info("Chat websocket raw message received:", event.data);
            }
          };

          socket.onerror = (error) => {
            console.error("Chat websocket error:", error);
            setChatWebSocketStatus("error");
          };

          socket.onclose = (event) => {
            connectingSocketPromiseRef.current = null;

            console.info("Chat websocket closed:", {
              roomSlug,
              code: event.code,
              reason: event.reason,
              wasClean: event.wasClean,
              manual: isManualSocketCloseRef.current,
            });

            if (
              isManualSocketCloseRef.current ||
              activeRoomSlugRef.current !== roomSlug
            ) {
              return;
            }

            setChatWebSocketStatus("closed");

            reconnectAttemptRef.current += 1;

            if (reconnectAttemptRef.current > MAX_CHAT_RECONNECT_ATTEMPTS) {
              console.warn("Chat websocket reconnect stopped after max attempts.", {
                roomSlug,
                attempts: reconnectAttemptRef.current - 1,
              });
              setChatWebSocketStatus("error");
              resolve(null);
              return;
            }

            const reconnectDelay = Math.min(
              1000 * reconnectAttemptRef.current,
              5000,
            );

            clearReconnectTimer();

            reconnectTimerRef.current = setTimeout(() => {
              if (activeRoomSlugRef.current === roomSlug) {
                void connectChatSocket(roomSlug);
              }
            }, reconnectDelay);

            resolve(null);
          };
        } catch (error) {
          console.error("Unable to connect chat websocket:", error);
          connectingSocketPromiseRef.current = null;
          setChatWebSocketStatus("error");
          resolve(null);
        }
      });

      connectingSocketPromiseRef.current = connectPromise;

      return connectPromise;
    },
    [clearEditRollbackTimer, clearReconnectTimer, currentUser],
  );

  const retryChatWebSocket = useCallback(() => {
    const roomSlug = activeRoomSlugRef.current ?? activeConversation?.slug;

    if (!roomSlug) return;

    clearReconnectTimer();
    reconnectAttemptRef.current = 0;
    isManualSocketCloseRef.current = false;

    const socket = chatSocketRef.current;

    if (
      socket &&
      socket.readyState !== WebSocket.CLOSED &&
      socket.readyState !== WebSocket.CLOSING
    ) {
      socket.close();
    }

    chatSocketRef.current = null;
    connectingSocketPromiseRef.current = null;
    void connectChatSocket(roomSlug);
  }, [activeConversation?.slug, clearReconnectTimer, connectChatSocket]);

  const getOpenChatSocket = useCallback(async () => {
    const roomSlug = activeConversation?.slug;

    if (!roomSlug) return null;

    const socket = chatSocketRef.current;

    if (socket?.readyState === WebSocket.OPEN) {
      return socket;
    }

    console.warn("Chat websocket is not open. Reconnecting before send...", {
      readyState: socket?.readyState,
      roomSlug,
    });

    return connectChatSocket(roomSlug);
  }, [activeConversation?.slug, connectChatSocket]);

  useEffect(() => {
    const roomSlug = activeConversation?.slug;

    setMessages([]);

    if (!roomSlug) {
      closeCurrentSocket();
      activeRoomSlugRef.current = null;
      setChatWebSocketStatus("idle");
      return;
    }

    activeRoomSlugRef.current = roomSlug;
    reconnectAttemptRef.current = 0;
    isManualSocketCloseRef.current = false;

    void connectChatSocket(roomSlug);

    return () => {
      console.info("Chat websocket cleanup:", roomSlug);
      closeCurrentSocket();
    };
  }, [
    activeConversation?.id,
    activeConversation?.slug,
    closeCurrentSocket,
    connectChatSocket,
  ]);

  useEffect(() => {
    return () => {
      clearEditRollbackTimers();
    };
  }, [clearEditRollbackTimers]);

  const sendMessage = async (
  content: string,
  options: SendMessageOptions = {},
): Promise<boolean> => {
  if (!activeConversation?.slug || activeConversation.is_blocked) return false;

  const trimmedContent = content.trim();

  if (!trimmedContent) return false;

  try {
    const socket = await getOpenChatSocket();

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.warn("Chat websocket reconnect failed. Message not sent.");
      return false;
    }

    socket.send(
      JSON.stringify({
        action: "send",
        message: trimmedContent,
        message_type: "text",
        is_saved: false,
        is_amount: false,
        ...(options.replyToMessageId
          ? { reply_to: options.replyToMessageId }
          : {}),
      }),
    );

    return true;
  } catch (error) {
    console.error("Unable to send websocket message:", error);
    return false;
  }
};

  const sendMediaMessage = async (
  file: File,
  messageType: MediaMessageType,
): Promise<boolean> => {
  if (!activeConversation?.slug || activeConversation.is_blocked) return false;

  try {
    const socket = await getOpenChatSocket();

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.warn("Chat websocket reconnect failed. Media message not sent.");
      return false;
    }

    const uploadResponse = await messagesAPI.uploadMedia({
      roomSlug: activeConversation.slug,
      messageType,
      file,
    });

    const uploadedMedia = uploadResponse?.data ?? uploadResponse;
    const fileUrl = uploadedMedia?.file;
    const uploadedMessageType = normalizeUploadedMediaMessageType(
      uploadedMedia?.message_type,
      messageType,
    );

    if (!fileUrl) {
      throw new Error("Media upload response does not contain file URL.");
    }

    if (socket.readyState !== WebSocket.OPEN) {
      console.warn(
        "Chat websocket closed after media upload. Media message not sent.",
      );
      return false;
    }

    socket.send(
      JSON.stringify({
        action: "send",
        message: "",
        file_url: fileUrl,
        message_type: uploadedMessageType,
        is_saved: false,
        is_amount: false,
      }),
    );

    return true;
  } catch (error) {
    console.error("Unable to send media message:", error);
    return false;
  }
};

  const editMessage = async (
    messageId: string,
    content: string,
  ): Promise<boolean> => {
    if (!activeConversation?.slug || activeConversation.is_blocked) return false;

    const trimmedContent = content.trim();

    if (!messageId || !trimmedContent) return false;

    const previousMessage = messages.find((message) => message.id === messageId);

    if (!previousMessage) return false;

    try {
      const socket = await getOpenChatSocket();

      if (!socket || socket.readyState !== WebSocket.OPEN) {
        console.warn("Chat websocket reconnect failed. Message edit not sent.");
        return false;
      }

      clearEditRollbackTimer(messageId);

      setMessages((current) =>
        updateMessageById(current, messageId, (message) => ({
          ...message,
          content: trimmedContent,
          edited: true,
        })),
      );

      const rollbackTimer = setTimeout(() => {
        editRollbackTimersRef.current.delete(messageId);

        setMessages((current) =>
          updateMessageById(current, messageId, () => previousMessage),
        );
      }, EDIT_ACK_TIMEOUT_MS);

      editRollbackTimersRef.current.set(messageId, rollbackTimer);

      socket.send(
        JSON.stringify({
          action: "edit",
          message_id: messageId,
          message: trimmedContent,
          message_type: "text",
          is_saved: false,
          is_amount: false,
        }),
      );

      return true;
    } catch (error) {
      console.error("Unable to edit websocket message:", error);
      clearEditRollbackTimer(messageId);
      setMessages((current) =>
        updateMessageById(current, messageId, () => previousMessage),
      );
      return false;
    }
  };

  const toggleMessagePin = async (message: ChatMessage): Promise<void> => {
    if (!activeConversation?.slug || activeConversation.is_blocked) return;

    const nextIsPinned = !message.isPinned;

    setMessages((current) =>
      updateMessageById(current, message.id, (item) => ({
        ...item,
        isPinned: nextIsPinned,
      })),
    );

    try {
      const socket = chatSocketRef.current;

      if (!socket || socket.readyState !== WebSocket.OPEN) {
        throw new Error("Chat websocket is not open. Message pin not sent.");
      }

      socket.send(
        JSON.stringify({
          action: "pin",
          message_id: message.id,
          pin: nextIsPinned,
        }),
      );
    } catch (error) {
      console.error("Unable to pin websocket message:", error);
      setMessages((current) =>
        updateMessageById(current, message.id, (item) => ({
          ...item,
          isPinned: Boolean(message.isPinned),
        })),
      );
    }
  };

  const toggleMessageStar = async (message: ChatMessage): Promise<void> => {
    if (!activeConversation?.slug || activeConversation.is_blocked) return;

    const nextIsStarred = !message.isStarred;

    setMessages((current) =>
      updateMessageById(current, message.id, (item) => ({
        ...item,
        isStarred: nextIsStarred,
      })),
    );

    try {
      const socket = chatSocketRef.current;

      if (!socket || socket.readyState !== WebSocket.OPEN) {
        throw new Error("Chat websocket is not open. Message star not sent.");
      }

      socket.send(
        JSON.stringify({
          action: "star",
          message_id: message.id,
          star: nextIsStarred,
        }),
      );
    } catch (error) {
      console.error("Unable to star websocket message:", error);
      setMessages((current) =>
        updateMessageById(current, message.id, (item) => ({
          ...item,
          isStarred: Boolean(message.isStarred),
        })),
      );
    }
  };

  const forwardMessage = async (
    targetRoomSlug: string,
    message: ChatMessage,
  ): Promise<boolean> => {
    if (!targetRoomSlug || activeConversation?.is_blocked) return false;

    const content = message.type === "text" ? getMessageCopyText(message) : "";

    try {
      await messagesAPI.sendMessage(targetRoomSlug, content, {
        message_type: message.type,
        file_url: message.type !== "text" ? message.fileUrl : undefined,
      });

      return true;
    } catch (error) {
      console.error("Unable to forward message:", error);
      return false;
    }
  };

  const handleMessageMenuAction = async (
    action: MessageMenuAction,
    message: ChatMessage,
  ): Promise<void> => {
    if (action === "pin") {
      await toggleMessagePin(message);
      return;
    }

    if (action === "star") {
      await toggleMessageStar(message);
      return;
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
    chatWebSocketStatus,
    retryChatWebSocket,
    messages,
    isLoading: isChatListLoading || isCurrentUserLoading,
    setSearchValue,
    handleFilterChange,
    clearFilters,
    selectConversation,

    sendMessage,
    sendMediaMessage,
    editMessage,
    forwardMessage,
    handleMessageMenuAction,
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