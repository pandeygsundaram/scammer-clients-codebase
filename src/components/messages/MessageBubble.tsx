"use client";

import {
  CheckCheck,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  FileText,
  Forward,
  Image as ImageIcon,
  MessageSquareReply,
  Music,
  Pin,
  Star,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type MouseEvent,
} from "react";
import type { ChatMessage, MessageMenuAction } from "./messages.types";

type MessageBubbleProps = {
  message: ChatMessage;
  onMessageAction?: (
    action: MessageMenuAction,
    message: ChatMessage,
  ) => void | Promise<void>;
};

const AVATAR_COLORS = [
  "bg-[#8B5CF6]",
  "bg-[#10B981]",
  "bg-[#F59E0B]",
  "bg-[#EF4444]",
  "bg-[#0EA5E9]",
  "bg-[#EC4899]",
  "bg-[#6366F1]",
];

function getInitials(name?: string) {
  if (!name) return "?";

  const parts = name.trim().split(/\s+/).slice(0, 2);

  return (
    parts
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function getAvatarColor(name?: string) {
  const value = name || "User";
  const index =
    value.split("").reduce((total, char) => total + char.charCodeAt(0), 0) %
    AVATAR_COLORS.length;

  return AVATAR_COLORS[index];
}

function getSenderNameColor(name?: string) {
  const colors = [
    "text-[#8B5CF6]",
    "text-[#059669]",
    "text-[#D97706]",
    "text-[#DC2626]",
    "text-[#0284C7]",
    "text-[#DB2777]",
    "text-[#4F46E5]",
  ];

  const value = name || "User";
  const index =
    value.split("").reduce((total, char) => total + char.charCodeAt(0), 0) %
    colors.length;

  return colors[index];
}

function isImageMessage(message: ChatMessage) {
  return message.type === "image" && Boolean(message.fileUrl);
}

function isFileMessage(message: ChatMessage) {
  return message.type === "file";
}

function isAudioMessage(message: ChatMessage) {
  return message.type === "audio";
}

function canEditMessage(message: ChatMessage) {
  if (message.sender !== "me" || message.type !== "text" || !message.rawCreatedAt) {
    return false;
  }

  const createdAt = new Date(message.rawCreatedAt).getTime();

  if (Number.isNaN(createdAt)) return false;

  return Date.now() - createdAt <= 3 * 60 * 1000;
}

export function MessageBubble({ message, onMessageAction }: MessageBubbleProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  if (message.sender === "system") {
    return <SystemMessage message={message} />;
  }

  const isMine = message.sender === "me";
  const senderName = message.senderName || "User";
  const shouldShowEdit = canEditMessage(message);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setMenuPosition(null);
  };

  const menuItems: {
    action: MessageMenuAction;
    label: string;
    icon: ElementType;
  }[] = [
    { action: "reply", label: "Reply", icon: MessageSquareReply },
    { action: "copy", label: "Copy", icon: Copy },
    { action: "forward", label: "Forward", icon: Forward },
    {
      action: "pin",
      label: message.isPinned ? "Unpin" : "Pin",
      icon: Pin,
    },
    {
      action: "star",
      label: message.isStarred ? "Unstar" : "Star",
      icon: Star,
    },
    ...(shouldShowEdit
      ? [{ action: "edit" as const, label: "Edit", icon: Edit3 }]
      : []),
  ];

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleViewportChange = () => {
      closeMenu();
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleViewportChange);
    document.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleViewportChange);
      document.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isMenuOpen]);

  const handleMenuButtonClick = (
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    if (isMenuOpen) {
      closeMenu();
      return;
    }

    const buttonRect = event.currentTarget.getBoundingClientRect();
    const menuWidth = 190;
    const menuItemHeight = 40;
    const menuPadding = 16;
    const menuHeight = menuItems.length * menuItemHeight + menuPadding;
    const gap = 8;

    const spaceBelow = window.innerHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    const shouldOpenUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

    const top = shouldOpenUp
      ? Math.max(8, buttonRect.top - menuHeight - gap)
      : Math.min(buttonRect.bottom + gap, window.innerHeight - menuHeight - 8);

    const left = Math.min(
      Math.max(8, buttonRect.right - menuWidth),
      window.innerWidth - menuWidth - 8,
    );

    setMenuPosition({ top, left });
    setIsMenuOpen(true);
  };

  const handleMenuAction = (
    event: MouseEvent<HTMLButtonElement>,
    action: MessageMenuAction,
  ) => {
    event.stopPropagation();
    closeMenu();
    void onMessageAction?.(action, message);
  };

  return (
    <div
      className={`group flex w-full items-end gap-2 ${
        isMine ? "justify-end" : "justify-start"
      }`}
    >
      {!isMine && (
        <div
          className={`mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${getAvatarColor(
            senderName,
          )}`}
        >
          {getInitials(senderName)}
        </div>
      )}

      <div
        className={`relative max-w-[78%] rounded-[7.5px] px-2 py-1 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] md:max-w-[62%] ${
          isMine
            ? "rounded-tr-none bg-[#D9FDD3] text-[#111B21]"
            : "rounded-tl-none bg-white text-[#111B21]"
        }`}
      >
        <BubbleTail isMine={isMine} />

        <div
          ref={menuRef}
          className={`absolute top-0 z-20 overflow-visible transition-all duration-200 ease-out ${
            isMine ? "right-1" : "right-1"
          } ${isMenuOpen ? "w-7" : "w-0 group-hover:w-7"}`}
        >
          <button
            type="button"
            aria-label="Open message menu"
            onClick={handleMenuButtonClick}
            className={`flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[#64748B]  transition-all cursor-pointer duration-200 ease-out hover:bg-white/10 hover:text-[#111B21] ${
              isMenuOpen
                ? "translate-x-0 opacity-100"
                : "pointer-events-none translate-x-3 opacity-0 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100"
            }`}
          >
            <ChevronDown size={18} strokeWidth={2} />
          </button>

          {isMenuOpen && menuPosition && (
            <div
              className="fixed z-[9999] w-[190px] rounded-[16px] border border-[#E5E7EB] bg-white py-2 shadow-[0px_8px_24px_rgba(15,23,42,0.14)]"
              style={{
                top: menuPosition.top,
                left: menuPosition.left,
              }}
              onClick={(event) => event.stopPropagation()}
            >
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.action}
                    type="button"
                    onClick={(event) => handleMenuAction(event, item.action)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] font-normal leading-5 text-[#18181B] transition hover:bg-[#F8FAFC]"
                  >
                    <Icon size={18} strokeWidth={1.9} className="shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!isMine && message.senderName && (
          <p
            className={`mb-0.5 pr-7 text-[12px] font-semibold leading-4 ${getSenderNameColor(
              message.senderName,
            )}`}
          >
            {message.senderName}
          </p>
        )}

        {message.replyTo && (
          <div
            className={`mb-1 rounded-[6px] border-l-4 px-2 py-1 ${
              isMine
                ? "border-[#34B7F1] bg-[#C8F3C1]"
                : "border-[#34B7F1] bg-[#F0F2F5]"
            }`}
          >
            <p className="text-[12px] font-semibold text-[#007FFF]">
              {message.replyTo.senderName || "Message"}
            </p>
            <p className="line-clamp-2 text-[12px] text-[#54656F]">
              {message.replyTo.content}
            </p>
          </div>
        )}

        {message.forwarded && (
          <p className="mb-0.5 text-[11px] italic leading-4 text-[#667781]">
            Forwarded
          </p>
        )}

        {isImageMessage(message) && (
          <a
            href={message.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="mb-1 block overflow-hidden rounded-[6px] bg-[#F0F2F5]"
          >
            <img
              src={message.fileUrl}
              alt={message.fileName || "Image attachment"}
              className="max-h-[330px] w-full min-w-[220px] object-cover"
            />
          </a>
        )}

        {isFileMessage(message) && (
          <a
            href={message.fileUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className={`mb-1 flex min-w-[240px] items-center gap-3 rounded-[6px] p-2 ${
              isMine ? "bg-[#C8F3C1]" : "bg-[#F0F2F5]"
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-white/80 text-[#54656F]">
              <FileText size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#111B21]">
                {message.fileName || "Document"}
              </p>
              <p className="text-[11px] text-[#667781]">Tap to open</p>
            </div>

            <Download size={18} className="shrink-0 text-[#54656F]" />
          </a>
        )}

        {isAudioMessage(message) && (
          <div
            className={`mb-1 flex min-w-[240px] items-center gap-2 rounded-[6px] p-2 ${
              isMine ? "bg-[#C8F3C1]" : "bg-[#F0F2F5]"
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-[#54656F]">
              <Music size={18} />
            </div>

            {message.fileUrl ? (
              <audio controls src={message.fileUrl} className="h-8 w-full" />
            ) : (
              <p className="text-[13px] text-[#111B21]">Audio message</p>
            )}
          </div>
        )}

        {!message.fileUrl && message.type === "image" && (
          <div
            className={`mb-1 flex min-w-[220px] items-center gap-2 rounded-[6px] p-2 ${
              isMine ? "bg-[#C8F3C1]" : "bg-[#F0F2F5]"
            }`}
          >
            <ImageIcon size={18} className="text-[#54656F]" />
            <span className="text-[13px] text-[#111B21]">Image</span>
          </div>
        )}

        {message.content && !isAudioMessage(message) && (
          <p className="whitespace-pre-wrap break-words pr-12 text-[14px] leading-[19px] text-[#111B21]">
            {message.content}
          </p>
        )}

        <div className="float-right -mt-[2px] ml-2 flex h-[15px] items-center gap-1 pl-2">
          {message.isPinned && (
            <Pin size={12} fill="currentColor" className="text-[#64748B]" />
          )}

          {message.isStarred && (
            <Star size={12} fill="currentColor" className="text-[#F59E0B]" />
          )}

          {message.edited && (
            <span className="text-[11px] leading-none text-[#667781]">
              edited
            </span>
          )}

          <span className="text-[11px] leading-none text-[#667781]">
            {message.createdAt}
          </span>

          {isMine && (
            <CheckCheck
              size={15}
              strokeWidth={1.7}
              className={
                message.status === "read"
                  ? "text-[#53BDEB]"
                  : "text-[#667781]"
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function BubbleTail({ isMine }: { isMine: boolean }) {
  if (isMine) {
    return (
      <span className="absolute right-[-7px] top-0 h-0 w-0 border-l-[8px] border-t-[8px] border-l-[#D9FDD3] border-t-[#D9FDD3] border-b-[8px] border-b-transparent" />
    );
  }

  return (
    <span className="absolute left-[-7px] top-0 h-0 w-0 border-r-[8px] border-t-[8px] border-r-white border-t-white border-b-[8px] border-b-transparent" />
  );
}

function SystemMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="my-2 flex w-full justify-center px-4">
      <div className="max-w-[82%] rounded-[7.5px] bg-white/85 px-3 py-1.5 text-center text-[12px] leading-[18px] text-[#54656F] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
        {message.content}

        {message.createdAt && (
          <span className="ml-2 whitespace-nowrap text-[11px] text-[#8696A0]">
            {message.createdAt}
          </span>
        )}
      </div>
    </div>
  );
}
