"use client";

import {
  CalendarCheck,
  CheckCheck,
  FileText,
  ReceiptText,
} from "lucide-react";
import type { ChatMessage } from "./messages.types";

type MessageBubbleProps = {
  message: ChatMessage;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.sender === "system") {
    return <SystemMessageCard message={message} />;
  }

  const isMine = message.sender === "me";

  return (
    <div
      className={`flex w-full ${
        isMine ? "justify-end" : "justify-start"
      }`}
    >
      <div className="max-w-[84%] md:max-w-[68%]">
        {!isMine && message.senderName && (
          <p className="mb-1 px-1 text-[11px] font-medium text-slate-500">
            {message.senderName}
          </p>
        )}

        <div
          className={`rounded-2xl px-3 py-2 text-[13px] md:px-4 md:py-2.5 md:text-sm ${
            isMine
              ? "rounded-br-md bg-[#4880FF] text-white"
              : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
          }`}
        >
          {message.type === "image" && message.fileUrl && (
            <img
              src={message.fileUrl}
              alt={message.fileName ?? "Message attachment"}
              className="mb-2 max-h-60 w-full rounded-xl object-cover md:max-h-72"
            />
          )}

          {message.type === "document" && (
            <div
              className={`mb-2 flex items-center gap-3 rounded-xl p-3 ${
                isMine ? "bg-white/15" : "bg-slate-50"
              }`}
            >
              <FileText size={20} />

              <span className="min-w-0 truncate text-xs font-medium">
                {message.fileName ?? "Document"}
              </span>
            </div>
          )}

          <p className="whitespace-pre-wrap text-[13px] leading-5 md:text-sm">
            {message.content}
          </p>

          <div
            className={`mt-1.5 flex items-center justify-end gap-1 ${
              isMine ? "text-white/75" : "text-slate-400"
            }`}
          >
            <span className="text-[10px]">
              {message.createdAt}
            </span>

            {isMine && message.status && (
              <CheckCheck
                size={13}
                className={
                  message.status === "read"
                    ? "text-white"
                    : "text-white/60"
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SystemMessageCard({
  message,
}: {
  message: ChatMessage;
}) {
  const Icon =
    message.type === "invoice" ? ReceiptText : CalendarCheck;

  return (
    <div className="flex w-full justify-center py-2">
      <div className="flex max-w-[84%] items-start gap-3 rounded-xl border border-[#D9E5FF] bg-[#F5F8FF] px-3 py-2.5 md:max-w-md md:px-4 md:py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E4EDFF] text-[#4880FF]">
          <Icon size={17} />
        </div>

        <div>
          <p className="text-xs font-medium text-slate-800">
            {message.content}
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            {message.createdAt}
          </p>
        </div>
      </div>
    </div>
  );
}