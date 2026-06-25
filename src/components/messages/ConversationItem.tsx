"use client";

import { useEffect, useRef, useState } from "react";
import {
  Archive,
  Ban,
  BellOff,
  ChevronDown,
  Megaphone,
  Pin,
  Star,
  Users,
  XCircle,
  PinIcon,
} from "lucide-react";

import type { ConversationMenuAction } from "./hooks/useMessagesController";
import { ChatListItem } from "@/lib/api/messages";
import { formatMessageTime, getLastMessagePreview } from "./messages.mock";

type ConversationItemProps = {
  conversation: ChatListItem;
  isActive: boolean;
  onSelect: (conversationId: number) => void;
  onMenuAction?: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
};

function getInitials(name?: string) {
  if (!name) return "--";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function getParticipantCount(conversation: ChatListItem) {
  const explicitCount = Number(
    (
      conversation as ChatListItem & {
        participantCount?: number;
        memberCount?: number;
      }
    ).participantCount ??
      (
        conversation as ChatListItem & {
          participantCount?: number;
          memberCount?: number;
        }
      ).memberCount ??
      NaN,
  );

  if (Number.isFinite(explicitCount) && explicitCount > 0) return explicitCount;
  return Array.isArray(conversation.participants)
    ? conversation.participants.length
    : 0;
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onMenuAction,
}: ConversationItemProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  const isPersonal = conversation.chat_type === "Personal";
  const isGroup = conversation.chat_type === "Group";
  const isBroadcast = conversation.chat_type === "Broadcast";
  const isMuted = Boolean(conversation.chat_state?.is_muted);
  const isBlocked = Boolean(conversation.is_blocked);
  const isArchived = Boolean(
    conversation.chat_state?.is_archived ??
      (conversation.chat_state as { is_achrived?: boolean } | undefined)
        ?.is_achrived,
  );
  const hasUnread = Number(conversation.unread_count ?? 0) > 0;
  const participantCount = getParticipantCount(conversation);
  const showAvatarCount = (isGroup || isBroadcast) && participantCount > 0;
  const showRightUnread = hasUnread;

  const avatarClass = isBroadcast
    ? "bg-[#FEF3C6] text-[#BB4D00]"
    : isGroup
      ? "bg-[#EDE9FE] text-[#7008E7]"
      : "bg-[#F4F4F5] text-[#52525C]";

  const participantBadgeClass = isBroadcast ? "bg-[#FE9A00]" : "bg-[#8E51FF]";

  const closeMenu = () => {
    setIsMenuOpen(false);
    setMenuPosition(null);
  };

  const menuItems = [
    {
      action: "archive" as const,
      label: isArchived ? "Unarchive" : "Archive",
      icon: Archive,
    },
    ...(!isArchived
      ? [
          {
            action: "pin" as const,
            label: conversation.chat_state.is_pinned ? "Unpin" : "Pin",
            icon: PinIcon,
          },
          {
            action: "star" as const,
            label: conversation.chat_state.is_starred ? "Unstar" : "Star",
            icon: Star,
          },
          {
            action: "mute" as const,
            label: isMuted ? "Unmute" : "Mute",
            icon: BellOff,
          },
        ]
      : []),
    {
      action: isBlocked ? ("unblock" as const) : ("block" as const),
      label: isBlocked ? "Unblock" : "Block",
      icon: Ban,
    },
    {
      action: "clear" as const,
      label: "Clear chat",
      icon: XCircle,
    },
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
    event: React.MouseEvent<HTMLButtonElement>,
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
      : Math.min(
          buttonRect.bottom + gap,
          window.innerHeight - menuHeight - 8,
        );

    const left = Math.min(
      Math.max(8, buttonRect.right - menuWidth),
      window.innerWidth - menuWidth - 8,
    );

    setMenuPosition({ top, left });
    setIsMenuOpen(true);
  };

  const handleMenuAction = (
    event: React.MouseEvent<HTMLButtonElement>,
    action: ConversationMenuAction,
  ) => {
    event.stopPropagation();
    closeMenu();
    onMenuAction?.(action, conversation);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(conversation.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(conversation.id);
        }
      }}
      className={`group relative flex w-full cursor-pointer items-center gap-3 border-b border-[#F4F4F5] px-3 py-3 text-left transition md:gap-4 md:py-4 md:pl-4 md:pr-[14px] ${
        isActive ? "bg-[#F4F8FF]" : "bg-white hover:bg-[#F8FAFC]"
      }`}
    >
      {isActive && (
        <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[#0F83FF]" />
      )}

      <div className="relative h-[44px] w-[44px] shrink-0 md:h-[48px] md:w-[48px]">
        {conversation && isPersonal ? (
          conversation.image ? (
            <img
              src={conversation.image}
              alt={conversation.display_name || "NA"}
              className="h-[48px] w-[48px] rounded-full object-cover"
            />
          ) : (
            <div
              className={`flex h-[44px] w-[44px] items-center justify-center rounded-full text-[11px] font-semibold md:h-[48px] md:w-[48px] md:text-[12px] ${avatarClass}`}
            >
              {getInitials(conversation.display_name || "Name")}
            </div>
          )
        ) : conversation.image ? (
          <img
            src={conversation.image}
            alt={conversation.display_name || "NA"}
            className="h-[48px] w-[48px] rounded-full object-cover"
          />
        ) : (
          <div
            className={`flex h-[44px] w-[44px] items-center justify-center rounded-full text-[11px] font-semibold md:h-[48px] md:w-[48px] md:text-[12px] ${avatarClass}`}
          >
            {isBroadcast ? (
              <Megaphone size={20} strokeWidth={1.8} />
            ) : isGroup ? (
              <Users size={21} strokeWidth={1.8} />
            ) : (
              getInitials(conversation.slug)
            )}
          </div>
        )}

        {isPersonal && conversation.is_live && (
          <span className="absolute bottom-[2px] right-[2px] h-[12px] w-[12px] rounded-full border-2 border-white bg-[#00BC7D]" />
        )}

        {showAvatarCount && (
          <span
            className={`absolute -bottom-[2px] -right-[2px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white px-1 text-[9px] font-bold leading-[14px] text-white ${participantBadgeClass}`}
          >
            {participantCount}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          {conversation.chat_state.is_pinned && (
            <Pin
              size={12}
              className="shrink-0 text-[#0F83FF]"
              fill="currentColor"
              strokeWidth={2}
            />
          )}

          {isBroadcast && (
            <div className="text-[#FE9A00]">
              <Megaphone size={13} strokeWidth={2} />
            </div>
          )}

          {isGroup && (
            <div className="text-[#7008E7]">
              <Users size={13} strokeWidth={2} />
            </div>
          )}

          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold leading-[20px] text-[#18181B] md:text-[16px]">
            {conversation.display_name}
          </p>

          <span
            className={`shrink-0 text-[11px] leading-4 transition-opacity ${
              isMenuOpen ? "opacity-0" : ""
            } ${
              hasUnread
                ? "font-semibold text-[#007FFF]"
                : "font-[400] text-[#52525C]"
            }`}
          >
            {formatMessageTime(conversation.last?.created_at)}
          </span>

          <div
            ref={menuRef}
            className={`relative shrink-0 overflow-visible transition-all duration-200 ease-out ${
              isMenuOpen ? "ml-0 w-6" : "w-0 group-hover:ml-0 group-hover:w-6"
            }`}
          >
            <button
              type="button"
              aria-label="Open chat menu"
              onClick={handleMenuButtonClick}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[#64748B] transition-all duration-200 ease-out hover:bg-[#F1F5F9] hover:text-[#18181B] ${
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
        </div>

        <div className="mt-1 flex min-w-0 items-center gap-2">
          <p className="min-w-0 flex-1 truncate text-[13px] font-medium leading-[18px] text-[#3F3F47] md:text-[14px]">
            {isBlocked
              ? "User is blocked"
              : getLastMessagePreview(
                  conversation.last,
                  conversation.chat_type,
                )}
          </p>

          {conversation.chat_state.is_starred && (
            <Star
              size={12}
              className="shrink-0 text-[#F59E0B]"
              fill="currentColor"
              strokeWidth={2}
            />
          )}

          {isMuted && (
            <BellOff
              size={12}
              className="shrink-0 text-[#71717A]"
              strokeWidth={2}
            />
          )}

          {showRightUnread && (
            <span className="flex h-[20px] min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#007FFF] px-1.5 text-[10px] font-semibold leading-[15px] text-white">
              {conversation.unread_count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}