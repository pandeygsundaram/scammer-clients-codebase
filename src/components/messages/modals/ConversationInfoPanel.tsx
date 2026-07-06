"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Ban,
  Bell,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Check,
  Crown,
  Edit3,
  ExternalLink,
  FileText,
  ImageIcon,
  Link2,
  List,
  Loader2,
  LogOut,
  Mail,
  Megaphone,
  MoreVertical,
  Phone,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
  CircleMinus,
  Edit,
  Pencil,
  UserRoundCog,
} from "lucide-react";

import apiClient from "@/lib/api-client";
import { messagesAPI } from "@/lib/api/messages";

import type {
  ChatListItem,
  ChatParticipant,
  RoomDetailsResponse,
  RoomPastParticipant,
} from "@/lib/api/messages";

import type {
  ConversationMenuAction,
  RoomMemberMenuAction,
} from "../hooks/useMessagesController";

type ConversationInfoPanelProps = {
  conversation: ChatListItem;
  onClose?: () => void;
   refreshKey?: number;
  onMenuAction?: (
    action: ConversationMenuAction,
    conversation: ChatListItem,
  ) => void | Promise<void>;
  onRoomMemberAction?: (params: {
    conversation: ChatListItem;
    userId: string;
    action: RoomMemberMenuAction;
  }) => void | Promise<void>;
};

type ParticipantLike = ChatParticipant & {
  user_id?: string | number;
  user_name?: string;
  role?: string;
  user_type?: string;
  department?: string | null;
  sub_department?: string | null;
  image?: string | null;
  is_admin?: boolean;
  is_group_admin?: boolean;
};

type SharedMedia = {
  images?: unknown[];
  files?: unknown[];
  docs?: unknown[];
  documents?: unknown[];
  links?: unknown[];
};

type SharedAttachment = {
  id: string;
  type: "image" | "file" | "link";
  url: string;
  name: string;
  extension: string;
  createdAt?: string;
};

type ContactDetails = {
  user_id?: string;
  name?: string | null;
  image?: string | null;
  email?: string | null;
  phone?: string | null;
  user_type: string | null;
};

type ContactDetailsResponseData = {
  contact_details?: ContactDetails;
  shared_media?: SharedMedia;
};

type MessageSearchSender = {
  id?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
};

type MessageSearchResult = {
  id: number | string;
  sender?: MessageSearchSender | null;
  content?: string | null;
  file?: string | null;
  image?: string | null;
  audio?: string | null;
  message_type?: string | null;
  created_at?: string | null;
  room_slug?: string;
  chat_type?: string;
  display_name?: string;
};

type RoomDetailsGroup = NonNullable<RoomDetailsResponse["group"]> & {
  group_image?: string | null;
  movie_id?: string;
  is_admin?: boolean;
  shared_media?: SharedMedia;
};

function getInitials(name?: string | null) {
  if (!name) return "--";

  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function unwrapApiResponse<T = any>(response: any): T {
  return (response?.data?.data ?? response?.data ?? response) as T;
}

function readString(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return "";
}

function readNumber(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];

    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return 0;
}

function getMediaUrl(item: unknown) {
  if (typeof item === "string") return item;

  const record = asRecord(item);

  return readString(record, [
    "url",
    "file",
    "image",
    "file_url",
    "document",
    "document_url",
    "attachment",
    "attachment_url",
  ]);
}

function getFileName(item: unknown, fallback = "Document") {
  if (typeof item === "string") {
    const cleanUrl = item.split("?")[0] ?? item;
    const name = cleanUrl.split("/").pop();
    return name ? decodeURIComponent(name) : fallback;
  }

  const record = asRecord(item);
  const name = readString(record, [
    "name",
    "file_name",
    "filename",
    "original_name",
    "title",
  ]);

  if (name) return name;

  const url = getMediaUrl(item);
  if (url) {
    const cleanUrl = url.split("?")[0] ?? url;
    const urlName = cleanUrl.split("/").pop();
    if (urlName) return decodeURIComponent(urlName);
  }

  return fallback;
}

function getFileExtension(value: string) {
  const cleanValue = value.split("?")[0] ?? value;
  const fileName = cleanValue.split("/").pop() ?? cleanValue;
  const extension = fileName.includes(".") ? fileName.split(".").pop() : "";

  return extension ? extension.toUpperCase() : "FILE";
}

function getAttachmentCreatedAt(item: unknown) {
  if (typeof item === "string") return "";

  const record = asRecord(item);

  return readString(record, ["created_at", "createdAt", "timestamp", "date"]);
}

function getLinkLabel(item: unknown, fallback = "Link") {
  if (typeof item === "string") {
    try {
      return new URL(item).hostname.replace(/^www\./, "");
    } catch {
      return item;
    }
  }

  const record = asRecord(item);
  const label = readString(record, ["title", "name", "label", "description"]);

  if (label) return label;

  const url = getMediaUrl(item);

  if (url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  return fallback;
}

function formatMediaMonth(value?: string) {
  if (!value) return "Earlier";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Earlier";

  const now = new Date();
  const isThisMonth =
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isThisMonth) return "This month";

  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  }).format(date);
}

function groupAttachmentsByMonth(attachments: SharedAttachment[]) {
  return attachments.reduce(
    (groups, attachment) => {
      const label = formatMediaMonth(attachment.createdAt);

      if (!groups[label]) {
        groups[label] = [];
      }

      groups[label].push(attachment);

      return groups;
    },
    {} as Record<string, SharedAttachment[]>,
  );
}

function buildSharedAttachments({
  images,
  files,
  links,
}: {
  images: unknown[];
  files: unknown[];
  links: unknown[];
}): SharedAttachment[] {
  const imageItems = images
    .map((item, index) => {
      const url = getMediaUrl(item);
      if (!url) return null;

      const name = getFileName(item, `Image ${index + 1}`);

      return {
        id: `image-${url}-${index}`,
        type: "image" as const,
        url,
        name,
        extension: getFileExtension(name || url),
        createdAt: getAttachmentCreatedAt(item),
      };
    })
    .filter(Boolean) as SharedAttachment[];

  const fileItems = files
    .map((item, index) => {
      const url = getMediaUrl(item);
      if (!url) return null;

      const name = getFileName(item, `Document ${index + 1}`);

      return {
        id: `file-${url}-${index}`,
        type: "file" as const,
        url,
        name,
        extension: getFileExtension(name || url),
        createdAt: getAttachmentCreatedAt(item),
      };
    })
    .filter(Boolean) as SharedAttachment[];

  const linkItems = links
    .map((item, index) => {
      const url = getMediaUrl(item);
      if (!url) return null;

      return {
        id: `link-${url}-${index}`,
        type: "link" as const,
        url,
        name: getLinkLabel(item, `Link ${index + 1}`),
        extension: "LINK",
        createdAt: getAttachmentCreatedAt(item),
      };
    })
    .filter(Boolean) as SharedAttachment[];

  return [...imageItems, ...fileItems, ...linkItems];
}

