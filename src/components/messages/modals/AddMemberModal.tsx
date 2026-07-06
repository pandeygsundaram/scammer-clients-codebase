"use client";

import {
  Check,
  CheckCircle2,
  LoaderCircle,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  messagesAPI,
  type ChatListItem,
  type MessageUser,
} from "@/lib/api/messages";

type ExtendedMessageUser = MessageUser & {
  avatar?: string | null;
  image?: string | null;
  profile_image?: string | null;
  user_type?: string | null;
  account_type?: string | null;
};

type UserTypeFilter = "" | "cast_crew" | "producer" | "rental" | "marketing";

type AddMemberModalProps = {
  isOpen: boolean;
  conversation: ChatListItem | null;
  onClose: () => void;
  onMemberAdded?: (
    user: MessageUser,
    conversation: ChatListItem,
  ) => void | Promise<void>;
};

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

function getInitials(user: MessageUser) {
  const displayName = getDisplayName(user);
  const words = displayName.split(/\s+/).filter(Boolean);

  return words.length > 1
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : displayName.slice(0, 2).toUpperCase();
}

function getAvatar(user: MessageUser) {
  const item = user as ExtendedMessageUser;
  return item.avatar || item.profile_image || item.image || "";
}

function getUserType(user: MessageUser) {
  return ((user as ExtendedMessageUser).user_type || "").trim();
}

function getUserMeta(user: MessageUser) {
  return ((user as ExtendedMessageUser).account_type || "").trim();
}

function mergeUsers(current: MessageUser[], next: MessageUser[]) {
  const map = new Map(current.map((user) => [user.id, user]));
  next.forEach((user) => map.set(user.id, user));
  return [...map.values()];
}

