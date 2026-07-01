// lib/api/messages.ts
import apiClient from "../api-client";

export interface MessageUser {
  id: string;
  name: string | null;
  username: string;
  email: string | null;
  first_name: string;
  last_name: string;
}

interface PaginationLinks {
  next: string;
  previous: string;
}

interface PaginationPage {
  previous: number | null;
  next: number | null;
}

interface MessageUsersData {
  links: PaginationLinks;
  page: PaginationPage;
  count: number;
  total_count: number;
  results: MessageUser[];
}

interface MessageUsersResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: MessageUsersData;
}

export interface MovieItem {
  id: string;
  production_house: string;
  subscription: string | null;
  created_at: string;
  updated_at: string;
  title: string;
  release_date: string | null;
  genre: string | null;
  language: string | null;
  duration_minutes: number | null;
  total_budget: string | null;
  box_office_collection: string | null;
  description: string | null;
  poster_url: string | null;
  is_active: boolean;
  display_picture: string | null;
  cower_picture: string | null;
  status: string;
  last_viewed_at: string | null;
}

interface MoviesResponse {
  message: string;
  data: MovieItem[];
}

export interface CreatePrivateRoomPayload {
  user_id: string;
  movie_id?: string;
}

export interface ChatParticipant {
  id: string;
  name: string | null;
  first_name: string;
  last_name: string;
  username: string;
  is_admin?: boolean;
  department?: string;
  sub_department?: string;
  user_type?: string;
}

export type ChatLastMessage = {
  id?: string | number;
  content?: string | null;
  message?: string | null;
  message_type?: string | null;
  created_at?: string | null;
  sender?:
    | string
    | {
        id?: string;
        username?: string | null;
        first_name?: string | null;
        last_name?: string | null;
        name?: string | null;
      }
    | null;
};

export interface ChatListItem {
  id: number;
  group_name: string | null;
  slug: string;
  last: ChatLastMessage | null;
  display_name: string | null;
  participants: ChatParticipant[];
  chat_state: {
    is_starred: boolean;
    is_pinned: boolean;
    is_muted: boolean;
    is_archived: boolean;
    is_achrived?: boolean;
    muted_until: string | null;
  };
  unread_count: number;
  chat_type: "Personal" | "Group" | "Broadcast";
  is_blocked?: boolean;
  is_admin: boolean;
  is_live: boolean;
  image: string | null;
}

export interface ChatListData {
  links: {
    next: string;
    previous: string;
  };
  page: {
    previous: number | null;
    next: number | null;
  };
  count: number;
  total_count: number;
  results: ChatListItem[];
  unread_count: number;
  user_data: {
    id: string;
    name: string;
    image: string;
    department: string;
    subdepartment: string;
    user_type: string;
  };
}

interface ChatListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: ChatListData;
}

export interface CreateGroupPayload {
  group_name: string;
  participants: string[];
  movie?: string;
}

export interface CreatedGroupParticipant {
  id: string;
  username: string;
}

export interface CreatedGroup {
  id: number;
  group_name: string;
  slug: string;
  created_by: string;
  participants: CreatedGroupParticipant[];
}

export interface CreateGroupResponse {
  message: string;
  group: CreatedGroup;
}

export interface CreateBroadcastPayload {
  name: string;
  members: string[];
  movie?: string;
}

export interface CreateBroadcastSuccessResponse {
  room_id: number;
  slug: string;
  is_channel: boolean;
}

export interface BroadcastApiError {
  status_code?: number;
  status?: boolean;
  message?: string;
  errors?: string;
}

export interface UpdateChatStarPinPayload {
  room: string;
  is_starred: boolean;
  is_pinned: boolean;
}

export interface UpdateChatStarPinResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: Record<string, never>;
}

export type ChatActionName =
  | "archive"
  | "unarchive"
  | "pinned"
  | "unpinned"
  | "star"
  | "unstar"
  | "mute"
  | "unmute"
  | "block"
  | "unblock"
  | "clear";

export interface ChatActionPayload {
  action: ChatActionName;
  room?: string;
  payload?: {
    target_user_id?: string;
  };
}

export type MediaMessageType = "image" | "audio" | "file";

export interface UploadMediaPayload {
  roomSlug: string;
  messageType: MediaMessageType;
  file: File;
}

export interface UploadMediaResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    file: string;
    message_type: MediaMessageType;
    room_slug: string;
    sender: string;
    created_at: string;
  };
}

