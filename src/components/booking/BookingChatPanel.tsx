"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, X, Maximize2, MessageSquare, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import apiClient from "@/lib/api-client";
import { messagesAPI } from "@/lib/api/messages";
import { useMessagesController } from "@/components/messages/hooks/useMessagesController";
import { ChatPanel } from "@/components/messages/ChatPanel";
import {
  useBookingChatStore,
  type BookingChatTarget,
} from "@/store/useBookingChatStore";

/** Brief highlight pulse whenever the chat is (re)opened from a booking row. */
function useFocusPulse(focusNonce: number): boolean {
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    if (focusNonce <= 0) return;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 1200);
    return () => clearTimeout(t);
  }, [focusNonce]);
  return pulse;
}

/**
 * Collapsed chat window - a lightweight bar that does NOT mount the messages
 * controller (so a minimized chat holds no websocket / idle connection).
 */
export function MinimizedChatBar({
  target,
  focusNonce,
}: {
  target: BookingChatTarget;
  focusNonce: number;
}) {
  const { close, setMinimized } = useBookingChatStore();
  const pulse = useFocusPulse(focusNonce);

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-[240px] items-center justify-between rounded-t-2xl border border-slate-200 bg-white px-3 py-2 shadow-lg transition-shadow",
        pulse && "ring-2 ring-blue-400 ring-offset-1"
      )}
    >
      <button
        className="flex min-w-0 items-center gap-2"
        onClick={() => setMinimized(target.userId, false)}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <MessageSquare className="h-3.5 w-3.5" />
        </span>
        <span className="truncate text-sm font-semibold text-slate-800">{target.name}</span>
      </button>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setMinimized(target.userId, false)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Expand chat"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          onClick={() => close(target.userId)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-500"
          aria-label="Close chat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

interface BookingChatPanelProps {
  target: BookingChatTarget;
  focusNonce: number;
  movieId: string | null;
}

/**
 * A single OPEN right-docked chat window for one talent/vendor. Reuses the exact
 * messages ChatPanel (title + online/offline header + conversation) driven by
 * useMessagesController - no left conversation list. Goes full-screen on mobile.
 * Only rendered while expanded, so minimized chats keep no live socket.
 */