function getParticipantName(participant: ParticipantLike) {
  const fullName = `${participant.first_name ?? ""} ${
    participant.last_name ?? ""
  }`.trim();

  return (
    participant.name ||
    fullName ||
    participant.user_name ||
    participant.username ||
    "Unknown User"
  );
}

function getParticipantId(participant: ParticipantLike) {
  return String(
    participant.id ?? participant.user_id ?? getParticipantName(participant),
  );
}

function getParticipantRole(participant: ParticipantLike) {
  return (
    participant.department ||
    participant.sub_department ||
    participant.role ||
    participant.user_type ||
    ""
  );
}

function getPastParticipantId(participant: RoomPastParticipant, index: number) {
  const record = asRecord(participant);

  return readString(record, ["id", "user_id"]) || `past-member-${index}`;
}

function getPastParticipantName(participant: RoomPastParticipant) {
  const record = asRecord(participant);

  return (
    readString(record, [
      "user_name",
      "name",
      "first_name",
      "username",
      "display_name",
    ]) || "Unknown member"
  );
}

function getPastParticipantRole(participant: RoomPastParticipant) {
  const record = asRecord(participant);

  return readString(record, [
    "department",
    "sub_department",
    "role",
    "user_type",
    "reason",
  ]);
}

function getPastParticipantImage(participant: RoomPastParticipant) {
  const record = asRecord(participant);

  return readString(record, ["image", "profile_image", "avatar"]);
}