export interface SendMediaMessagePayload {
  roomSlug: string;
  fileUrl: string;
  messageType: MediaMessageType;
}

export type RoomMemberActionName =
  | "add"
  | "remove"
  | "make_admin"
  | "remove_admin";

export interface RoomMemberActionPayload {
  action: RoomMemberActionName;
  user_id: string;
}

export interface RoomDetailsParticipant {
  id: string;
  name: string | null;
  username?: string;
  first_name?: string;
  last_name?: string;
  department?: string;
  sub_department?: string;
  user_type?: string;
  is_admin?: boolean;
}

export interface RoomPastParticipant {
  id: number;
  user_id: string;
  user_name: string;
  removed_by_id: string | null;
  removed_by_name: string | null;
  reason: string;
  created_at: string;
}

export interface RoomDetailsResponse {
  group?: {
    id: number;
    group_name: string;
    slug: string;
    created_by: string;
    participants: RoomDetailsParticipant[];
    past_participants?: RoomPastParticipant[];
  };
}

export const messagesAPI = {
  async getAllUsers(
    page = 1,
    search = "",
    userType = "",
  ): Promise<MessageUsersData> {
    try {
      const res = (await apiClient.get("/api/chat-rooms/list-all-users/", {
        params: {
          page,
          ...(search.trim() && {
            search: search.trim(),
          }),
          ...(userType.trim() && {
            user_type: userType.trim(),
          }),
        },
      })) as MessageUsersResponse | any;

      const response = res?.data || res;
      const data = response?.data || response;

      return {
        links: data?.links ?? {
          next: "",
          previous: "",
        },
        page: data?.page ?? {
          previous: null,
          next: null,
        },
        count: data?.count ?? 0,
        total_count: data?.total_count ?? 0,
        results: Array.isArray(data?.results) ? data.results : [],
      };
    } catch (error) {
      console.error("❌ Error fetching message users:", error);

      return {
        links: {
          next: "",
          previous: "",
        },
        page: {
          previous: null,
          next: null,
        },
        count: 0,
        total_count: 0,
        results: [],
      };
    }
  },

async getMovies(): Promise<MovieItem[]> {
  try {
    const res = (await apiClient.get("/api/movies/")) as MoviesResponse | any;

    const response = res?.data || res;

    const movieList =
      response?.data?.data ||
      response?.data ||
      response?.results ||
      response;

    return Array.isArray(movieList) ? movieList : [];
  } catch (error) {
    console.error("❌ Error fetching movies:", error);
    return [];
  }
},

  async createPrivateRoom(
    payload: string | CreatePrivateRoomPayload,
  ): Promise<any> {
    try {
      const body = typeof payload === "string" ? { user_id: payload } : payload;

      const res = (await apiClient.post("/api/private/", body)) as any;

      return res?.data || res;
    } catch (error) {
      console.error("❌ Error creating private room:", error);
      throw error;
    }
  },

  async createGroup(payload: CreateGroupPayload): Promise<CreateGroupResponse> {
    try {
      const res = (await apiClient.post(
        "/api/chat-rooms/group/create/",
        payload,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error creating group:", error);
      throw error;
    }
  },

  async getChatList({
    page,
    filterTypes = [],
    search = "",
    movie,
  }: {
    page?: number;
    filterTypes?: string[];
    search?: string;
    movie?: string | null;
  } = {}): Promise<ChatListData> {
    const params = new URLSearchParams();

    if (page) {
      params.set("page", String(page));
    }

    filterTypes.forEach((filter) => {
      if (filter) {
        params.append("filter_type", filter);
      }
    });

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (movie?.trim()) {
      params.set("movie", movie.trim());
    }

    const queryString = params.toString();
    const url = queryString
      ? `/api/chat-rooms/chat-history/?${queryString}`
      : "/api/chat-rooms/chat-history/";

    const res = (await apiClient.get(url)) as ChatListResponse | any;

    const response = res?.data || res;
    const data = response?.data || response;

    return {
      links: data?.links ?? { next: "", previous: "" },
      page: data?.page ?? { previous: null, next: null },
      count: data?.count ?? 0,
      total_count: data?.total_count ?? 0,
      results: Array.isArray(data?.results) ? data.results : [],
      user_data: data?.user_data ?? null,
      unread_count: data?.unread_count ?? 0,
    };
  },

  async sendMessage(
    roomSlug: string,
    content: string,
    options?: {
      message_type?: "text" | MediaMessageType;
      file_url?: string;
    },
  ): Promise<any> {
    try {
      const formData = new FormData();

      formData.append("room", roomSlug);
      formData.append("content", content);

      if (options?.message_type) {
        formData.append("message_type", options.message_type);
      }

      if (options?.file_url) {
        formData.append("file_url", options.file_url);
      }

      const res = (await apiClient.post(
        "/api/chat-rooms/send-message/",
        formData,
      )) as any;

      return res?.data || res;
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  },

  async uploadMedia({
    roomSlug,
    messageType,
    file,
  }: UploadMediaPayload): Promise<UploadMediaResponse> {
    try {
      const formData = new FormData();

      formData.append("message_type", messageType);
      formData.append("room_slug", roomSlug);
      formData.append("file", file);

      const res = (await apiClient.post(
        "/api/chat-rooms/upload-media/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error uploading media:", error);
      throw error;
    }
  },

  async sendMediaMessage({
    roomSlug,
    fileUrl,
    messageType,
  }: SendMediaMessagePayload): Promise<any> {
    try {
      return await messagesAPI.sendMessage(roomSlug, "", {
  message_type: messageType,
  file_url: fileUrl,
});
    } catch (error) {
   
      console.error("Error sending media message:", error);
      throw error;
    }
  },

  async createBroadcast(
    payload: CreateBroadcastPayload,
  ): Promise<CreateBroadcastSuccessResponse> {
    try {
      const res = (await apiClient.post(
        "/api/chat-rooms/broadcast/",
        payload,
      )) as any;

      return res?.data ?? res;
    } catch (error: any) {
      const apiError = error?.response?.data ?? error?.data ?? error;

      console.error("Error creating broadcast:", apiError);
      throw apiError;
    }
  },

  async updateChatStarPin(
    payload: UpdateChatStarPinPayload,
  ): Promise<UpdateChatStarPinResponse> {
    try {
      const res = (await apiClient.post(
        "/api/chat-rooms/chat/star-pin/",
        payload,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error updating chat star/pin:", error);
      throw error;
    }
  },

  async runChatAction(payload: ChatActionPayload): Promise<any> {
    try {
      const res = (await apiClient.post(
        "/api/chat-rooms/chat-action/",
        payload,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error running chat action:", error);
      throw error;
    }
  },

  async getRoomDetails(roomSlug: string): Promise<RoomDetailsResponse> {
    try {
      const res = (await apiClient.get(
        `/api/chat-rooms/group/create/?room=${encodeURIComponent(roomSlug)}`,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error fetching room details:", error);
      throw error;
    }
  },

  async updateRoomMember(
    roomSlug: string,
    payload: RoomMemberActionPayload,
  ): Promise<any> {
    try {
      const res = (await apiClient.post(
        `/api/chat-rooms/group-member/${roomSlug}/action/`,
        payload,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error updating room member:", error);
      throw error;
    }
  },

  async addRoomMember(roomSlug: string, userId: string): Promise<any> {
    return messagesAPI.updateRoomMember(roomSlug, {
      action: "add",
      user_id: userId,
    });
  },

  async removeRoomMember(roomSlug: string, userId: string): Promise<any> {
    return messagesAPI.updateRoomMember(roomSlug, {
      action: "remove",
      user_id: userId,
    });
  },

  async makeRoomAdmin(roomSlug: string, userId: string): Promise<any> {
    return messagesAPI.updateRoomMember(roomSlug, {
      action: "make_admin",
      user_id: userId,
    });
  },

  async removeRoomAdmin(roomSlug: string, userId: string): Promise<any> {
    return messagesAPI.updateRoomMember(roomSlug, {
      action: "remove_admin",
      user_id: userId,
    });
  },

  async leaveRoom(roomSlug: string): Promise<any> {
    try {
      const res = (await apiClient.post(
        `/api/chat-rooms/group-member/${roomSlug}/leave/`,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error leaving room:", error);
      throw error;
    }
  },

  async deleteChat(roomSlug: string): Promise<any> {
    try {
      const res = (await apiClient.delete(
        `/api/chat-rooms/chats/${roomSlug}/delete/`,
      )) as any;

      return res?.data ?? res;
    } catch (error) {
      console.error("Error deleting chat:", error);
      throw error;
    }
  },
};