export function BookingChatPanel({ target, focusNonce, movieId }: BookingChatPanelProps) {
  const { close, setMinimized } = useBookingChatStore();
  const pulse = useFocusPulse(focusNonce);

  const {
    conversations,
    archivedConversations,
    activeConversation,
    activeConversationId,
    chatWebSocketStatus,
    retryChatWebSocket,
    messages,
    isLoading,
    selectConversation,
    sendMessage,
    sendMediaMessage,
    editMessage,
    forwardMessage,
    handleMessageMenuAction,
    handleConversationMenuAction,
    handleRoomMemberAction,
    handleConversationCreated,
  } = useMessagesController({ movie: movieId });

  // The chat backend keys participants by the AUTH user id, but a booking only
  // carries the user_account id. Resolve it via the talent-database endpoint
  // (returns `user.id`). Falls back to the given id if resolution is skipped.
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [resolveFailed, setResolveFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    setResolveFailed(false);
    // Jobs side: userId is already the producer/client's auth id - no lookup.
    if (target.preResolved) {
      setAuthUserId(target.userId);
      return;
    }
    setAuthUserId(null);
    (async () => {
      try {
        const res: any = await apiClient.get(
          `/api/audition-projects/talent-database/?user=${target.userId}`
        );
        const uid = res?.data?.user?.id ?? res?.user?.id ?? null;
        if (!mounted) return;
        if (uid) setAuthUserId(String(uid));
        else setResolveFailed(true);
      } catch (err) {
        console.error("Failed to resolve chat user:", err);
        if (mounted) setResolveFailed(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [target.userId, target.preResolved]);

  // Existing 1:1 conversation with this talent/vendor, if any.
  const targetConversation = useMemo(
    () =>
      authUserId
        ? conversations.find(
            (c) =>
              c.chat_type === "Personal" &&
              (c.participants || []).some((p) => p.id === authUserId)
          )
        : undefined,
    [conversations, authUserId]
  );

  const resolvedRef = useRef(false);
  const creatingRef = useRef(false);

  // Find-or-create + select the conversation for this target.
  useEffect(() => {
    if (isLoading || !authUserId) return;
    if (targetConversation) {
      if (activeConversationId !== targetConversation.id) {
        selectConversation(targetConversation.id);
      }
      resolvedRef.current = true;
      return;
    }
    if (resolvedRef.current || creatingRef.current) return;
    // Create the room at most once per target. Marking resolved up-front stops
    // the effect (which re-runs on every controller render) from firing
    // createPrivateRoom in a loop. handleConversationCreated reloads the chat
    // list and auto-selects the new room by slug.
    resolvedRef.current = true;
    creatingRef.current = true;
    (async () => {
      try {
        // Scope the room to the movie so it shows up in the movie-filtered chat
        // list (loadChatList fetches ?movie=<id>); otherwise it never selects.
        const created = await messagesAPI.createPrivateRoom(
          movieId ? { user_id: authUserId, movie_id: movieId } : authUserId
        );
        await handleConversationCreated(created, {
          id: authUserId,
          name: target.name,
        } as never);
      } catch (err) {
        console.error("Failed to open chat:", err);
        resolvedRef.current = false; // allow a retry only if the create failed
      } finally {
        creatingRef.current = false;
      }
    })();
  }, [
    isLoading,
    authUserId,
    targetConversation,
    activeConversationId,
    selectConversation,
    handleConversationCreated,
    target.name,
    movieId,
  ]);

  // --- Window controls + full ChatPanel ---
  return (
    <div
      className={cn(
        "pointer-events-auto flex flex-col overflow-hidden border border-slate-200 bg-white shadow-xl transition-shadow",
        // Desktop: a docked window. Mobile: full-screen.
        "h-[70vh] max-h-[560px] w-[360px] rounded-2xl",
        "max-md:fixed max-md:inset-0 max-md:z-[90] max-md:h-[100dvh] max-md:w-screen max-md:max-h-none max-md:rounded-none",
        pulse && "ring-2 ring-blue-400 ring-offset-2 max-md:ring-0"
      )}
    >
      {/* Window controls (title + online status come from ChatPanel's header). */}
      <div className="flex shrink-0 items-center justify-end gap-1 border-b border-slate-100 bg-slate-50 px-2 py-1">
        <button
          onClick={() => setMinimized(target.userId, true)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
          aria-label="Minimize chat"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          onClick={() => close(target.userId)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-red-500"
          aria-label="Close chat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {activeConversation ? (
        <ChatPanel
          conversation={activeConversation}
          messages={messages}
          conversationsForForward={[...conversations, ...archivedConversations]}
          chatWebSocketStatus={chatWebSocketStatus}
          onRetryConnection={retryChatWebSocket}
          className="flex min-h-0 flex-1"
          onMenuAction={handleConversationMenuAction}
          onRoomMemberAction={handleRoomMemberAction}
          onSendMessage={sendMessage}
          onSendMedia={sendMediaMessage}
          onEditMessage={editMessage}
          onMessageAction={handleMessageMenuAction}
          onForwardMessage={forwardMessage}
          selectedMovieId={movieId}
        />
      ) : resolveFailed ? (
        <div className="flex flex-1 items-center justify-center bg-[#F8FAFC] px-6 text-center">
          <span className="text-sm text-slate-500">
            Couldn&apos;t open a chat with {target.name}. This contact may not be messageable.
          </span>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center bg-[#F8FAFC]">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Opening chat with {target.name}...
          </span>
        </div>
      )}
    </div>
  );
}
