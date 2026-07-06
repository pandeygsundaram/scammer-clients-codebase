"use client";

import {
  CheckCircle2,
  Circle,
  LoaderCircle,
  Search,
  Shapes,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  messagesAPI,
  type BroadcastApiError,
  type CreateBroadcastSuccessResponse,
  type CreateGroupResponse,
  type MessageUser,
} from "@/lib/api/messages";

export type CreateChatMode = "conversation" | "broadcast" | "group";

type ExtendedMessageUser = MessageUser & {
  avatar?: string | null;
  image?: string | null;
  profile_image?: string | null;
  role?: string | null;
  category?: string | null;
  user_type?: string | null;
  company?: string | null;
  account_type?: string | null;

  // Backend currently sends these misspelled keys.
  departmet?: string | null;
  sub_departmet?: string | null;
};

type CreateChatModalProps = {
  isOpen: boolean;
  mode: CreateChatMode;
  onClose: () => void;
  onConversationCreated?: (
    response: unknown,
    selectedUser: MessageUser,
  ) => void | Promise<void>;
  onGroupCreated?: (response: CreateGroupResponse) => void | Promise<void>;
  onBroadcastCreated?: (
    response: CreateBroadcastSuccessResponse,
  ) => void | Promise<void>;
  selectedMovieId?: string | null;
};

const MODE_COPY: Record<
  CreateChatMode,
  {
    title: string;
    nameLabel?: string;
    namePlaceholder?: string;
    recipientLabel: string;
    submitLabel?: string;
  }
> = {
  conversation: {
    title: "New Conversation",
    recipientLabel: "Contacts",
  },
  broadcast: {
    title: "Create Broadcast List",
    nameLabel: "Broadcast name",
    namePlaceholder: "E.g., Project/Movie titles Name, Story Name",
    recipientLabel: "Add recipients",
    submitLabel: "Create Broadcast",
  },
  group: {
    title: "Create Group",
    nameLabel: "Group name",
    namePlaceholder: "E.g., Project/Movie titles Name, Story Name",
    recipientLabel: "Add recipients",
    submitLabel: "Create Group",
  },
};

type UserTypeFilter = "" | "cast_crew" | "producer" | "rental" | "marketing";

const USER_TYPE_FILTERS: { label: string; value: UserTypeFilter }[] = [
  { label: "All", value: "" },
  { label: "Cast & Crew", value: "cast_crew" },
  { label: "Producer", value: "producer" },
  { label: "Rental Vendor", value: "rental" },
  { label: "Market Vendor", value: "marketing" },
];

