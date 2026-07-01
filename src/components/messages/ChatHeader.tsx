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
  Megaphone,
  Pin,
  Search,
  Star,
  Trash2,
  UserPlus,
  Users,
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

function getString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function formatLabel(value: unknown) {
  const text = getString(value);

  if (!text) return "";

  return text
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function getConversationRecord(conversation: ChatListItem) {
  return conversation as unknown as Record<string, unknown>;
}

function getConversationTitle(conversation: ChatListItem) {
  const record = getConversationRecord(conversation);

  return (
    getString(record.display_name) ||
    getString(record.group_name) ||
    getString(record.name) ||
    getString(record.slug) ||
    "Chat"
  );
}

function getImageUrl(conversation: ChatListItem) {
  const record = getConversationRecord(conversation);

  return (
    getString(record.image) ||
    getString(record.profile_image) ||
    getString(record.avatar) ||
    getString(record.photo) ||
    ""
  );
}

function getProductionHouse(
  conversation: ChatListItem,
  selectedMovie: MessageMovie | null,
) {
  const record = getConversationRecord(conversation);
  const movieRecord = selectedMovie as unknown as Record<string, unknown> | null;

  return (
    getString(record.production_house) ||
    getString(record.production_house_name) ||
    getString(record.company_name) ||
    getString(record.created_by_name) ||
    getString(record.created_by) ||
    getString(movieRecord?.production_house) ||
    getString(movieRecord?.production_house_name) ||
    getString(movieRecord?.company_name) ||
    ""
  );
}

function getPersonalSubtitle(conversation: ChatListItem) {
  const record = getConversationRecord(conversation);

  const participants = Array.isArray(record.participants)
    ? (record.participants as Array<Record<string, unknown>>)
    : [];

  const title = getConversationTitle(conversation);

  const matchedParticipant =
    participants.find((participant) => {
      const participantName = [
        getString(participant.first_name),
        getString(participant.last_name),
      ]
        .filter(Boolean)
        .join(" ")
        .trim();

      return (
        getString(participant.name) === title ||
        participantName === title ||
        getString(participant.username) === title
      );
    }) ||
    participants[0] ||
    {};

  const firstPart =
    formatLabel(record.department) ||
    formatLabel(record.role) ||
    formatLabel(record.profession) ||
    formatLabel(matchedParticipant.department) ||
    formatLabel(matchedParticipant.role) ||
    formatLabel(matchedParticipant.profession);

  const secondPart =
    formatLabel(record.sub_department) ||
    formatLabel(record.subdepartment) ||
    formatLabel(record.user_type) ||
    formatLabel(matchedParticipant.sub_department) ||
    formatLabel(matchedParticipant.subdepartment) ||
    formatLabel(matchedParticipant.user_type);

  return [firstPart, secondPart].filter(Boolean).join(" · ");
}

function getGroupSubtitle(
  conversation: ChatListItem,
  selectedMovie: MessageMovie | null,
) {
  const record = getConversationRecord(conversation);
  const participantCount = Array.isArray(conversation.participants)
    ? conversation.participants.length
    : Number(record.member_count || record.members_count || 0);

  const productionHouse = getProductionHouse(conversation, selectedMovie);

  return [
    `${participantCount || 0} Members`,
    productionHouse,
  ]
    .filter(Boolean)
    .join(" · ");
}

function getBroadcastSubtitle(
  conversation: ChatListItem,
  selectedMovie: MessageMovie | null,
) {
  const record = getConversationRecord(conversation);

  const recipientCount =
    Number(record.recipients_count || record.recipient_count || 0) ||
    (Array.isArray(conversation.participants)
      ? conversation.participants.length
      : 0);

  const productionHouse = getProductionHouse(conversation, selectedMovie);

  return [
    `${recipientCount || 0} Recipients`,
    productionHouse,
  ]
    .filter(Boolean)
    .join(" · ");
}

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

  const selectedMovie = selectedMovieId
    ? movies.find((movie) => String(movie.id) === String(selectedMovieId)) ??
      null
    : null;

  const movieSelectValue =
    selectedMovieId && selectedMovie ? String(selectedMovieId) : MOVIE_ALL_VALUE;

  const title = getConversationTitle(conversation);
  const imageUrl = getImageUrl(conversation);

  const isPersonal = conversation.chat_type === "Personal";
  const isGroup = conversation.chat_type === "Group";
  const isBroadcast = conversation.chat_type === "Broadcast";

  const subtitle = isBroadcast
    ? getBroadcastSubtitle(conversation, selectedMovie)
    : isGroup
      ? getGroupSubtitle(conversation, selectedMovie)
      : getPersonalSubtitle(conversation);

  const badgeLabel = isBroadcast ? "Broadcast" : isGroup ? "Group" : "Online";

  const avatarClass = isBroadcast
    ? "bg-[#FF9500] text-white"
    : isGroup
      ? "bg-[#8B3DFF] text-white"
      : "bg-[#007FFF] text-white";

  const badgeClass = isBroadcast
    ? "bg-[#F4ECFF] text-[#7008E7]"
    : isGroup
      ? "bg-[#F4ECFF] text-[#7008E7]"
      : "bg-[#E9FFF4] text-[#00A35B]";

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

  const isGroupOrBroadcast = isGroup || isBroadcast;

  const infoLabel = isGroup
    ? "Group Info"
    : isBroadcast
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
    <header className="relative flex min-h-[67px] shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-3 py-3 md:min-h-[67px] md:px-6">
      <div className="flex min-w-0 items-center gap-3 md:gap-4">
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

        <div
          className={`relative flex h-[42px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-semibold md:h-[42px] md:w-[42px] md:text-[13px] ${avatarClass}`}
        >
          {isPersonal && imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : isGroup ? (
            <Users size={25} strokeWidth={2.2} />
          ) : isBroadcast ? (
            <Megaphone size={27} strokeWidth={2.2} />
          ) : (
            getInitials(title || "Name")
          )}

          {/* <span className="absolute bottom-[3px] right-[2px] h-[10px] w-[10px] rounded-full border-2 border-white bg-[#00C46A] md:h-[12px] md:w-[12px]" /> */}
        </div>

        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <h2 className="truncate text-[16px] font-semibold leading-[21px] text-[#20242B] md:text-[16px] md:leading-[21px]">
              {title}
            </h2>

          {isGroupOrBroadcast &&  <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium leading-[15px] md:text-[15px] ${badgeClass}`}
            >
              {badgeLabel}
            </span>}
          </div>

          {subtitle ? (
            <p className=" truncate text-[12px] font-normal leading-[17px] text-[#52525C] md:text-[12px] md:leading-[17px]">
              {subtitle}
            </p>
          ) : null}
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
              className="flex h-auto w-[150px] items-center justify-between gap-2 rounded-[8px] border border-[#9F9FA9] bg-[#F4F4F5] px-3 py-1 text-left text-[13px] font-medium leading-[20px] text-[#4B4F5C] shadow-sm outline-none transition hover:bg-white focus:border-[#4880FF] focus:ring-2 focus:ring-[#4880FF]/20 max-sm:hidden"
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
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#18181B] transition hover:bg-[#F4F4F5]"
            aria-label="Conversation options"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
          >
            {isMenuOpen ? <X size={20} /> : <Ellipsis size={24} />}
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-11 z-50 w-[208px] overflow-hidden rounded-[16px] border border-[#E2E8F0] bg-white py-2 shadow-[0px_14px_35px_-8px_rgba(15,23,42,0.24)] max-sm:fixed max-sm:right-3 max-sm:top-[70px] max-sm:w-[calc(100vw-120px)]"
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