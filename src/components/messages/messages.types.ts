import { MediaMessageType } from "@/lib/api/messages";

export type MessageModule = "agency" | "rental" | "cast" | "crew";

export type ConversationType = "Personal" | "Group" | "Broadcast";

export type ConversationFilter =
"all" 
  | "unread"
  | "groups"
  | "broadcasts"
  | "starred";

export type MessageSender = "me" | "other" | "system";

export type MessageType =
  | "text"
  | "image"
  | "document"
  | "booking"
  | "invoice"
  | "system";

export interface MessageUser {
  id: string;
  name: string;
  avatar?: string;
  initials?: string;
  isOnline?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  type: MediaMessageType;
  content: string;
  createdAt: string;
  senderName?: string;
  fileName?: string;
  fileUrl?: string;
  status?: "sent" | "delivered" | "read";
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

