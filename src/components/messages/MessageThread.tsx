"use client";

import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import type { ChatMessage } from "./messages.types";

type MessageThreadProps = {
  messages: ChatMessage[];
};

export function MessageThread({
  messages,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-[#F8FAFC] px-3 py-4 md:px-6 md:py-5">
      <div className="mx-auto flex max-w-4xl flex-col gap-3 md:gap-4">
        <div className="flex justify-center">
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-medium text-slate-500 shadow-sm">
            Today
          </span>
        </div>

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
          />
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}