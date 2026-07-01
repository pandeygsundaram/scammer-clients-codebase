"use client";

import type { ChatListItem } from "@/lib/api/messages";
import type { MessageMovie } from "@/store/useSelectedMovieStore";
import { useRouter } from "next/navigation";
import * as Select from "@radix-ui/react-select";
import type { ConversationMenuAction } from "./hooks/useMessagesController";
import {
  ArrowLeft,
  Ban,
  BellOff,
  ChevronDown,
  Clapperboard,
  Ellipsis,
  Info,
  LogOut,
  Pin,
  Search,
  Star,
  Trash2,
  UserPlus,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState, type ElementType } from "react";
import { getInitials } from "./messages.mock";

type MenuItem = {
  action: ConversationMenuAction;
  label: string;
  icon: ElementType;
  active?: boolean;
  danger?: boolean;
  dividerBefore?: boolean;
};

type ChatHeaderProps = {
  conversation: ChatListItem;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuAction?: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
  movies?: MessageMovie[];
  selectedMovieId?: string | null;
  canSelectMovie?: boolean;
};

const MOVIE_ALL_VALUE = "all-projects";

export function ChatHeader({
  conversation,
  showBackButton = false,
  onBack,
  onMenuAction,
  movies = [],
  selectedMovieId = null,
  canSelectMovie = false,
}: ChatHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  const getHeaderSubtitle = () => {
    if (conversation.chat_type === "Broadcast") {
      return "Broadcast";
    }

    if (conversation.chat_type === "Group") {
      return `${conversation.participants.length} members`;
    }

    return "";
  };

  const selectedMovie = selectedMovieId
    ? movies.find((movie) => String(movie.id) === String(selectedMovieId)) ??
      null
    : null;

  const movieSelectValue =
    selectedMovieId && selectedMovie ? String(selectedMovieId) : MOVIE_ALL_VALUE;

  const handleMovieChange = (movieId: string) => {
    if (!movieId || movieId === MOVIE_ALL_VALUE) {
     router.push("/messages");
     return;
  }

    router.push(`/messages/${encodeURIComponent(movieId)}`);
  };

  const handleMenuAction = async (action: ConversationMenuAction) => {
    setIsMenuOpen(false);
    await onMenuAction?.(action, conversation);
  };

  const isGroupOrBroadcast =
    conversation.chat_type === "Group" ||
    conversation.chat_type === "Broadcast";

  const infoLabel =
    conversation.chat_type === "Group"
      ? "Group Info"
      : conversation.chat_type === "Broadcast"
        ? "BroadCast Info"
        : "Contact info";

  const menuItems: MenuItem[] = [
    {
      action: "info" as const,
      label: infoLabel,
      icon: Info,
    },
    ...(isGroupOrBroadcast && conversation.is_admin
      ? [
          {
            action: "add-member" as const,
            label: "Add member",
            icon: UserPlus,
          },
        ]
      : []),
    {
      action: "search" as const,
      label: "Search",
      icon: Search,
    },
    {
      action: "close" as const,
      label: "Close Chat",
      icon: XCircle,
    },
    {
      action: "star" as const,
      label: conversation.chat_state.is_starred ? "Unstar" : "Star",
      dividerBefore: true,
      icon: Star,
      active: conversation.chat_state.is_starred,
    },
    {
      action: "pin" as const,
      label: conversation.chat_state.is_pinned ? "Unpin" : "Pin",
      icon: Pin,
      active: conversation.chat_state.is_pinned,
    },
    {
      action: "mute" as const,
      label: conversation.chat_state.is_muted ? "Unmute" : "Mute",
      icon: BellOff,
    },
    {
      action: conversation.is_blocked
        ? ("unblock" as const)
        : ("block" as const),
      label: conversation.is_blocked ? "Unblock" : "Block",
      icon: Ban,
      danger: true,
      dividerBefore: true,
    },
    {
      action: "clear" as const,
      label: "Clear Chat",
      icon: Trash2,
      danger: true,
    },
    ...(isGroupOrBroadcast
      ? [
          {
            action: "exit" as const,
            label: "Exit Chat",
            icon: LogOut,
            danger: true,
          },
        ]
      : []),
  ];

  return (
    <header className="relative flex h-[60px] shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-2.5 md:h-[68px] md:px-5">
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        {showBackButton && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#20242B] transition hover:bg-[#F4F5F7] md:hidden"
            aria-label="Back to conversations"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8EEFF] text-[11px] font-semibold text-[#4880FF] md:h-10 md:w-10 md:text-[12px]">
          {getInitials(conversation.display_name || "Name")}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-[13px] font-semibold text-[#20242B] md:text-[14px]">
              {conversation.display_name}
            </h2>

            {conversation.chat_type === "Broadcast" && (
              <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 text-[10px] font-medium text-[#D97706]">
                Broadcast
              </span>
            )}
          </div>

          <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
            {getHeaderSubtitle()}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {canSelectMovie ? (
          <Select.Root
            value={movieSelectValue}
            onValueChange={handleMovieChange}
          >
            <Select.Trigger
              aria-label="Select movie messages"
              className="flex h-auto w-[150px] items-center justify-between gap-2 rounded-[8px] border border-[#9F9FA9] bg-[#F4F4F5] px-3 py-1 text-left text-[13px] font-medium leading-[20px] text-[#4B4F5C] shadow-sm outline-none transition hover:bg-white focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/20 max-sm:min-w-[145px] max-sm:max-w-[155px] max-sm:text-[13px]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Clapperboard
                  size={16}
                  className="shrink-0 text-[#4B4F5C]"
                />

                <Select.Value asChild>
                  <span className="truncate">
                    {selectedMovie?.title || "All Projects"}
                  </span>
                </Select.Value>
              </span>

              <Select.Icon asChild>
                <ChevronDown
                  size={16}
                  className="shrink-0 text-[#4B4F5C]"
                />
              </Select.Icon>
            </Select.Trigger>

            <Select.Portal>
              <Select.Content
                position="popper"
                align="end"
                sideOffset={6}
                avoidCollisions
                className="z-50 max-h-[min(320px,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] min-w-[178px] overflow-hidden rounded-[13px] border border-[#E5E7EB] bg-white p-[6px] shadow-[0_14px_35px_rgba(15,23,42,0.16)]"
              >
                <Select.Viewport className="max-h-[280px] overflow-y-auto">
                  <Select.Item
                    value={MOVIE_ALL_VALUE}
                    className="flex cursor-pointer select-none items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[13px] font-medium text-[#4B4F5C] outline-none transition data-[highlighted]:bg-[#F8FAFC] data-[state=checked]:bg-[#F4F4F5] data-[state=checked]:text-[#20242B]"
                  >
                    <Clapperboard
                      size={16}
                      className="shrink-0 text-[#4B4F5C]"
                    />

                    <Select.ItemText>
                      <span className="truncate">All Projects</span>
                    </Select.ItemText>
                  </Select.Item>

                  {selectedMovieId && !selectedMovie ? (
                    <Select.Item
                      value="loading-movie"
                      disabled
                      className="flex cursor-not-allowed select-none items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[13px] font-medium text-[#9CA3AF] outline-none"
                    >
                      <Clapperboard
                        size={16}
                        className="shrink-0 text-[#9CA3AF]"
                      />

                      <Select.ItemText>
                        <span className="truncate">Loading movie...</span>
                      </Select.ItemText>
                    </Select.Item>
                  ) : null}

                  {movies.map((movie) => (
                    <Select.Item
                      key={movie.id}
                      value={String(movie.id)}
                      className="flex cursor-pointer select-none items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[13px] font-medium text-[#52525C] outline-none transition data-[highlighted]:bg-[#F4F4F5] data-[state=checked]:bg-[#F4F4F5] data-[state=checked]:text-[#20242B]"
                    >
                      <Clapperboard
                        size={16}
                        className="shrink-0 text-[#4B4F5C]"
                      />

                      <Select.ItemText>
                        <span className="truncate">
                          {movie.title || "Untitled movie"}
                        </span>
                      </Select.ItemText>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        ) : null}

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F5F7] text-[#5E6672] transition hover:bg-[#EAECF0] md:rounded-[10px]"
            aria-label="Conversation options"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
          >
            {isMenuOpen ? <X size={17} /> : <Ellipsis size={18} />}
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-11 z-50 w-[208px] overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-white py-2 shadow-[0px_14px_35px_-8px_rgba(15,23,42,0.24)] max-sm:fixed max-sm:right-3 max-sm:top-[58px] max-sm:w-[calc(100vw-250px)]"
            >
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.action}>
                    {item.dividerBefore && (
                      <div className="my-1 h-px bg-[#E2E8F0]" />
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void handleMenuAction(item.action)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] font-medium transition hover:bg-[#F8FAFC] focus:bg-[#F8FAFC] focus:outline-none ${
                        item.danger
                          ? "text-[#DC2626]"
                          : item.active
                            ? "text-[#4880FF]"
                            : "text-[#20242B]"
                      }`}
                    >
                      <Icon
                        size={17}
                        fill={item.active ? "currentColor" : "none"}
                      />
                      <span>{item.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}