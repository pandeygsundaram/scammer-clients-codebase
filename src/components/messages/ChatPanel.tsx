"use client";

import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageComposer } from "./MessageComposer";
import { MessageThread } from "./MessageThread";

import type { ChatMessage } from "./messages.types";
import type { ChatListItem, MediaMessageType } from "@/lib/api/messages";
import type { MessageMovie } from "@/store/useSelectedMovieStore";
import type {
  ConversationMenuAction,
  RoomMemberMenuAction,
} from "./hooks/useMessagesController";
import { ConversationInfoPanel } from "./modals/ConversationInfoPanel";

type ChatPanelProps = {
  conversation: ChatListItem;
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
  onSendMessage: (content: string) => Promise<ChatMessage | null>;
  onSendMedia: (
    file: File,
    messageType: MediaMessageType,
  ) => Promise<ChatMessage | null>;
  movies?: MessageMovie[];
  selectedMovieId?: string | null;
  canSelectMovie?: boolean;
};

export function ChatPanel({
  conversation,
  className = "flex",
  showBackButton = false,
  onBack,
  isInfoPanelOpen = false,
  onCloseInfoPanel,
  onMenuAction,
  onRoomMemberAction,
  onSendMessage,
  onSendMedia,
  movies = [],
  selectedMovieId = null,
  canSelectMovie = false,
}: ChatPanelProps) {
  const [isSending, setIsSending] = useState(false);
  const isBlocked = Boolean(conversation.is_blocked);

  const handleSendMessage = async (content: string) => {
    if (isSending || isBlocked) return false;

    setIsSending(true);

    try {
      const sentMessage = await onSendMessage(content);
      return Boolean(sentMessage);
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

  const handleUnblock = () => {
    void onMenuAction?.("unblock", conversation);
  };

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
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex h-full min-w-0 flex-1 flex-col">
            <MessageThread messages={[]} />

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
    </section>
  );
}
