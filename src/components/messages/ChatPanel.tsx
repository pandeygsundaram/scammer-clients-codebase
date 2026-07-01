"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { ChatHeader } from "./ChatHeader";
import { MessageComposer } from "./MessageComposer";
import { MessageThread } from "./MessageThread";

import type { ChatMessage, MessageMenuAction } from "./messages.types";
import type { ChatListItem, MediaMessageType } from "@/lib/api/messages";
import type { MessageMovie } from "@/store/useSelectedMovieStore";
import type {
  ChatWebSocketStatus,
  ConversationMenuAction,
  RoomMemberMenuAction,
  SendMessageOptions,
} from "./hooks/useMessagesController";
import { ConversationInfoPanel } from "./modals/ConversationInfoPanel";

type ChatPanelProps = {
  conversation: ChatListItem;
  messages: ChatMessage[];
  conversationsForForward?: ChatListItem[];
  chatWebSocketStatus?: ChatWebSocketStatus;
  className?: string;
  showBackButton?: boolean;
  onBack?: () => void;
  isInfoPanelOpen?: boolean;
  onCloseInfoPanel?: () => void;
  onMenuAction?: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
  onRoomMemberAction?: (params: {
    conversation: ChatListItem;
    userId: string;
    action: RoomMemberMenuAction;
  }) => void | Promise<void>;
  onSendMessage: (
    content: string,
    options?: SendMessageOptions,
  ) => Promise<ChatMessage | null>;
  onEditMessage: (
    messageId: string,
    content: string,
  ) => Promise<boolean>;
  onMessageAction: (
    action: MessageMenuAction,
    message: ChatMessage,
  ) => void | Promise<void>;
  onForwardMessage: (
    targetRoomSlug: string,
    message: ChatMessage,
  ) => Promise<boolean>;
  onSendMedia: (
    file: File,
    messageType: MediaMessageType,
  ) => Promise<ChatMessage | null>;
  movies?: MessageMovie[];
  selectedMovieId?: string | null;
  canSelectMovie?: boolean;
};

