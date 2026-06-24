"use client";

import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageComposer } from "./MessageComposer";
import { MessageThread } from "./MessageThread";

import type { ChatMessage } from "./messages.types";
import type { ChatListItem, MediaMessageType } from "@/lib/api/messages";
import type {
  ConversationMenuAction,
  RoomMemberMenuAction,
} from "./hooks/useMessagesController";
import { ConversationInfoPanel } from "./modals/ConversationInfoPanel";

type ChatPanelProps = {
  conversation: ChatListItem;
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
};

export function ChatPanel({
  conversation,
  isInfoPanelOpen = false,
  onCloseInfoPanel,
  onMenuAction,
  onRoomMemberAction,
  onSendMessage,
  onSendMedia,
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
    <section className="flex min-w-0 flex-1 bg-white">
      <div className="flex min-w-0 flex-1 h-full flex-col bg-white">
        <ChatHeader conversation={conversation} onMenuAction={onMenuAction} />
        <div className="h-[calc(100%-68px)]  flex">
          <div  className="h-full flex flex-col w-full" >
            <MessageThread messages={[]} />

            {isBlocked ? (
              <div className="shrink-0 bg-white px-4 py-3">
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