export function AddMemberModal({
  isOpen,
  conversation,
  onClose,
  onMemberAdded,
}: AddMemberModalProps) {
  const [users, setUsers] = useState<MessageUser[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [activeFilter, setActiveFilter] = useState<UserTypeFilter>("");
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const existingParticipantIds = useMemo(() => {
    return new Set(
      (conversation?.participants ?? [])
        .map((participant) => String(participant.id))
        .filter(Boolean),
    );
  }, [conversation?.participants]);

  const visibleUsers = useMemo(() => {
    return users.filter((user) => !existingParticipantIds.has(String(user.id)));
  }, [existingParticipantIds, users]);

  const selectedUsers = useMemo(() => {
    const selectedIds = new Set(selectedUserIds);
    return visibleUsers.filter((user) => selectedIds.has(String(user.id)));
  }, [selectedUserIds, visibleUsers]);

  const selectedCount = selectedUsers.length;

  const loadUsers = useCallback(
    async (nextPage: number, append: boolean) => {
      if (!isOpen) return;

      const requestId = ++requestIdRef.current;
      append ? setIsLoadingMore(true) : setIsInitialLoading(true);
      setError("");

      try {
        const data = await messagesAPI.getAllUsers(
          nextPage,
          searchValue.trim(),
          activeFilter,
        );

        if (requestId !== requestIdRef.current) return;

        const apiTotalCount = data.total_count ?? 0;
        setTotalCount(apiTotalCount);

        setUsers((current) => {
          const nextUsers = append
            ? mergeUsers(current, data.results)
            : data.results;

          setHasNextPage(
            Boolean(data.links?.next) ||
              (data.page?.next !== null &&
                data.page?.next !== undefined) ||
              nextUsers.length < apiTotalCount,
          );

          return nextUsers;
        });

        setPage(nextPage);
      } catch (loadError) {
        console.error("Unable to load users:", loadError);
        if (!append) {
          setUsers([]);
          setTotalCount(0);
        }
        setError("Unable to load users.");
      } finally {
        if (requestId === requestIdRef.current) {
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [activeFilter, isOpen, searchValue],
  );

  useEffect(() => {
    if (!isOpen) return;

    const timeoutId = window.setTimeout(() => {
      setPage(1);
      setHasNextPage(false);
      void loadUsers(1, false);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [activeFilter, isOpen, loadUsers, searchValue]);

  useEffect(() => {
    if (isOpen) return;

    requestIdRef.current += 1;
    setUsers([]);
    setTotalCount(0);
    setPage(1);
    setSearchValue("");
    setActiveFilter("");
    setHasNextPage(false);
    setSelectedUserIds([]);
    setIsSubmitting(false);
    setError("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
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
        if (entry?.isIntersecting) {
          void loadUsers(page + 1, true);
        }
      },
      {
        root,
        rootMargin: "100px 0px",
        threshold: 0.01,
      },
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, [hasNextPage, isLoadingMore, loadUsers, page]);

  const toggleSelectedUser = (userId: string) => {
    if (isSubmitting) return;

    setSelectedUserIds((current) => {
      if (current.includes(userId)) {
        return current.filter((id) => id !== userId);
      }

      return [...current, userId];
    });
  };

  const handleSubmit = async () => {
    if (!conversation?.slug || selectedUsers.length === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const addResults = await Promise.allSettled(
        selectedUsers.map(async (user) => {
          await messagesAPI.addRoomMember(conversation.slug, user.id);
          return user;
        }),
      );

      const addedUsers = addResults
        .filter(
          (result): result is PromiseFulfilledResult<MessageUser> =>
            result.status === "fulfilled",
        )
        .map((result) => result.value);

      if (addedUsers.length > 0) {
        await Promise.allSettled(
          addedUsers.map((user) => onMemberAdded?.(user, conversation)),
        );

        onClose();
        return;
      }

      const firstError = addResults.find(
        (result): result is PromiseRejectedResult =>
          result.status === "rejected",
      )?.reason;

      console.error("Unable to add members:", firstError);
      setError(
        firstError?.response?.data?.message ||
          firstError?.message ||
          "Unable to add members. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !conversation) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-0 backdrop-blur-[2px] md:px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        className="flex h-[80dvh] w-full max-w-[448px] flex-col overflow-hidden rounded-none bg-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.3)] md:h-[min(650px,calc(100vh-32px))] md:rounded-[14px]"
      >
        <header className="flex h-[65px] shrink-0 items-center justify-between border-b border-[#F4F4F5] px-4 py-5">
          <div className="flex min-w-0 items-center gap-4">
            <UserPlus size={22} className="shrink-0 text-[#111827]" />
            <div className="min-w-0">
              <h2 className="truncate font-inter text-[22px] font-semibold leading-none text-[#111827]">
                Add New Members
              </h2>
              <p className="mt-1 truncate text-[12px] text-[#71717A]">
                {conversation.display_name || conversation.group_name}
              </p>
            </div>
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

        <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 pb-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525C]">
              <span className="text-[#007FFF]">{totalCount}</span>
              <span>CONTACTS</span>
            </div>

            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => setSelectedUserIds([])}
                disabled={isSubmitting}
                className="text-[12px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Clear {selectedCount} selected
              </button>
            )}
          </div>

          <div className="relative mt-3">
            <Search
              size={15}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#52525C]"
            />
            <input
              autoFocus
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search users..."
              className="h-10 w-full rounded-[8px] border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-8 text-[14px] text-[#27272A] outline-none placeholder:text-[#A0A7B3] focus:border-[#2F6FED] md:h-9"
            />
            {isInitialLoading && (
              <LoaderCircle
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-[#2F6FED]"
              />
            )}
          </div>

          <div className="flex shrink-0 gap-[6px] overflow-x-auto pb-[6px] pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {USER_TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value || "all"}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                disabled={isSubmitting}
                className={`whitespace-nowrap rounded-[10px] border px-2.5 py-1 text-[12px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  activeFilter === filter.value
                    ? "border-transparent bg-[#3F3F47] text-white"
                    : "border-[#E4E4E7] bg-white text-[#52525C] hover:bg-[#F7F8FA]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-2 rounded-md bg-red-50 px-2.5 py-2 text-[11px] text-red-600">
              {error}
            </div>
          )}

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto pt-2">
            {isInitialLoading && users.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <LoaderCircle size={20} className="animate-spin text-[#2F6FED]" />
              </div>
            ) : visibleUsers.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-[12px] text-[#7A8494]">
                No users found.
              </div>
            ) : (
              <div className="space-y-2">
                {visibleUsers.map((user) => {
                  const selected = selectedUserIds.includes(String(user.id));
                  const avatar = getAvatar(user);
                  const userType = getUserType(user);

                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => toggleSelectedUser(String(user.id))}
                      disabled={isSubmitting}
                      className={`flex w-full items-center gap-2 rounded-[10px] border bg-white px-4 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        selected
                          ? "border-[#2F6FED] bg-[#F8FBFF]"
                          : "border-[#F4F4F5] hover:border-[#D9DEE6] hover:bg-[#FAFBFC]"
                      } shadow-[0px_1px_2px_0px_#00000005]`}
                    >
                      <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EEF1F5] text-[9px] font-semibold text-[#536071] shadow-[0px_0px_0px_1px_#F4F4F5]">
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
                          <p className="truncate text-[14px] font-semibold leading-[16px] text-[#18181B]">
                            {getDisplayName(user)}
                          </p>
                          {userType &&
                            (userType === "CREW" || userType === "CAST") && (
                              <span
                                className={`shrink-0 rounded-[2px] px-1 py-[2px] text-[10px] font-semibold leading-[10px] ${
                                  userType === "CREW"
                                    ? "bg-[#CBE8FC] text-[#0173EB]"
                                    : "bg-[#ECECFA] text-[#4648D4]"
                                }`}
                              >
                                {userType}
                              </span>
                            )}
                        </div>
                        <p className="truncate text-[12px] font-medium leading-[16px] text-[#52525C]">
                          {getUserMeta(user)}
                        </p>
                      </div>
{selected ? (
  <div className="flex shrink-0 items-center gap-3">
    <span className="rounded-[6px] bg-[#F0FDF4] px-2 py-[2px] text-[10px] font-bold uppercase leading-none tracking-[0.04em] text-[#16A34A]">
      Selected
    </span>

    <span
      className="flex h-[17px] w-[17px] p-[1px] shrink-0 items-center justify-center rounded-full border-2 border-[#2563EB] text-[#2E72D2]"
      aria-hidden="true"
    >
      <Check size={13} strokeWidth={3} />
    </span>

    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        toggleSelectedUser(String(user.id));
      }}
      disabled={isSubmitting}
      className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md text-[#FF3131] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      aria-label={`Remove ${getDisplayName(user)} from selected members`}
    >
      <Trash2 size={17} strokeWidth={2.2} />
    </button>
  </div>
) : (
  <span
    className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-[#D4D4D8] bg-white text-transparent"
    aria-hidden="true"
  >
    <Check size={14} strokeWidth={3} />
  </span>
)}
                    </button>
                  );
                })}
              </div>
            )}

            <div ref={triggerRef} className="flex h-8 items-center justify-center">
              {isLoadingMore && (
                <LoaderCircle size={15} className="animate-spin text-[#2F6FED]" />
              )}
            </div>
          </div>
        </div>

        <footer className="grid shrink-0 grid-cols-[156px_1fr] gap-4 bg-white px-4 pb-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 rounded-[12px] border border-[#E5E7EB] bg-white text-[16px] font-semibold text-[#4B5563] hover:bg-[#F8F9FB] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={selectedCount === 0 || isSubmitting}
            className="flex h-10 items-center justify-center rounded-[12px] bg-[#2563EB] text-[16px] font-semibold text-white shadow-[0_3px_8px_rgba(47,111,237,0.25)] hover:bg-[#285FD0] disabled:cursor-not-allowed disabled:bg-[#AFC5F4]"
          >
            {isSubmitting ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : selectedCount > 0 ? (
              `Add ${selectedCount} member${selectedCount > 1 ? "s" : ""}`
            ) : (
              "Add members"
            )}
          </button>
        </footer>
      </section>
    </div>
  );
}