function getDisplayName(user: MessageUser) {
  const fullName = [user.first_name, user.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return user.name?.trim() || fullName || user.username || "Unnamed user";
}

function getAccountType(user: MessageUser) {
  const item = user as ExtendedMessageUser;
  return (item.account_type || "").trim();
}

function getUserType(user: MessageUser) {
  const item = user as ExtendedMessageUser;
  return (item.user_type || "").trim();
}

function getUserMeta(user: MessageUser) {
  return getAccountType(user) || "";
}

function getAvatar(user: MessageUser) {
  const item = user as ExtendedMessageUser;
  return item.avatar || item.profile_image || item.image || "";
}

function getInitials(user: MessageUser) {
  const displayName = getDisplayName(user);
  const words = displayName.split(/\s+/).filter(Boolean);

  return words.length > 1
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : displayName.slice(0, 2).toUpperCase();
}

function mergeUsers(current: MessageUser[], next: MessageUser[]) {
  const map = new Map(current.map((user) => [user.id, user]));
  next.forEach((user) => map.set(user.id, user));
  return [...map.values()];
}

function useMessageUsers(
  isOpen: boolean,
  searchValue: string,
  userTypeFilter: UserTypeFilter,
) {
  const [users, setUsers] = useState<MessageUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  const loadUsers = useCallback(
    async (nextPage: number, append: boolean) => {
      const requestId = ++requestIdRef.current;
      append ? setIsLoadingMore(true) : setIsInitialLoading(true);
      setError("");

      try {
        const data = await (
          messagesAPI.getAllUsers as (
            page: number,
            search: string,
            userType?: UserTypeFilter,
          ) => ReturnType<typeof messagesAPI.getAllUsers>
        )(nextPage, searchValue.trim(), userTypeFilter || undefined);

        if (requestId !== requestIdRef.current) return;

        setUsers((current) => {
          const nextUsers = append
            ? mergeUsers(current, data.results)
            : data.results;

          setHasNextPage(
            Boolean(data.links?.next) ||
              (data.page?.next !== null && data.page?.next !== undefined) ||
              nextUsers.length < data.total_count,
          );

          return nextUsers;
        });
        setPage(nextPage);
        setTotalCount(data.total_count);
      } catch (loadError) {
        console.error("Unable to load contacts:", loadError);
        if (!append) setUsers([]);
        setError("Unable to load contacts.");
      } finally {
        if (requestId === requestIdRef.current) {
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [searchValue, userTypeFilter],
  );

  useEffect(() => {
    if (!isOpen) return;

    const timeoutId = window.setTimeout(() => {
      setPage(1);
      setHasNextPage(false);
      void loadUsers(1, false);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [isOpen, searchValue, loadUsers]);

  useEffect(() => {
    if (isOpen) return;
    requestIdRef.current += 1;
    setUsers([]);
    setPage(1);
    setTotalCount(0);
    setHasNextPage(false);
    setError("");
    setIsInitialLoading(false);
    setIsLoadingMore(false);
  }, [isOpen]);

  return {
    users,
    page,
    totalCount,
    hasNextPage,
    isInitialLoading,
    isLoadingMore,
    error,
    loadMore: () => loadUsers(page + 1, true),
  };
}

export function CreateChatModal({
  isOpen,
  mode,
  onClose,
  onConversationCreated,
  onGroupCreated,
  onBroadcastCreated,
  selectedMovieId = null,
}: CreateChatModalProps) {
  const copy = MODE_COPY[mode];
  const [name, setName] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [activeFilter, setActiveFilter] = useState<UserTypeFilter>("");
  const [selectedUsers, setSelectedUsers] = useState<MessageUser[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const {
    users,
    totalCount,
    hasNextPage,
    isInitialLoading,
    isLoadingMore,
    error,
    loadMore,
  } = useMessageUsers(isOpen, searchValue, activeFilter);

  const visibleUsers = users;

  useEffect(() => {
    if (!isOpen) {
      setName("");
      setSearchValue("");
      setActiveFilter("");
      setSelectedUsers([]);
      setSubmitError("");
      setIsSubmitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  useEffect(() => {
    const trigger = triggerRef.current;
    const root = scrollRef.current;
    if (!trigger || !root || !hasNextPage || isLoadingMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void loadMore();
      },
      { root, rootMargin: "100px 0px", threshold: 0.01 },
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, [hasNextPage, isLoadingMore, loadMore]);

  const isSelected = (userId: string) =>
    selectedUsers.some((user) => user.id === userId);

  const toggleUser = async (user: MessageUser) => {
    if (isSubmitting) return;

    if (mode === "conversation") {
      setIsSubmitting(true);
      setSubmitError("");

      try {
        const response = await messagesAPI.createPrivateRoom(
          selectedMovieId
            ? {
                user_id: user.id,
                movie_id: selectedMovieId,
              }
            : user.id,
        );
        await onConversationCreated?.(response, user);
        onClose();
      } catch (createError) {
        console.error("Unable to create conversation:", createError);
        setSubmitError("Unable to start the conversation. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setSelectedUsers((current) =>
      current.some((selected) => selected.id === user.id)
        ? current.filter((selected) => selected.id !== user.id)
        : [...current, user],
    );
  };

  const canSubmit =
    mode !== "conversation" &&
    name.trim().length > 0 &&
    selectedUsers.length > 0 &&
    !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    setSubmitError("");

    try {
      if (mode === "group") {
        const response = await messagesAPI.createGroup({
          group_name: name.trim(),
          participants: selectedUsers.map((user) => user.id),
          ...(selectedMovieId ? { movie: selectedMovieId } : {}),
        });
        await onGroupCreated?.(response);
      } else {
        const response = await messagesAPI.createBroadcast({
          name: name.trim(),
          members: selectedUsers.map((user) => user.id),
          ...(selectedMovieId ? { movie: selectedMovieId } : {}),
        });
        await onBroadcastCreated?.(response);
      }
      onClose();
    } catch (createError) {
      const apiError = createError as BroadcastApiError;
      setSubmitError(
        apiError?.errors ||
          apiError?.message ||
          `Unable to create ${mode}. Please try again.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-0 backdrop-blur-[2px] md:px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-chat-modal-title"
        className="flex h-[80dvh] w-full max-w-[448px] flex-col overflow-hidden rounded-none bg-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.3)] md:h-[min(700px,calc(100vh-32px))] md:rounded-[14px]"
      >
        <header className="flex h-[65px] shrink-0 items-center justify-between border-b border-[#F4F4F5] px-4 py-5">
          <div className="flex min-w-0 items-center gap-[16px]">
            <Shapes
              size={22}
              strokeWidth={2}
              className="shrink-0 text-[#111827]"
            />
            <h2
              id="create-chat-modal-title"
              className="truncate font-inter text-[24px] font-semibold leading-none text-[#111827]"
            >
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-10 w-10 items-center justify-center rounded-md text-[#52525C] hover:bg-[#F5F6F8] disabled:cursor-not-allowed"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col px-5 pt-4 pb-5 ">
          {mode !== "conversation" && (
            <div className="">
              <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155]">
                {copy.nameLabel}
              </label>
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                className="h-9 w-full border-0 border-b border-[#DDE1E7] bg-transparent px-[2px] pt-[8px] pb-[13px] text-[18px] text-[#172033] font-medium font-inter outline-none placeholder:text-[#D1D5DB] focus:border-[#2F6FED]"
              />
            </div>
          )}

          <div className="  flex items-center gap-1 text-[11px] font-bold  uppercase tracking-[0.08em] text-[#52525C]">
            {mode === "conversation" ? (
              <>
                <span className="text-[#007FFF]">{totalCount}</span>
                <span>{copy.recipientLabel}</span>
              </>
            ) : (
              <div className=" pt-4">
                <span>{copy.recipientLabel}</span>
                <span className="text-[#007FFF]">
                  ({selectedUsers.length} selected)
                </span>
              </div>
            )}
          </div>

          <div className="relative pt-[6px]">
            <Search
              size={15}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#52525C]"
            />
            <input
              autoFocus={mode === "conversation"}
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search clients..."
              className="h-10 w-full rounded-[8px] border-[1px] border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-8 text-[14px] text-[#27272A80] outline-none placeholder:text-[#A0A7B3] focus:border-[#2F6FED] md:h-9"
            />
            {isInitialLoading && (
              <LoaderCircle
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-[#2F6FED]"
              />
            )}
          </div>

          <div className=" flex shrink-0 gap-[6.18px] overflow-x-auto pb-[6px] pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {USER_TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value || "all"}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`whitespace-nowrap rounded-[10px] border px-2.5 py-1 text-[12px] font-medium transition ${
                  activeFilter === filter.value
                    ? "border-[#00000000] bg-[#3F3F47] text-white"
                    : "border-[#E4E4E7] bg-white text-[#52525C] hover:bg-[#F7F8FA]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {(error || submitError) && (
            <div className="mt-2 rounded-md bg-red-50 px-2.5 py-2 text-[10px] text-red-600">
              {submitError || error}
            </div>
          )}

          <div ref={scrollRef} className="pt-2 min-h-0 flex-1 overflow-y-auto ">
            {isInitialLoading && users.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <LoaderCircle
                  size={20}
                  className="animate-spin text-[#2F6FED]"
                />
              </div>
            ) : visibleUsers.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-[11px] text-[#7A8494]">
                No contacts found.
              </div>
            ) : (
              <div className="space-y-1">
                {visibleUsers.map((user) => {
                  const selected = isSelected(user.id);
                  const avatar = getAvatar(user);

                  const userType = getUserType(user);

                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => void toggleUser(user)}
                      disabled={isSubmitting}
                      className="flex h-[47px] w-full items-center gap-2 rounded-[10px] border border-[#F4F4F5] bg-white px-3 py-2 text-left transition hover:border-[#D9DEE6] hover:bg-[#FAFBFC] disabled:cursor-not-allowed disabled:opacity-60 shadow-[0px_1px_2px_0px_#00000005]"
                    >
                      <div className="flex h-[32px] w-[32px] shadow-[0px_0px_0px_1px_#F4F4F5] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EEF1F5] text-[9px] font-semibold text-[#536071]">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(user)
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <p className="truncate text-[13px] font-bold leading-[16px] text-[#18181B]">
                            {getDisplayName(user)}
                          </p>
                                               {userType && ( userType == "CREW" || userType == "CAST") &&(
                            <span className={`shrink-0 rounded-[2px]  px-1 py-[2px] text-[10px] font-semibold leading-[10px] ${userType === "CREW" ? "text-[#0173EB] bg-[#CBE8FC]" : "text-[#4648D4] bg-[#ECECFA]"} `}>
                              {userType}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] leading-[16px] text-[#52525C]">
                          {getUserMeta(user)}
                        </p>
                      </div>

                      {mode !== "conversation" && selected && (
                        <span className="rounded-[4px] bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#16A34A]">
                          Selected
                        </span>
                      )}

                      {mode !== "conversation" && (
                        <>
                          {selected ? (
                            <CheckCircle2
                              size={17}
                              strokeWidth={2}
                              className="shrink-0 text-[#2E72D2]"
                            />
                          ) : (
                            <Circle
                              size={17}
                              strokeWidth={2}
                              className="shrink-0 text-[#CBD2DC]"
                            />
                          )}

                          <span
                            onClick={(event) => {
                              event.stopPropagation();
                              if (selected) {
                                setSelectedUsers((current) =>
                                  current.filter((item) => item.id !== user.id),
                                );
                              }
                            }}
                            className={`flex h-5 w-5 items-center justify-center ${
                              selected ? "text-[#FF3B4D]" : "text-[#D5DAE2]"
                            }`}
                            aria-label={
                              selected ? "Remove selected contact" : undefined
                            }
                          >
                            <Trash2 size={17} strokeWidth={2} />
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              ref={triggerRef}
              className="flex h-8 items-center justify-center"
            >
              {isLoadingMore && (
                <LoaderCircle
                  size={15}
                  className="animate-spin text-[#2F6FED]"
                />
              )}
            </div>
          </div>
        </div>

        {mode !== "conversation" && (
          <footer className="grid shrink-0 grid-cols-[156px_1fr] gap-4  bg-white px-3 pb-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 rounded-[12px] border border-[#E5E7EB] bg-white text-[16px] font-semibold text-[#4B5563] hover:bg-[#F8F9FB]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={!canSubmit}
              className="flex h-10 items-center justify-center rounded-[12px] bg-[#2563EB] text-[16px] font-semibold text-white shadow-[0_3px_8px_rgba(47,111,237,0.25)] hover:bg-[#285FD0] disabled:cursor-not-allowed disabled:bg-[#AFC5F4]"
            >
              {isSubmitting ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                copy.submitLabel
              )}
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}
