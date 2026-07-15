"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SendHorizontal, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAuthToken } from "@/lib/api/auth-utils";
import type { PipelineApplication } from "../domain/types";
import { getApplicationChatRoom, getMessageSuggestions } from "../api";

type PopupMessage = {
  id: string;
  content: string;
  mine: boolean;
  deliveryStatus?: "pending" | "sent" | "failed";
};

type ChatPopupApplication = PipelineApplication & {
  productionTitle?: string;
  projectImage?: string;
  chatroom_slug?: string | null;
  application_status?: string;
};

function getSuggestionStatus(application: ChatPopupApplication) {
  const status = String(
    application.status || application.application_status || "pending",
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  if (
    ["shortlist", "shortlisted", "shortlisted_1", "shortlisted_2"].includes(
      status,
    )
  ) {
    return "shortlist";
  }

  return status;
}

function getSocketBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_CHAT_WS_BASE_URL?.trim();

  if (configured) return configured.replace(/\/$/, "");

  if (typeof window === "undefined") return "";
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws/chat`;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function getSenderId(message: any) {
  return String(
    message?.sender?.id ?? message?.sender_id ?? message?.user?.id ?? "",
  );
}

function normalizeMessage(
  message: any,
  currentUserId: string,
): PopupMessage | null {
  const content = String(message?.content ?? message?.message ?? "").trim();
  const messageType = String(message?.message_type ?? "text").toLowerCase();
  if (!content || messageType === "system") return null;

  return {
    id: String(
      message?.id ?? message?.message_id ?? `${Date.now()}-${Math.random()}`,
    ),
    content,
    mine: getSenderId(message) === currentUserId,
  };
}

export function ChatPopup({
  application,
  onClose,
  view = "producer",
}: {
  application: ChatPopupApplication;
  onClose: () => void;
  view?: "producer" | "candidate";
}) {
  const [messages, setMessages] = useState<PopupMessage[]>([]);
  const [message, setMessage] = useState("");
  const [quickMessages, setQuickMessages] = useState<string[]>([]);
  const [status, setStatus] = useState<"connecting" | "open" | "error">(
    "connecting",
  );
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const currentUserIdRef = useRef("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const isCandidateView = view === "candidate";
  const displayName = isCandidateView
    ? application.productionTitle || "Production"
    : application.applicantName || "Applicant";
  const displayImage = isCandidateView
    ? application.projectImage
    : application.applicantPhoto;
  const subtitle = useMemo(
    () => application.roleName || (isCandidateView ? "Role" : "Artist"),
    [application.roleName, isCandidateView],
  );

  useEffect(() => {
    let cancelled = false;
    const suggestionStatus = getSuggestionStatus(application);

    setQuickMessages([]);
    getMessageSuggestions(suggestionStatus)
      .then((suggestions) => {
        if (!cancelled) {
          setQuickMessages(
            suggestions
              .map((suggestion) => suggestion.message?.trim())
              .filter((suggestion): suggestion is string =>
                Boolean(suggestion),
              ),
          );
        }
      })
      .catch(() => {
        if (!cancelled) setQuickMessages([]);
      });

    return () => {
      cancelled = true;
    };
  }, [application.id, application.status, application.application_status]);

  useEffect(() => {
    let cancelled = false;
    let reconnectAttempts = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    const maxReconnectAttempts = 2;

    const scheduleReconnect = () => {
      if (cancelled) return;

      if (reconnectAttempts >= maxReconnectAttempts) {
        setStatus("error");
        setError("Chat connection was lost. Please close and reopen the chat.");
        return;
      }

      reconnectAttempts += 1;
      setStatus("connecting");
      setError(null);

      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void connect();
      }, reconnectAttempts * 1000);
    };

    async function connect() {
      if (!application.id) {
        setStatus("error");
        setError("Application ID is missing for this applicant.");
        return;
      }

      try {
        setStatus("connecting");
        setError(null);

        const existingSlug = application.chatroom_slug?.trim();
        const [slug, token] = await Promise.all([
          existingSlug
            ? Promise.resolve(existingSlug)
            : getApplicationChatRoom(application.id).then((room) => room.slug),
          getAuthToken(),
        ]);

        if (cancelled) return;
        if (!slug) throw new Error("Private chat room slug is missing.");
        if (!token) throw new Error("Authentication token is missing.");

        const tokenParts = token.split(".");
        if (tokenParts.length > 1) {
          try {
            const normalized = tokenParts[1]
              .replace(/-/g, "+")
              .replace(/_/g, "/");
            const padded = normalized.padEnd(
              normalized.length + ((4 - (normalized.length % 4)) % 4),
              "=",
            );
            const payload = JSON.parse(atob(padded));
            currentUserIdRef.current = String(payload?.user_id ?? "");
          } catch {
            currentUserIdRef.current = "";
          }
        }

        const socketUrl = `${getSocketBaseUrl()}/${encodeURIComponent(slug)}/`;
        const socket = new WebSocket(socketUrl, [`Bearer.${token}`]);
        socketRef.current = socket;

        socket.onopen = () => {
          if (!cancelled) {
            reconnectAttempts = 0;
            setStatus("open");
            setError(null);
          }
        };

        socket.onmessage = (event) => {
          if (cancelled) return;

          try {
            const payload = JSON.parse(event.data);
            if (
              payload?.type === "history" &&
              Array.isArray(payload.messages)
            ) {
              setMessages(
                payload.messages
                  .slice()
                  .reverse()
                  .map((item: any) =>
                    normalizeMessage(item, currentUserIdRef.current),
                  )
                  .filter(Boolean) as PopupMessage[],
              );
              return;
            }

            const incoming = normalizeMessage(
              payload,
              currentUserIdRef.current,
            );
            if (!incoming) return;

            setMessages((current) => {
              if (current.some((item) => item.id === incoming.id)) {
                return current;
              }

              if (incoming.mine) {
                const pendingIndex = current.findIndex(
                  (item) =>
                    item.mine &&
                    item.deliveryStatus === "pending" &&
                    item.content === incoming.content,
                );

                if (pendingIndex !== -1) {
                  const next = [...current];
                  next[pendingIndex] = {
                    ...incoming,
                    deliveryStatus: "sent",
                  };
                  return next;
                }
              }

              return [...current, incoming];
            });
          } catch {
            // Ignore non-JSON socket frames.
          }
        };

        socket.onerror = () => {
          if (!cancelled) {
            setStatus("connecting");
          }
        };

        socket.onclose = () => {
          if (!cancelled && socketRef.current === socket) {
            socketRef.current = null;
            scheduleReconnect();
          }
        };
      } catch (connectionError) {
        if (!cancelled) {
          console.error("Unable to open chat:", connectionError);
          scheduleReconnect();
        }
      }
    }

    void connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      const socket = socketRef.current;
      socketRef.current = null;
      if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
    };
  }, [application.id, application.chatroom_slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (value: string) => {
    const content = value.trim();
    const socket = socketRef.current;
    if (!content || !socket || socket.readyState !== WebSocket.OPEN) return;

    const optimisticId = `pending-${
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`
    }`;

    setMessages((current) => [
      ...current,
      {
        id: optimisticId,
        content,
        mine: true,
        deliveryStatus: "pending",
      },
    ]);
    setMessage("");

    try {
      socket.send(
        JSON.stringify({
          action: "send",
          message: content,
          message_type: "text",
          is_saved: false,
          is_amount: false,
        }),
      );
    } catch {
      setMessages((current) =>
        current.map((item) =>
          item.id === optimisticId
            ? { ...item, deliveryStatus: "failed" }
            : item,
        ),
      );
    }
  };

  return (
    <section className="fixed bottom-5 right-5 z-[100] flex h-[668px] max-h-[calc(100vh-40px)] w-[438px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl">
      <header className="flex h-[84px] shrink-0 items-center gap-3 border-b border-slate-100 px-6">
        <div className="relative">
          <Avatar className="h-12 w-12 border border-slate-200">
            <AvatarImage src={displayImage} />
            <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
          </Avatar>
          <span
            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${
              status === "open" ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold text-slate-900">
            {displayName}
          </h2>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="truncate">{subtitle}</span>
            <span
              className={`text-[11px] font-bold ${
                status === "open" ? "text-emerald-600" : "text-slate-400"
              }`}
            >
              {status === "open"
                ? "ONLINE"
                : status === "connecting"
                  ? "CONNECTING"
                  : "OFFLINE"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close chat"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5">
        <div className="mb-8 flex items-center gap-3 text-[11px] font-semibold tracking-[0.15em] text-slate-400">
          <span className="h-px flex-1 bg-slate-100" />
          TODAY
          <span className="h-px flex-1 bg-slate-100" />
        </div>

        {messages.length === 0 && !error && (
          <div className="mx-auto mt-8 flex max-w-[230px] flex-col items-center text-center">
            <Avatar className="mb-4 h-20 w-20 border border-slate-200">
              <AvatarImage src={displayImage} />
              <AvatarFallback className="text-xl">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-base font-bold text-slate-900">
              {displayName}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isCandidateView
                ? "Send a message to the production team."
                : "Send a message to start discussing your project."}
            </p>
          </div>
        )}

        {error && (
          <div className="mx-auto mt-10 rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-auto space-y-2 pt-6">
          {messages.map((item) => (
            <div
              key={item.id}
              className={`flex ${item.mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
                  item.mine
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {item.content}
                {item.mine &&
                  (item.deliveryStatus === "pending" ||
                    item.deliveryStatus === "failed") && (
                    <div
                      className={`mt-1 text-right text-[10px] ${
                        item.deliveryStatus === "failed"
                          ? "text-red-300"
                          : "text-white/60"
                      }`}
                    >
                      {item.deliveryStatus === "pending"
                        ? "Sending..."
                        : "Failed to send"}
                    </div>
                  )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-100 bg-white px-4 pb-3 pt-3">
        {messages.length === 0 && quickMessages.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {quickMessages.map((quickMessage) => (
              <button
                key={quickMessage}
                type="button"
                onClick={() => sendMessage(quickMessage)}
                disabled={status !== "open"}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {quickMessage}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage(message);
          }}
        >
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type a message..."
            className="h-12 min-w-0 flex-1 rounded-full border border-slate-200 px-5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
          />
          <button
            type="submit"
            disabled={!message.trim() || status !== "open"}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Send message"
          >
            <SendHorizontal className="h-5 w-5" />
          </button>
        </form>
      </div>
    </section>
  );
}