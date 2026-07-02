"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import type { ChatMessage, MessageMenuAction } from "./messages.types";

type MessageThreadProps = {
  messages: ChatMessage[];
  onMessageAction?: (
    action: MessageMenuAction,
    message: ChatMessage,
  ) => void | Promise<void>;
};

export function MessageThread({ messages, onMessageAction }: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto bg-[#EFEAE2] overflow-x-hidden">
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23b8aa9c' stroke-width='1' stroke-opacity='0.35'%3E%3Cpath d='M15 15h18v18H15z'/%3E%3Cpath d='M70 18c12 0 20 8 20 18s-8 18-20 18-20-8-20-18 8-18 20-18z'/%3E%3Cpath d='M20 82c8-12 22-12 30 0'/%3E%3Cpath d='M75 75h28v18H75z'/%3E%3Cpath d='M10 55c18 4 25 4 42 0'/%3E%3Cpath d='M92 52c6 3 10 8 11 16'/%3E%3Cpath d='M45 20l8 8-8 8-8-8z'/%3E%3Cpath d='M58 100c6-10 18-10 24 0'/%3E%3C/g%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative flex min-h-full w-full flex-col px-3 py-4 md:px-8 md:py-5">
        <div className="mb-4 flex justify-center">
          <span className="rounded-[7px] bg-white/85 px-3 py-1 text-[12px] font-medium text-[#667781] shadow-sm">
            Today
          </span>
        </div>

        <div className="flex flex-col gap-[3px]">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onMessageAction={onMessageAction}
            />
          ))}
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
