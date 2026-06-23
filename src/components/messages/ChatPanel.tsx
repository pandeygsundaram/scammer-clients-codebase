"use client";

import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { MessageComposer } from "./MessageComposer";
import { MessageThread } from "./MessageThread";
import type { ChatMessage } from "./messages.types";
import type {
  ChatListItem,
  MediaMessageType,
} from "@/lib/api/messages";
import type { ConversationMenuAction } from "./hooks/useMessagesController";

type ChatPanelProps = {
  conversation: ChatListItem;
  onMenuAction?: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
  onSendMessage: (
    content: string,
  ) => Promise<ChatMessage | null>;
  onSendMedia: (
    file: File,
    messageType: MediaMessageType,
  ) => Promise<ChatMessage | null>;
};

export function ChatPanel({
  conversation,
  onMenuAction,
  onSendMessage,
  onSendMedia,
}: ChatPanelProps) {
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async (content: string) => {
    if (isSending) return false;

    setIsSending(true);

    try {
      const sentMessage = await onSendMessage(content);
      return Boolean(sentMessage);
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMedia = async (
    file: File,
    messageType: MediaMessageType,
  ) => {
    if (isSending) return false;

    setIsSending(true);

    try {
      const sentMessage = await onSendMedia(file, messageType);
      return Boolean(sentMessage);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-white">
      <ChatHeader
        conversation={conversation}
        onMenuAction={onMenuAction}
      />

      <MessageThread messages={[]} />

      <MessageComposer
        onSendMessage={handleSendMessage}
        onSendMedia={handleSendMedia}
        isSending={isSending}
      />
    </section>
  );
}