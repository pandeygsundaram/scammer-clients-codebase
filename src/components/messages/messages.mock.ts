import type {
  ChatLastMessage,
  ChatListItem,
  ChatParticipant,
} from "@/lib/api/messages";
import type {

  MessageUser,
} from "./messages.types";

/**
 * Returns the best available display name for a participant.
 */
function getParticipantName(
  participant?: ChatParticipant,
): string {
  if (!participant) return "";

  const fullName = [
    participant.first_name,
    participant.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return (
    participant.name?.trim() ||
    fullName ||
    participant.username ||
    ""
  );
}

/**
 * For private conversations, returns the participant
 * who is not the currently logged-in user.
 */
function getOtherParticipant(
  participants: ChatParticipant[],
  currentUsername?: string,
): ChatParticipant | undefined {
  if (!participants.length) {
    return undefined;
  }

  if (!currentUsername) {
    return participants[1] ?? participants[0];
  }

  return (
    participants.find(
      (participant) =>
        participant.username !== currentUsername,
    ) ?? participants[0]
  );
}

/**
 * Returns the title shown in the conversation sidebar.
 */
function getConversationName(
  item: ChatListItem,
  currentUsername?: string,
): string {
  if (item.display_name?.trim()) {
    return item.display_name.trim();
  }

  if (item.group_name?.trim()) {
    return item.group_name.trim();
  }

  const otherParticipant = getOtherParticipant(
    item.participants,
    currentUsername,
  );

  return (
    getParticipantName(otherParticipant) ||
    "Unnamed chat"
  );
}

export function getInitials(value: string): string {
  const words = value
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return value.slice(0, 2).toUpperCase();
}

export function formatMessageTime(value?: string): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();

  const isSameDate = (first: Date, second: Date) =>
    first.getDate() === second.getDate() &&
    first.getMonth() === second.getMonth() &&
    first.getFullYear() === second.getFullYear();

  if (isSameDate(date, now)) {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (isSameDate(date, yesterday)) {
    return "Yesterday";
  }

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const startOfMessageDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const diffInDays = Math.floor(
    (startOfToday.getTime() - startOfMessageDate.getTime()) /
      (1000 * 60 * 60 * 24),
  );

  if (diffInDays > 1 && diffInDays < 7) {
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(date);
}
export function getLastMessagePreview(
  last: ChatLastMessage | null,
  chat_type: "Group" | "Broadcast" | "Personal",
): string {
  if (!last) {
    return "No messages yet";
  }

  const senderName =
    typeof last.sender === "string"
      ? last.sender
      : last.sender?.first_name ||
        last.sender?.username ||
        last.sender?.name ||
        "";

  if (last.content?.trim()) {
    if (chat_type === "Personal") {
      return last.content.trim();
    }

    return senderName
      ? `${senderName}: ${last.content.trim()}`
      : last.content.trim();
  }

  switch (last.message_type) {
    case "image":
      return chat_type === "Personal"
        ? "Image"
        : senderName
          ? `${senderName}: Image`
          : "Image";

    case "audio":
      return chat_type === "Personal"
        ? "Audio message"
        : senderName
          ? `${senderName}: Audio message`
          : "Audio message";

    case "file":
    case "document":
      return chat_type === "Personal"
        ? "Document"
        : senderName
          ? `${senderName}: Document`
          : "Document";

    case "offer":
      return chat_type === "Personal"
        ? "Offer shared"
        : senderName
          ? `${senderName}: Offer shared`
          : "Offer shared";

    case "counter_offer":
      return chat_type === "Personal"
        ? "Counter offer shared"
        : senderName
          ? `${senderName}: Counter offer shared`
          : "Counter offer shared";

    default:
      return chat_type === "Personal"
        ? "New message"
        : senderName
          ? `${senderName}: New message`
          : "New message";
  }
}

function mapParticipant(
  participant: ChatParticipant,
): MessageUser {
  const name =
    getParticipantName(participant) ||
    "Unnamed user";

  return {
    id: participant.id,
    name,
    initials: getInitials(name),
    isOnline: false,
  };
}

// export function mapChatListItemToConversation(
//   item: ChatListItem,
//   currentUsername?: string,
// ): Conversation {
//   const name = getConversationName(
//     item,
//     currentUsername,
//   );

//   const isGroupConversation = Boolean(
//     item.group_name || item.display_name,
//   );

//   const otherParticipant = getOtherParticipant(
//     item.participants,
//     currentUsername,
//   );

//   const participants = isGroupConversation
//     ? item.participants.map(mapParticipant)
//     : otherParticipant
//       ? [mapParticipant(otherParticipant)]
//       : [];

//   return {
//     id: String(item.id),
//     roomSlug: item.slug,
//     name,
//     initials: getInitials(name),
//     chat_type: item.chat_type ,
//     lastMessage: getLastMessagePreview(
//       item.last,
//     ),
//     lastMessageAt: formatMessageTime(
//       item.last?.created_at,
//     ),
//     unreadCount: item.unread_count,
//     isStarred: item.chat_state.is_starred,
//     isPinned: item.chat_state.is_pinned,
//     isMuted:item.chat_state.is_muted,
//     isArchived:item.chat_state.is_archived,

//     isOnline: false,
//     participants,
//     messages: [],
//   };
// }