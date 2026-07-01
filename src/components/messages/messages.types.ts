import { MediaMessageType } from "@/lib/api/messages";

export type MessageModule = "agency" | "rental" | "cast" | "crew";

export type ConversationType = "Personal" | "Group" | "Broadcast";

export type ConversationFilter =
  | "all"
  | "unread"
  | "groups"
  | "broadcasts"
  | "starred";

export type MessageSender = "me" | "other" | "system";

export type MessageType =
  | "text"
  | "image"
  | "audio"
  | "file"
  | "document"
  | "booking"
  | "invoice"
  | "system";

export type MessageMenuAction =
  | "reply"
  | "copy"
  | "forward"
  | "pin"
  | "star"
  | "edit";

export interface MessageUser {
  id: string;
  name: string;
  avatar?: string;
  initials?: string;
  isOnline?: boolean;
}

export interface ChatMessageReplyPreview {
  id: string;
  content: string;
  senderName?: string;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  type: "text" | MediaMessageType;
  content: string;
  createdAt: string;
  rawCreatedAt?: string;
  senderName?: string;
  fileName?: string;
  fileUrl?: string;
  status?: "sent" | "delivered" | "read";
  isPinned?: boolean;
  isStarred?: boolean;
  edited?: boolean;
  forwarded?: boolean;
  replyTo?: ChatMessageReplyPreview;
}

// export interface Conversation {
//   id: string;
//   roomSlug: string;
//   name: string;
//   avatar?: string;
//   initials?: string;
//   chat_type: ConversationType;
//   lastMessage: string;
//   lastMessageAt: string;
//   unreadCount: number;
//   isStarred: boolean;
//   isPinned: boolean;
//   isMuted :boolean;
//   isArchived:boolean;
//   isOnline?: boolean;
//   participants: MessageUser[];
//   messages: ChatMessage[];
// }