function formatMemberChangeReason(participant: RoomPastParticipant) {
  const record = asRecord(participant);
  const reason = readString(record, ["reason"]);

  if (!reason) return "Updated";

  return reason
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatCreatedAt(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getRoomGroup(roomDetails: RoomDetailsResponse | null) {
  return (roomDetails?.group ?? null) as RoomDetailsGroup | null;
}

function getConversationTitle(
  conversation: ChatListItem,
  roomDetails: RoomDetailsResponse | null,
  contactDetails: ContactDetails | null,
) {
  const roomGroup = getRoomGroup(roomDetails);

  return (
    roomGroup?.group_name ||
    contactDetails?.name ||
    conversation.display_name ||
    conversation.group_name ||
    conversation.slug ||
    "Conversation"
  );
}

function getSubtitle(conversation: ChatListItem) {
  const raw = asRecord(conversation);

  return readString(raw, [
    "company_name",
    "production_house",
    "business_name",
    "department",
    "username",
    "email",
  ]);
}

function getBadgeClass(conversation: ChatListItem) {
  // if (conversation.chat_type === "Broadcast") {
  //   return "bg-[#FFF4D6] text-[#D97706]";
  // }

  // if (conversation.chat_type === "Group") {
  //   return "bg-[#EDE9FE] text-[#7008E7]";
  // }

  return "bg-[#007FFF14] text-[#007FFF] border border-[#007FFF33] mt-1";
}

function formatSearchResultTime(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatSearchResultDay(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const diffDays = Math.round(
    (today.getTime() - messageDay.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 0) return "";
  if (diffDays === 1) return "Yesterday";

  if (diffDays > 1 && diffDays < 7) {
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  }).format(date);
}

function getMessageSearchPreview(result: MessageSearchResult) {
  const content = result.content?.trim();

  if (content) return content;

  if (result.image) return "Photo";
  if (result.audio) return "Audio";
  if (result.file) return "Document";

  return result.message_type || "Message";
}

function highlightSearchText(text: string, search: string) {
  const query = search.trim();

  if (!query) return text;

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));

  return parts.map((part, index) => {
    if (part.toLowerCase() === query.toLowerCase()) {
      return (
        <mark
          key={`${part}-${index}`}
          className="bg-transparent font-semibold text-[#00A884]"
        >
          {part}
        </mark>
      );
    }

    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

export function ConversationInfoPanel({
  conversation,
  onClose,
  onMenuAction,
    refreshKey = 0,
  onRoomMemberAction,
}: ConversationInfoPanelProps) {
  const [roomDetails, setRoomDetails] = useState<RoomDetailsResponse | null>(
    null,
  );
  const [contactInfo, setContactInfo] =
    useState<ContactDetailsResponseData | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [isUpdatingRoom, setIsUpdatingRoom] = useState(false);
  const [roomUpdateError, setRoomUpdateError] = useState("");

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");

  const [memberSearch, setMemberSearch] = useState("");
  const [isMembersPanelOpen, setIsMembersPanelOpen] = useState(false);

  const [isShowingMemberChanges, setIsShowingMemberChanges] = useState(false);
  const [isMediaPanelOpen, setIsMediaPanelOpen] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<
    "media" | "docs" | "links"
  >("media");
  const [isFullMediaOpen, setIsFullMediaOpen] = useState(false);
  const [openMemberMenuId, setOpenMemberMenuId] = useState<string | null>(null);
  const [participantToRemove, setParticipantToRemove] = useState<{
    userId: string;
    name: string;
  } | null>(null);

    const memberMenuRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [isMessageSearchOpen, setIsMessageSearchOpen] = useState(false);
  const [messageSearchValue, setMessageSearchValue] = useState("");
  const [messageSearchResults, setMessageSearchResults] = useState<
    MessageSearchResult[]
  >([]);
  const [messageSearchCount, setMessageSearchCount] = useState(0);
  const [isMessageSearchLoading, setIsMessageSearchLoading] = useState(false);
  const [messageSearchError, setMessageSearchError] = useState("");
  const rawConversation = asRecord(conversation);

  const isPersonal = conversation.chat_type === "Personal";
  const isBlocked = Boolean(conversation.is_blocked);
  const isGroup = conversation.chat_type === "Group";
  const isBroadcast = conversation.chat_type === "Broadcast";
  const isGroupOrBroadcast = isGroup || isBroadcast;

  const roomGroup = getRoomGroup(roomDetails);
  const contactDetails = contactInfo?.contact_details ?? null;

  const title = getConversationTitle(conversation, roomDetails, contactDetails);
  const subtitle = getSubtitle(conversation);

  const participants = useMemo<ParticipantLike[]>(() => {
    const roomParticipants = roomGroup?.participants;

    if (Array.isArray(roomParticipants) && roomParticipants.length > 0) {
      return roomParticipants as ParticipantLike[];
    }

    return Array.isArray(conversation.participants)
      ? (conversation.participants as ParticipantLike[])
      : [];
  }, [conversation.participants, roomGroup?.participants]);

  const visibleParticipants = useMemo(() => participants.slice(0, 7), [participants]);

  const filteredParticipants = useMemo(() => {
    const search = memberSearch.trim().toLowerCase();

    if (!search) return participants;

    return participants.filter((participant) => {
      const memberName = getParticipantName(participant).toLowerCase();
      const role = getParticipantRole(participant).toLowerCase();
      const username = String(participant.username ?? "").toLowerCase();
      const userType = String(participant.user_type ?? "").toLowerCase();
      const department = String(participant.department ?? "").toLowerCase();

      return (
        memberName.includes(search) ||
        role.includes(search) ||
        username.includes(search) ||
        userType.includes(search) ||
        department.includes(search)
      );
    });
  }, [memberSearch, participants]);
  const pastParticipants = useMemo<RoomPastParticipant[]>(() => {
    const past = roomGroup?.past_participants;

    return Array.isArray(past) ? past : [];
  }, [roomGroup?.past_participants]);

  const canManageRoom = Boolean(isGroupOrBroadcast && roomGroup?.is_admin);

  const sharedMedia = isPersonal
    ? contactInfo?.shared_media
    : roomGroup?.shared_media;

  const mediaImages = Array.isArray(sharedMedia?.images)
    ? sharedMedia.images
    : [];
  const mediaFiles = [
    ...(Array.isArray(sharedMedia?.files) ? sharedMedia.files : []),
    ...(Array.isArray(sharedMedia?.docs) ? sharedMedia.docs : []),
    ...(Array.isArray(sharedMedia?.documents) ? sharedMedia.documents : []),
  ];

  const mediaLinks = Array.isArray(sharedMedia?.links) ? sharedMedia.links : [];

  const sharedAttachments = buildSharedAttachments({
    images: mediaImages,
    files: mediaFiles,
    links: mediaLinks,
  });

  const mediaAttachments = sharedAttachments.filter(
    (attachment) => attachment.type === "image",
  );

  const documentAttachments = sharedAttachments.filter(
    (attachment) => attachment.type === "file",
  );

  const linkAttachments = sharedAttachments.filter(
    (attachment) => attachment.type === "link",
  );

  const visibleAttachments = sharedAttachments.slice(0, 4);

  const activeTabAttachments =
    activeMediaTab === "media"
      ? mediaAttachments
      : activeMediaTab === "docs"
        ? documentAttachments
        : linkAttachments;

  const panelAttachments =
    activeMediaTab === "media"
      ? activeTabAttachments.slice(0, 20)
      : activeTabAttachments;

  const groupedActiveAttachments = groupAttachmentsByMonth(panelAttachments);

  const mediaCount =
    sharedAttachments.length ||
    readNumber(rawConversation, [
      "media_count",
      "media_links_docs_count",
      "attachments_count",
      "files_count",
    ]);

  const createdBy =
    roomGroup?.created_by ||
    readString(rawConversation, [
      "created_by_name",
      "created_by",
      "creator_name",
    ]);

  const createdAt = formatCreatedAt(
    readString(rawConversation, ["created_at"]),
  );

  const avatarImage =
    contactDetails?.image ||
    roomGroup?.group_image ||
    readString(rawConversation, ["image", "group_image", "profile_image"]);

  const badgeLabel = isGroup
    ? participants.length > 0
      ? `Group  ${participants.length} Members`
      : "Group"
    : isBroadcast
      ? participants.length > 0
        ? `Broadcast  ${participants.length} Recipients`
        : "Broadcast"
      : contactDetails?.user_type || "Contact";

  const loadConversationInfo = useCallback(async () => {
    if (!conversation.slug) return;

    setIsDetailsLoading(true);

    try {
      if (isPersonal) {
        const response = await apiClient.get(
          `/api/chat-rooms/contact-details/${conversation.slug}/`,
        );

        const data = unwrapApiResponse<ContactDetailsResponseData>(response);
        setContactInfo(data);
        setRoomDetails(null);
        return;
      }

      if (isGroupOrBroadcast) {
        const details = await messagesAPI.getRoomDetails(conversation.slug);
        setRoomDetails(details);
        setContactInfo(null);
        return;
      }

      setRoomDetails(null);
      setContactInfo(null);
    } catch (error) {
      console.error("Unable to load conversation info:", error);
      setRoomDetails(null);
      setContactInfo(null);
    } finally {
      setIsDetailsLoading(false);
    }
   }, [conversation.slug, isGroupOrBroadcast, isPersonal, refreshKey]);

  useEffect(() => {
    void loadConversationInfo();
  }, [loadConversationInfo]);

  useEffect(() => {
    setDraftName(title);
  }, [title]);

  useEffect(() => {
    if (!openMemberMenuId) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!memberMenuRef.current?.contains(event.target as Node)) {
        setOpenMemberMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMemberMenuId]);

  const handleAction = async (action: ConversationMenuAction) => {
    await onMenuAction?.(action, conversation);
  };

  const updateGroupOrBroadcast = async ({
    groupName,
    groupImage,
    addParticipantIds,
    removeParticipantIds,
  }: {
    groupName?: string;
    groupImage?: File;
    addParticipantIds?: string[];
    removeParticipantIds?: string[];
  }) => {
    if (!conversation.slug || !canManageRoom) return false;

    const formData = new FormData();

    formData.append("slug", conversation.slug);

    if (groupName?.trim()) {
      formData.append("group_name", groupName.trim());

      if (isBroadcast) {
        formData.append("name", groupName.trim());
      }
    }

    if (groupImage) {
      formData.append("group_image", groupImage);
    }

    addParticipantIds?.forEach((userId, index) => {
      formData.append(`add_participants[${index}]`, userId);
    });

    removeParticipantIds?.forEach((userId, index) => {
      formData.append(`remove_participants[${index}]`, userId);
    });

    setIsUpdatingRoom(true);
    setRoomUpdateError("");

    try {
      const response = await apiClient.patch(
        "/api/chat-rooms/chat-update/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      const updatedData = unwrapApiResponse<RoomDetailsResponse>(response);

      if (updatedData?.group) {
        setRoomDetails(updatedData);
      } else {
        await loadConversationInfo();
      }

      setRoomUpdateError("");
      return true;
    } catch (error) {
      console.error("Unable to update chat room:", error);
      setRoomUpdateError("Unable to save changes. Please try again.");
      return false;
    } finally {
      setIsUpdatingRoom(false);
    }
  };

  const handleSaveName = async () => {
    const nextName = draftName.trim();

    if (!nextName || nextName === title) {
      setIsEditingName(false);
      setDraftName(title);
      return;
    }

    const wasUpdated = await updateGroupOrBroadcast({
      groupName: nextName,
    });

    if (wasUpdated) {
      setIsEditingName(false);
    }
  };

  const handleGroupImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    await updateGroupOrBroadcast({
      groupImage: file,
    });

    event.target.value = "";
  };

  const handleRequestRemoveParticipant = (userId: string, name: string) => {
    setParticipantToRemove({
      userId,
      name: name || (isBroadcast ? "this recipient" : "this member"),
    });
    setOpenMemberMenuId(null);
  };

  const handleCancelRemoveParticipant = () => {
    if (isUpdatingRoom) return;

    setParticipantToRemove(null);
  };

  const handleConfirmRemoveParticipant = async () => {
    if (!participantToRemove) return;

    const wasUpdated = await updateGroupOrBroadcast({
      removeParticipantIds: [participantToRemove.userId],
    });

    if (wasUpdated) {
      setParticipantToRemove(null);
      setOpenMemberMenuId(null);
    }
  };

  const handleMemberAdminAction = async (
    userId: string,
    action: RoomMemberMenuAction,
  ) => {
    await onRoomMemberAction?.({
      conversation,
      userId,
      action,
    });

    setOpenMemberMenuId(null);
    await loadConversationInfo();
  };

  const handleCloseMessageSearch = useCallback(() => {
    setIsMessageSearchOpen(false);
    setMessageSearchValue("");
    setMessageSearchResults([]);
    setMessageSearchCount(0);
    setMessageSearchError("");
  }, []);

  const handleMessageSearch = useCallback(
    async (searchValue: string) => {
      const search = searchValue.trim();

      if (!search || !conversation.slug) {
        setMessageSearchResults([]);
        setMessageSearchCount(0);
        setMessageSearchError("");
        return;
      }

      setIsMessageSearchLoading(true);
      setMessageSearchError("");

      try {
        const response = await apiClient.get(
          "/api/chat-rooms/message-search/",
          {
            params: {
              search,
              room: conversation.slug,
            },
          },
        );


        const data = unwrapApiResponse<{
          count?: number;
          total_count?: number;
          results?: MessageSearchResult[];
        }>(response);

        const results = Array.isArray(data?.results) ? data.results : [];

        setMessageSearchResults(results);
        setMessageSearchCount(data?.total_count ?? data?.count ?? results.length);
      } catch (error) {
        console.error("Unable to search messages:", error);
        setMessageSearchResults([]);
        setMessageSearchCount(0);
        setMessageSearchError("Unable to search messages. Please try again.");
      } finally {
        setIsMessageSearchLoading(false);
      }
    },
    [conversation.slug],
  );

  useEffect(() => {
    if (!isMessageSearchOpen) return;

    const search = messageSearchValue.trim();

    if (!search) {
      setMessageSearchResults([]);
      setMessageSearchCount(0);
      setMessageSearchError("");
      setIsMessageSearchLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void handleMessageSearch(search);
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [handleMessageSearch, isMessageSearchOpen, messageSearchValue]);

  return (
    <div className="fixed inset-0 z-50 flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden bg-white md:relative md:inset-auto md:z-auto md:h-full md:w-[420px] md:border-l md:border-[#E5E7EB]">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-[#52525C] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
        aria-label="Close info panel"
      >
        <X size={19} />
      </button>

      <div className="min-h-0 flex-1 overflow-y-auto ">
        <div className="border-b flex flex-col gap-[8px] border-[#E5E7EB] bg-gradient-to-b from-[#F7FBFF] to-white px-6 pb-6 pt-6 text-center">
          <div className="relative mx-auto h-[68px] w-[68px] md:h-[74px] md:w-[74px]">
            {avatarImage ? (
              <img
                src={avatarImage}
                alt={title}
                className="h-[68px] w-[68px] rounded-full object-cover md:h-[74px] md:w-[74px]"
              />
            ) : (
              <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#007FFF] text-[17px] font-bold text-white md:h-[74px] md:w-[74px] md:text-[18px]">
                {isBroadcast ? (
                  <Megaphone size={30} strokeWidth={1.8} />
                ) : isGroup ? (
                  <Users size={31} strokeWidth={1.8} />
                ) : (
                  getInitials(title)
                )}
              </div>
            )}

            {canManageRoom && (
              <>
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={isUpdatingRoom}
                  className="absolute bottom-0 -right-4 flex h-7 w-7 items-center justify-center rounded-full   text-black  transition  disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label="Update image"
                >
                  {isUpdatingRoom ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Pencil size={14} />
                  )}
                </button>

                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleGroupImageChange}
                />
              </>
            )}
          </div>

          <div className="flex justify-center ">
            <span
              className={`rounded-[8px] px-2.5 py-0.5 text-[12px] font-semibold ${getBadgeClass(
                conversation,
              )}`}
            >
              {badgeLabel}
            </span>
          </div>

          <div className="">
            {isEditingName && canManageRoom ? (
              <div className="mx-auto flex max-w-[300px] items-center gap-2">
                <input
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  className="min-w-0 flex-1 rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-2 text-center text-[14px] font-semibold text-[#18181B] outline-none focus:border-[#0F83FF]"
                  autoFocus
                />

                <button
                  type="button"
                  onClick={() => void handleSaveName()}
                  disabled={isUpdatingRoom}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#16A34A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isUpdatingRoom ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDraftName(title);
                    setIsEditingName(false);
                  }}
                  disabled={isUpdatingRoom}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[#52525C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <h2 className="max-w-[250px] truncate text-[17px] font-bold leading-5 text-[#18181B] md:max-w-[290px] md:text-[18px]">
                  {title}
                </h2>

                {canManageRoom && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(title);
                      setIsEditingName(true);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#52525C] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                    aria-label="Edit name"
                  >
                    <Pencil size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          {subtitle && (
            <p className=" text-[12px] font-normal text-[#52525C]">
              {subtitle}
            </p>
          )}

          {isDetailsLoading && (
            <p className=" text-[11px] text-[#71717A]">Loading details...</p>
          )}

          {roomUpdateError && (
            <p
              role="alert"
              className="mx-auto max-w-[300px] rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
            >
              {roomUpdateError}
            </p>
          )}

          {!isDetailsLoading &&
            isGroupOrBroadcast &&
            roomGroup &&
            !canManageRoom && (
              <p className=" text-[11px] text-[#71717A]">
                Only admin can update name, image and members.
              </p>
            )}

          <div className="flex items-center justify-center gap-3 ">
            {isGroupOrBroadcast && conversation.is_admin && (
              <button
                type="button"
                onClick={() => void handleAction("add-member")}
                className="flex flex-col items-center gap-1 text-[#18181B]"
              >
                <span className="flex h-12 w-[60px] items-center justify-center rounded-full bg-[#C2BDB826] transition hover:bg-[#E5E7EB]">
                  <UserPlus size={24} />
                </span>
                <span className="text-[11px] font-medium">Add</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMessageSearchValue("");
                setMessageSearchResults([]);
                setMessageSearchCount(0);
                setMessageSearchError("");
                setIsMessageSearchOpen(true);
              }}
              className="flex flex-col items-center gap-1 text-[#18181B]"
            >
              <span className="flex h-12 w-[60px] items-center justify-center rounded-full bg-[#C2BDB826] transition hover:bg-[#E5E7EB]">
                <Search size={24} />
              </span>
              <span className="text-[11px] font-medium">Search</span>
            </button>
          </div>
        </div>

        {/* {isPersonal && (
          <div className="border-b border-[#E5E7EB] px-5 py-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
              Contact
            </p>

            <div className="space-y-2">
              {/* {(contactDetails?.email ||
                readString(rawConversation, ["email", "contact_email"])) && (
                <div className="flex items-center gap-3 rounded-[10px] bg-[#F8FAFC] px-3 py-2.5">
                  <Mail size={16} className="text-[#64748B]" />
                  <span className="truncate text-[13px] text-[#18181B]">
                    {contactDetails?.email ||
                      readString(rawConversation, ["email", "contact_email"])}
                  </span>
                </div>
              )}

              {(contactDetails?.phone ||
                readString(rawConversation, ["phone", "mobile", "contact"])) && (
                <div className="flex items-center gap-3 rounded-[10px] bg-[#F8FAFC] px-3 py-2.5">
                  <Phone size={16} className="text-[#64748B]" />
                  <span className="truncate text-[13px] text-[#18181B]">
                    {contactDetails?.phone ||
                      readString(rawConversation, ["phone", "mobile", "contact"])}
                  </span>
                </div>
              )} 

              {subtitle && (
                <div className="flex items-center gap-3 rounded-[10px] bg-[#F8FAFC] px-3 py-2.5">
                  <Building2 size={16} className="text-[#64748B]" />
                  <span className="truncate text-[13px] text-[#18181B]">
                    {subtitle}
                  </span>
                </div>
              )}
            </div>
          </div>
        )} */}

        <div className="border-b border-[#E5E7EB] px-5 py-4">
          <button
            type="button"
            onClick={() => setIsMediaPanelOpen(true)}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-3 text-[16px] font-medium text-[#0A0A0A]">
              <ImageIcon size={18} className="text-[#00000099]" />
              Media, links and docs
            </span>

            <span className="text-[16px] font-medium text-[#00000099]">
              {mediaCount}
            </span>
          </button>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {visibleAttachments.map((attachment) => (
              <button
                key={attachment.id}
                type="button"
                onClick={() => setIsMediaPanelOpen(true)}
                className="group relative aspect-square overflow-hidden rounded-[8px] bg-[#F4F4F5] text-left transition hover:opacity-90"
                title={attachment.name}
              >
                {attachment.type === "image" ? (
                  <img
                    src={attachment.url}
                    alt={attachment.name || "Shared media"}
                    className="h-full w-full object-cover"
                  />
                ) : attachment.type === "file" ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 border border-[#E5E7EB] bg-[#FAFAFA] px-1 text-center">
                    <FileText size={22} className="text-[#52525C]" />
                    <span className="max-w-full truncate text-[9px] font-semibold uppercase text-[#71717A]">
                      {attachment.extension}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 border border-[#E5E7EB] bg-[#FAFAFA] px-1 text-center">
                    <Link2 size={22} className="text-[#52525C]" />
                    <span className="line-clamp-2 max-w-full break-all text-[9px] font-medium leading-[11px] text-[#18181B]">
                      {attachment.name}
                    </span>
                  </div>
                )}
              </button>
            ))}

            {sharedAttachments.length === 0 &&
              [0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="aspect-square rounded-[8px] bg-[#F4F4F5]"
                />
              ))}
          </div>
        </div>

{isGroupOrBroadcast && (
          <div className="border-b border-[#E5E7EB] px-5 py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0F83FF]">
                {participants.length} {isBroadcast ? "Recipients" : "Members"}
              </p>

              {participants.length > 7 && (
                <button
                  type="button"
                  onClick={() => {
                    setMemberSearch("");
                    setIsMembersPanelOpen(true);
                  }}
                  className="text-[12px] font-semibold text-[#0F83FF] transition hover:text-[#006FD6]"
                >
                  View all ({participants.length - 7} more)
                </button>
              )}
            </div>

            {canManageRoom && (
              <button
                type="button"
                onClick={() => void handleAction("add-member")}
                className="mb-3 flex w-full items-center justify-between rounded-[12px] border border-[#F4F4F5] bg-white px-3 py-2.5 text-left transition hover:bg-[#F8FAFC]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3E8FF] text-[#7008E7]">
                    <UserPlus size={17} />
                  </span>

                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-[#18181B]">
                      Add Member
                    </span>
                    <span className="block truncate text-[11px] text-[#71717A]">
                      Search for New talents
                    </span>
                  </span>
                </span>

                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3E8FF] text-[#7008E7]">
                  <Plus size={15} />
                </span>
              </button>
            )}

            <div className="space-y-2">
              {visibleParticipants.map((participant) => {
                const memberId = getParticipantId(participant);
                const memberName = getParticipantName(participant);
                const role = getParticipantRole(participant);
                const isAdmin = Boolean(
                  participant.is_admin || participant.is_group_admin,
                );

                return (
                  <div
                    key={memberId}
                    className="relative flex items-center gap-3 rounded-[12px] border border-[#F4F4F5] bg-white px-3 py-2.5"
                  >
                    {participant.image ? (
                      <img
                        src={participant.image}
                        alt={memberName}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#52525C]">
                        {getInitials(memberName)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className={`flex min-w-0 items-center ${isAdmin ? "justify-between" : ""} gap-2`}>
                        <p className="truncate text-[13px] leading-[16px] font-bold text-[#18181B]">
                          {memberName}
                        </p>

                        {isAdmin && (
                          <span
                            className={`shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] leading-[15px] font-bold uppercase ${
                              isBroadcast
                                ? "bg-[#FFF7ED] text-[#EA580C]"
                                : "bg-[#F0FDF4] text-[#16A34A]"
                            }`}
                          >
                            {isBroadcast ? "Broadcast Admin" : "Group Admin"}
                          </span>
                        )}

                        {!isAdmin && role && (
                          <span className="shrink-0 rounded-[4px] bg-[#EFF6FF] px-1.5 py-0.5 text-[8px] font-semibold text-[#2563EB]">
                            {role}
                          </span>
                        )}
                      </div>

                      {role && (
                        <p className="pt-0.5 truncate text-[11px] text-[#71717A]">
                          {role}
                        </p>
                      )}
                    </div>

                    {canManageRoom && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMemberMenuId((current) =>
                            current === memberId ? null : memberId,
                          )
                        }
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#52525C] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                      >
                        <MoreVertical size={17} />
                      </button>
                    )}

                    {openMemberMenuId === memberId && canManageRoom && (
                      <div
                        ref={memberMenuRef}
                        className="absolute right-3 top-11 z-50 w-[205px] overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white py-2 shadow-[0px_12px_28px_rgba(15,23,42,0.16)] max-sm:fixed max-sm:right-3 max-sm:top-[56px] max-sm:w-[calc(100vw-24px)]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            void handleMemberAdminAction(
                              memberId,
                              isAdmin ? "remove_admin" : "make_admin",
                            )
                          }
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[12px] font-medium text-[#52525C] hover:bg-[#F8FAFC]"
                        >
                          <UserRoundCog size={15} className="text-[#52525C]" />
                          {isAdmin ? "Remove Admin" : "Make Admin"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRequestRemoveParticipant(memberId, memberName)}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[12px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                        >
                          <UserMinus size={15} />
                          {isBroadcast
                            ? "Remove from Broadcast"
                            : "Remove from Group"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {participants.length === 0 && (
              <p className="rounded-[10px] bg-[#F8FAFC] px-3 py-4 text-center text-[12px] text-[#71717A]">
                No members found.
              </p>
            )}

            {participants.length > 7 && (
              <button
                type="button"
                onClick={() => {
                  setMemberSearch("");
                  setIsMembersPanelOpen(true);
                }}
                className="mt-3 flex w-full items-center justify-center rounded-[10px] px-3 py-2.5 text-[13px] font-semibold text-[#0F83FF] transition hover:bg-[#F8FAFC]"
              >
                View all ({participants.length - 7} more)
              </button>
            )}
          </div>
        )}

        {isGroupOrBroadcast && (
          <div className="border-b border-[#E5E7EB] px-5 py-2">
            <button
              type="button"
              onClick={() => setIsShowingMemberChanges(true)}
              className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2.5 text-left text-[16px] font-[400] text-[#18181B] transition hover:bg-[#F8FAFC]"
            >
              <List size={18} className="text-[#71717A]" />
              View member changes
            </button>
          </div>
        )}

        <div className="border-b border-[#E5E7EB] px-5 py-2 ">
          
            <button
              type="button"
              onClick={() => void handleAction("mute")}
              className="flex w-full items-center justify-between rounded-[10px] px-1 py-2 text-left transition hover:bg-[#F8FAFC]"
            >
              <span className="flex items-center gap-3 text-[16px] font-[400] text-[#18181B]">
                <Bell size={17} className="text-[#18181B]" />
                Mute notifications
              </span>

              <span
                className={`flex h-[18px] w-[34px] items-center rounded-full p-[2px] transition ${
                  conversation.chat_state?.is_muted
                    ? "bg-[#0F83FF]"
                    : "bg-[#D4D4D8]"
                }`}
              >
                <span
                  className={`h-[14px] w-[14px] rounded-full bg-white transition ${
                    conversation.chat_state?.is_muted
                      ? "translate-x-4"
                      : "translate-x-0"
                  }`}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleAction("star")}
              className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2 text-left text-[16px] font-[400] text-[#18181B] transition hover:bg-[#F8FAFC]"
            >
              <Star
                size={17}
                className="text-[#18181B]"
                fill={
                  conversation.chat_state?.is_starred ? "currentColor" : "none"
                }
              />
              Starred messages
            </button>

            <button
              type="button"
              onClick={() => void handleAction("pin")}
              className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2 text-left text-[16px] font-[400] text-[#18181B] transition hover:bg-[#F8FAFC]"
            >
              <Pin
                size={17}
                className="text-[#18181B]"
                fill={
                  conversation.chat_state?.is_pinned ? "currentColor" : "none"
                }
              />
              Pin messages
            </button>
          
        </div>

        

        <div className="px-4 py-2">
          <div className="">
            <button
              type="button"
              onClick={() => void handleAction("clear")}
              className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2 text-left text-[16px] font-medium text-[#E11D48] transition hover:bg-[#FFF1F2]"
            >
              <CircleMinus  size={17} />
              Clear chat
            </button>

            {isPersonal && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    void handleAction(isBlocked ? "unblock" : "block")
                  }
                  className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2 text-left text-[16px] font-medium text-[#E11D48] transition hover:bg-[#FFF1F2]"
                >
                  <Ban size={17} />
                  {isBlocked ? "Unblock" : `Block ${title}`}
                </button>

                {/* <button
                  type="button"
                  onClick={() => void handleAction("delete")}
                  className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2.5 text-left text-[13px] font-medium text-[#E11D48] transition hover:bg-[#FFF1F2]"
                >
                  <Trash2 size={17} />
                  Delete chat
                </button> */}
              </>
            )}

            {isGroupOrBroadcast && (
              <button
                type="button"
                onClick={() => void handleAction("exit")}
                className="flex w-full items-center gap-3 rounded-[10px] px-1 py-2.5 text-left text-[16px] font-medium text-[#E11D48] transition hover:bg-[#FFF1F2]"
              >
                <LogOut size={17} />
                {isBroadcast ? "Exit Broadcast" : "Exit group"}
              </button>
            )}
          </div>

          {(createdBy || createdAt) && (
            <p className="pt-5 text-[11px] text-[#71717A]">
              Created by {createdBy || "you"}
              {createdAt ? `, on ${createdAt}` : ""}
            </p>
          )}
        </div>
        
      </div>

      {isShowingMemberChanges && (
        <div className="absolute inset-0 z-40 flex flex-col bg-white">
          <div className="flex h-[64px] shrink-0 items-center gap-3 px-4">
            <button
              type="button"
              onClick={() => setIsShowingMemberChanges(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#18181B] transition hover:bg-[#F4F4F5]"
              aria-label="Back to conversation info"
            >
              <ArrowLeft size={17} />
            </button>

            <h3 className="text-[20px] font-normal leading-[20px] text-[#0A0A0A]">
              Member changes
            </h3>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 ">
            <p className="mb-2 text-[14px] leading-[20px] text-[#00000099]">
              See updates from the start date like who has left or been removed.
            </p>

            {pastParticipants.length > 0 ? (
              <div className="space-y-2">
                {pastParticipants.map((participant, index) => {
                  const memberId = getPastParticipantId(participant, index);
                  const memberName = getPastParticipantName(participant);
                  const memberRole = getPastParticipantRole(participant);
                  const memberImage = getPastParticipantImage(participant);
                  const changeReason = formatMemberChangeReason(participant);

                  return (
                    <div
                      key={memberId}
                      className="flex items-center gap-3 rounded-[12px] border border-[#F4F4F5] bg-white px-3 py-2.5 shadow-[0px_1px_4px_rgba(15,23,42,0.04)]"
                    >
                      {memberImage ? (
                        <img
                          src={memberImage}
                          alt={memberName}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#52525C]">
                          {getInitials(memberName)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold leading-[16px] text-[#18181B]">
                          {memberName}
                        </p>
                        <p className="truncate text-[12px] leading-[17px] text-[#71717A]">
                          {memberRole || "Member"}
                        </p>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-2 rounded-[8px] px-2 py-1 text-[16px] font-medium text-[#FF001F]">
                        <CircleMinus size={18} />
                        {changeReason}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[12px] bg-[#F8FAFC] px-4 py-6 text-center text-[13px] text-[#71717A]">
                No member changes found.
              </div>
            )}
          </div>
        </div>
      )}

      {isMembersPanelOpen && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center bg-black/35 px-3 py-4 md:items-center md:px-6">
          <div className="flex h-[min(760px,calc(100vh-32px))] w-full max-w-[480px] flex-col overflow-hidden rounded-[18px] bg-white shadow-[0px_24px_70px_rgba(15,23,42,0.28)]">
            <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-[#E5E7EB] px-4">
              <button
                type="button"
                onClick={() => setIsMembersPanelOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#18181B] transition hover:bg-[#F4F4F5]"
                aria-label="Close members"
              >
                <X size={22} />
              </button>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[17px] font-semibold text-[#18181B]">
                  {isBroadcast ? "Broadcast recipients" : "Group members"}
                </h3>
                <p className="text-[12px] text-[#71717A]">
                  {participants.length} {isBroadcast ? "recipients" : "members"}
                </p>
              </div>
            </div>

            <div className="shrink-0 border-b border-[#E5E7EB] px-4 py-3">
              <div className="flex h-10 items-center gap-2 rounded-[999px] bg-[#F4F4F5] px-3">
                <Search size={16} className="shrink-0 text-[#71717A]" />
                <input
                  value={memberSearch}
                  onChange={(event) => setMemberSearch(event.target.value)}
                  placeholder="Search members"
                  className="min-w-0 flex-1 bg-transparent text-[13px] text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
                  autoFocus
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              {canManageRoom && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMembersPanelOpen(false);
                    void handleAction("add-member");
                  }}
                  className="mb-3 flex w-full items-center gap-3 rounded-[12px] px-2 py-2.5 text-left transition hover:bg-[#F8FAFC]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3E8FF] text-[#7008E7]">
                    <UserPlus size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-[#18181B]">
                      Add member
                    </span>
                    <span className="block text-[11px] text-[#71717A]">
                      Search for new talents
                    </span>
                  </span>
                </button>
              )}

              <div className="space-y-1">
                {filteredParticipants.map((participant) => {
                  const memberId = getParticipantId(participant);
                  const memberName = getParticipantName(participant);
                  const role = getParticipantRole(participant);
                  const isAdmin = Boolean(
                    participant.is_admin || participant.is_group_admin,
                  );

                  return (
                    <div
                      key={memberId}
                      className="relative flex items-center gap-3 rounded-[12px] px-2 py-2.5 transition hover:bg-[#F8FAFC]"
                    >
                      {participant.image ? (
                        <img
                          src={participant.image}
                          alt={memberName}
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[12px] font-semibold text-[#52525C]">
                          {getInitials(memberName)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <p className="truncate text-[14px] font-semibold text-[#18181B]">
                            {memberName}
                          </p>

                          {isAdmin && (
                            <span
                              className={`shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                isBroadcast
                                  ? "bg-[#FFF7ED] text-[#EA580C]"
                                  : "bg-[#F0FDF4] text-[#16A34A]"
                              }`}
                            >
                              {isBroadcast ? "Broadcast Admin" : "Group Admin"}
                            </span>
                          )}
                        </div>

                        <p className="truncate text-[12px] text-[#71717A]">
                          {role || participant.username || participant.user_name || "Member"}
                        </p>
                      </div>

                      {canManageRoom && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMemberMenuId((current) =>
                              current === memberId ? null : memberId,
                            )
                          }
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#52525C] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                        >
                          <MoreVertical size={17} />
                        </button>
                      )}

                      {openMemberMenuId === memberId && canManageRoom && (
                        <div
                          ref={memberMenuRef}
                          className="absolute right-2 top-12 z-50 w-[205px] overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white py-2 shadow-[0px_12px_28px_rgba(15,23,42,0.16)]"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              void handleMemberAdminAction(
                                memberId,
                                isAdmin ? "remove_admin" : "make_admin",
                              )
                            }
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[12px] font-medium text-[#52525C] hover:bg-[#F8FAFC]"
                          >
                            <UserRoundCog size={15} className="text-[#52525C]" />
                            {isAdmin ? "Remove Admin" : "Make Admin"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRequestRemoveParticipant(memberId, memberName)}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[12px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                          >
                            <UserMinus size={15} />
                            {isBroadcast
                              ? "Remove from Broadcast"
                              : "Remove from Group"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {filteredParticipants.length === 0 && (
                <p className="rounded-[10px] bg-[#F8FAFC] px-3 py-4 text-center text-[12px] text-[#71717A]">
                  No members found.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {isMediaPanelOpen && (
        <div className="absolute inset-0 z-30 flex flex-col bg-white">
          <div className="flex h-[56px] shrink-0 items-center gap-3 border-b border-[#E5E7EB] px-4">
            <button
              type="button"
              onClick={() => setIsMediaPanelOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#18181B] transition hover:bg-[#F4F4F5]"
              aria-label="Back"
            >
              <ArrowLeft size={22} />
            </button>

            <h3 className="text-[17px] font-semibold text-[#18181B]">
              Media, links and docs
            </h3>
          </div>

          <div className="grid h-[52px] shrink-0 grid-cols-3 border-b border-[#E5E7EB]">
            {[
              { key: "media", label: "Media", count: mediaAttachments.length },
              { key: "docs", label: "Docs", count: documentAttachments.length },
              { key: "links", label: "Links", count: linkAttachments.length },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() =>
                  setActiveMediaTab(tab.key as "media" | "docs" | "links")
                }
                className={`relative text-[14px] font-medium transition ${
                  activeMediaTab === tab.key
                    ? "text-[#007FFF]"
                    : "text-[#71717A] hover:text-[#18181B]"
                }`}
              >
                {tab.label}
                {tab.count > 0 ? ` ${tab.count}` : ""}

                {activeMediaTab === tab.key && (
                  <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#007FFF]" />
                )}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {panelAttachments.length > 0 ? (
              <div className="space-y-6">
                {Object.entries(groupedActiveAttachments).map(
                  ([monthLabel, attachments]) => (
                    <div key={monthLabel}>
                      <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-[#52525C]">
                        {monthLabel}
                      </p>

                      {activeMediaTab === "media" ? (
                        <div className="grid grid-cols-3 gap-2">
                          {attachments.map((attachment) => (
                            <button
                              key={attachment.id}
                              type="button"
                              onClick={() =>
                                window.open(
                                  attachment.url,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                              className="aspect-square overflow-hidden rounded-[8px] bg-[#F4F4F5] transition hover:opacity-90"
                            >
                              <img
                                src={attachment.url}
                                alt={attachment.name || "Shared media"}
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {attachments.map((attachment) => (
                            <button
                              key={attachment.id}
                              type="button"
                              onClick={() =>
                                window.open(
                                  attachment.url,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                              className="flex w-full items-center gap-3 rounded-[12px] border border-[#E5E7EB] bg-white px-3 py-3 text-left transition hover:bg-[#F8FAFC]"
                            >
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F5] text-[#52525C]">
                                {attachment.type === "link" ? (
                                  <Link2 size={18} />
                                ) : (
                                  <FileText size={18} />
                                )}
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold text-[#18181B]">
                                  {attachment.name}
                                </span>
                                <span className="block truncate text-[11px] text-[#71717A]">
                                  {attachment.url}
                                </span>
                              </span>

                              <ExternalLink
                                size={15}
                                className="shrink-0 text-[#71717A]"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ),
                )}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-center">
                <p className="text-[13px] text-[#71717A]">
                  No {activeMediaTab === "media"
                    ? "media"
                    : activeMediaTab === "docs"
                      ? "documents"
                      : "links"} found.
                </p>
              </div>
            )}
          </div>

          {activeMediaTab === "media" && mediaAttachments.length > 0 && (
            <button
              type="button"
              onClick={() => setIsFullMediaOpen(true)}
              className="flex h-[52px] shrink-0 items-center justify-center gap-2 border-t border-[#E5E7EB] bg-white text-[14px] font-semibold text-[#007FFF] transition hover:bg-[#F8FAFC]"
            >
              <ImageIcon size={17} />
              View all media from this chat
            </button>
          )}
        </div>
      )}

      {participantToRemove && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-[390px] rounded-[10px] bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.22)]">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF1F2] text-[#FF4D5E]">
                <Trash2 size={18} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[18px] font-semibold leading-[24px] text-[#111827]">
                    {isBroadcast ? "Remove recipient" : "Remove member"}
                  </h3>

                  <button
                    type="button"
                    onClick={handleCancelRemoveParticipant}
                    disabled={isUpdatingRoom}
                    className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-[#F3F4F6] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label="Close remove member dialog"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="mt-1 text-[13px] leading-[19px] text-[#6B7280]">
                  Are you sure you want to remove
                  <span className="font-semibold text-[#374151]">
                    {` ${participantToRemove.name} `}
                  </span>
                  from this {isBroadcast ? "broadcast" : "group"}?
                  {isBroadcast
                    ? " They will stop receiving future broadcast messages."
                    : " They will no longer be able to send or receive messages in this group."}
                </p>
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelRemoveParticipant}
                disabled={isUpdatingRoom}
                className="rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-2 text-[13px] font-medium text-[#111827] shadow-sm transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleConfirmRemoveParticipant()}
                disabled={isUpdatingRoom}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#FF8A98] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#FF6F80] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isUpdatingRoom ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                {isUpdatingRoom
                  ? "Removing..."
                  : isBroadcast
                    ? "Remove Recipient"
                    : "Remove Member"}
              </button>
            </div>
          </div>
        </div>
      )}
      {isMessageSearchOpen && (
        <div className="absolute inset-0 z-[90] flex min-h-0 flex-col bg-white text-[#111B21]">
          <div className="flex h-[56px] shrink-0 items-center gap-3 px-3">
            <button
              type="button"
              onClick={handleCloseMessageSearch}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111B21] transition hover:bg-[#F4F4F5]"
              aria-label="Close search messages"
            >
              <X size={22} />
            </button>

            <h3 className="min-w-0 flex-1 truncate text-[16px] font-medium text-[#111B21]">
              Search messages
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-3 px-4 pb-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center text-[#111B21]">
              <Search size={22} />
            </div>

            <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#F4F4F5] px-4">
              <Search size={18} className="shrink-0 text-[#667781]" />

              <input
                value={messageSearchValue}
                onChange={(event) => setMessageSearchValue(event.target.value)}
                placeholder="Search"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[#111B21] outline-none placeholder:text-[#667781]"
                autoFocus
              />

              {messageSearchValue.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setMessageSearchValue("");
                    setMessageSearchResults([]);
                    setMessageSearchCount(0);
                    setMessageSearchError("");
                  }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#111B21] transition hover:bg-[#E5E7EB]"
                  aria-label="Clear message search"
                >
                  <X size={20} />
                </button>
              )}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-white">
            {!messageSearchValue.trim() ? (
              <div className="flex items-start gap-3 px-6 pt-8 text-[#54656F]">
                <Search size={20} className="mt-0.5 shrink-0 text-[#111B21]" />
                <p className="text-[14px] leading-[20px]">
                  Search for messages with {title}
                </p>
              </div>
            ) : isMessageSearchLoading ? (
              <div className="flex items-center justify-center py-10 text-[#54656F]">
                <Loader2 size={22} className="animate-spin" />
              </div>
            ) : messageSearchError ? (
              <div className="px-6 py-8 text-center text-[14px] leading-[20px] text-[#DC2626]">
                {messageSearchError}
              </div>
            ) : messageSearchResults.length === 0 ? (
              <div className="px-6 py-8 text-center text-[14px] leading-[20px] text-[#54656F]">
                No messages found for “{messageSearchValue.trim()}”.
              </div>
            ) : (
              <div className="pb-4">
                <div className="px-6 pb-2 pt-1 text-[12px] text-[#667781]">
                  {messageSearchCount} result
                  {messageSearchCount === 1 ? "" : "s"}
                </div>

                {messageSearchResults.map((result) => {
                  const preview = getMessageSearchPreview(result);
                  const dayLabel = formatSearchResultDay(result.created_at);
                  const timeLabel = formatSearchResultTime(result.created_at);

                  return (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => {
                        }}
                      className="flex w-full gap-3 px-6 py-3 text-left transition hover:bg-[#F5F6F6]"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center text-[#111B21]">
                        <Search size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2 text-[12px] leading-[16px] text-[#54656F]">
                          {dayLabel && <span>{dayLabel}</span>}
                          {dayLabel && timeLabel && <span>•</span>}
                          {timeLabel && <span>{timeLabel}</span>}
                        </div>

                        <p className="line-clamp-2 break-words text-[14px] leading-[20px] text-[#3B4A54]">
                          {highlightSearchText(preview, messageSearchValue)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {isFullMediaOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-white">
          <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-[#E5E7EB] px-4">
            <button
              type="button"
              onClick={() => setIsFullMediaOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#18181B] transition hover:bg-[#F4F4F5]"
              aria-label="Close media"
            >
              <X size={22} />
            </button>

            <h3 className="text-[17px] font-semibold text-[#18181B]">
              All media
            </h3>

            <span className="ml-auto text-[13px] font-medium text-[#71717A]">
              {mediaAttachments.length}
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
              {mediaAttachments.map((attachment) => (
                <button
                  key={attachment.id}
                  type="button"
                  onClick={() =>
                    window.open(
                      attachment.url,
                      "_blank",
                      "noopener,noreferrer",
                    )
                  }
                  className="aspect-square overflow-hidden rounded-[10px] bg-[#F4F4F5] transition hover:opacity-90"
                >
                  <img
                    src={attachment.url}
                    alt={attachment.name || "Shared media"}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