function getWebSocketStatusClass(status: ChatWebSocketStatus) {
  if (status === "open") {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (status === "connecting") {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  if (status === "error" || status === "closed" || status === "missing-token") {
    return "border-red-100 bg-red-50 text-red-700";
  }

  return "border-slate-100 bg-slate-50 text-slate-600";
}

function getMessagePreview(message?: ChatMessage | null) {
  if (!message) return "";
  if (message.content) return message.content;
  if (message.type === "image") return "Image";
  if (message.type === "audio") return "Audio";
  if (message.type === "file") return message.fileName || "Document";
  return "Message";
}

export function ChatPanel({
  conversation,
  messages,
  conversationsForForward = [],
  chatWebSocketStatus = "idle",
  className = "flex",
  showBackButton = false,
  onBack,
  isInfoPanelOpen = false,
  onCloseInfoPanel,
  onMenuAction,
  onRoomMemberAction,
  onSendMessage,
  onSendMedia,
  onEditMessage,
  onMessageAction,
  onForwardMessage,
  movies = [],
  selectedMovieId = null,
  canSelectMovie = false,
}: ChatPanelProps) {
  const [isSending, setIsSending] = useState(false);
  const [replyingToMessage, setReplyingToMessage] =
    useState<ChatMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [forwardingMessage, setForwardingMessage] =
    useState<ChatMessage | null>(null);
  const [forwardSearch, setForwardSearch] = useState("");
  const [isForwarding, setIsForwarding] = useState(false);

  const isBlocked = Boolean(conversation.is_blocked);

  const visibleForwardConversations = useMemo(() => {
    const query = forwardSearch.trim().toLowerCase();

    return conversationsForForward.filter((item) => {
      if (!item.slug || item.id === conversation.id) return false;
      if (!query) return true;

      return String(item.display_name || item.group_name || item.slug)
        .toLowerCase()
        .includes(query);
    });
  }, [conversation.id, conversationsForForward, forwardSearch]);

  const clearMessageContext = () => {
    setReplyingToMessage(null);
    setEditingMessage(null);
  };

  const handleSendMessage = async (content: string) => {
    if (isSending || isBlocked) return false;

    setIsSending(true);

    try {
      if (editingMessage) {
        return await onEditMessage(editingMessage.id, content);
      }

      await onSendMessage(content, {
        replyToMessageId: replyingToMessage?.id,
      });
      return true;
    } catch (error) {
      console.error("Unable to send message:", error);
      return false;
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMedia = async (file: File, messageType: MediaMessageType) => {
    if (isSending || isBlocked) return false;

    setIsSending(true);

    try {
      const sentMessage = await onSendMedia(file, messageType);
      return Boolean(sentMessage);
    } finally {
      setIsSending(false);
    }
  };

  const handleMessageAction = async (
    action: MessageMenuAction,
    message: ChatMessage,
  ) => {
    if (action === "copy") {
      const textToCopy = message.content || message.fileUrl || "";

      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
      } catch (error) {
        console.error("Unable to copy message:", error);
      }

      return;
    }

    if (action === "reply") {
      setEditingMessage(null);
      setReplyingToMessage(message);
      return;
    }

    if (action === "edit") {
      setReplyingToMessage(null);
      setEditingMessage(message);
      return;
    }

    if (action === "forward") {
      setForwardingMessage(message);
      setForwardSearch("");
      return;
    }

    await onMessageAction(action, message);
  };

  const handleForwardToConversation = async (targetConversation: ChatListItem) => {
    if (!targetConversation.slug || !forwardingMessage || isForwarding) return;

    setIsForwarding(true);

    try {
      const wasForwarded = await onForwardMessage(
        targetConversation.slug,
        forwardingMessage,
      );

      if (wasForwarded) {
        setForwardingMessage(null);
        setForwardSearch("");
      }
    } finally {
      setIsForwarding(false);
    }
  };

  const handleUnblock = () => {
    void onMenuAction?.("unblock", conversation);
  };

  const composerMode = editingMessage
    ? "edit"
    : replyingToMessage
      ? "reply"
      : "normal";

  return (
    <section className={`${className} min-w-0 flex-1 bg-white`}>
      <div className="flex h-full min-w-0 flex-1 flex-col bg-white">
        <ChatHeader
          conversation={conversation}
          onMenuAction={onMenuAction}
          showBackButton={showBackButton}
          onBack={onBack}
          movies={movies}
          selectedMovieId={selectedMovieId}
          canSelectMovie={canSelectMovie}
        />

        <div
          className={`border-b px-4 py-1 text-[11px] font-medium ${getWebSocketStatusClass(
            chatWebSocketStatus,
          )}`}
        >
          WebSocket: {chatWebSocketStatus}
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full min-w-0 flex-1 flex-col">
            <MessageThread
              messages={messages}
              onMessageAction={handleMessageAction}
            />

            {isBlocked ? (
              <div className="shrink-0 bg-white px-3 py-2 md:px-4 md:py-3">
                <button
                  type="button"
                  onClick={handleUnblock}
                  className="flex h-[44px] w-full items-center justify-center rounded-[22px] border border-[#E5E7EB] bg-white text-[13px] font-semibold text-[#007FFF] shadow-[0px_1px_2px_0px_#0000000D] transition hover:bg-[#F8FAFC]"
                >
                  Unblock
                </button>
              </div>
            ) : (
              <MessageComposer
                onSendMessage={handleSendMessage}
                onSendMedia={handleSendMedia}
                isSending={isSending}
                mode={composerMode}
                contextMessage={editingMessage ?? replyingToMessage}
                onCancelContext={clearMessageContext}
              />
            )}
          </div>

          {isInfoPanelOpen && (
            <ConversationInfoPanel
              conversation={conversation}
              onClose={onCloseInfoPanel}
              onMenuAction={onMenuAction}
              onRoomMemberAction={onRoomMemberAction}
            />
          )}
        </div>
      </div>

      {forwardingMessage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-[420px] overflow-hidden rounded-[18px] bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-[#E5E7EB] px-4 py-3">
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-[#111827]">
                  Forward message
                </h3>
                <p className="mt-1 line-clamp-2 text-[12px] text-[#64748B]">
                  {getMessagePreview(forwardingMessage)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setForwardingMessage(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
                aria-label="Close forward modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4">
              <input
                value={forwardSearch}
                onChange={(event) => setForwardSearch(event.target.value)}
                placeholder="Search chats"
                className="mb-3 h-10 w-full rounded-[12px] border border-[#E5E7EB] px-3 text-[13px] outline-none focus:border-[#007FFF]"
              />

              <div className="max-h-[320px] overflow-y-auto">
                {visibleForwardConversations.length > 0 ? (
                  visibleForwardConversations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isForwarding}
                      onClick={() => void handleForwardToConversation(item)}
                      className="flex w-full items-center gap-3 rounded-[12px] px-2 py-2 text-left transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8EEFF] text-[11px] font-semibold text-[#4880FF]">
                        {(item.display_name || item.group_name || "Chat")
                          .trim()
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-[#111827]">
                          {item.display_name || item.group_name || item.slug}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {item.chat_type}
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="py-6 text-center text-[13px] text-[#64748B]">
                    No chats found
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
