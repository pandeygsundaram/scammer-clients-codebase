"use client";

import {
  Camera,
  FileText,
  Image as ImageIcon,
  Mic,
  Plus,
  SendHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ElementType,
  type KeyboardEvent,
} from "react";
import type { ChatMessage } from "./messages.types";

type MediaMessageType = "image" | "audio" | "file";
type AttachmentType = MediaMessageType | "camera";

type PendingAttachment = {
  id: string;
  file: File;
  messageType: MediaMessageType;
  previewUrl: string;
};

type MessageComposerProps = {
  onSendMessage: (content: string) => Promise<boolean>;
  onSendMedia: (file: File, messageType: MediaMessageType) => Promise<boolean>;
  isSending?: boolean;
  mode?: "normal" | "reply" | "edit";
  contextMessage?: ChatMessage | null;
  onCancelContext?: () => void;
};

const ATTACHMENT_OPTIONS: {
  label: string;
  type: AttachmentType;
  icon: ElementType;
  accept: string;
}[] = [
  {
    label: "Document",
    type: "file",
    icon: FileText,
    accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt",
  },
  {
    label: "Photos & Videos",
    type: "image",
    icon: ImageIcon,
    accept: "image/*,video/*",
  },
  {
    label: "Camera",
    type: "camera",
    icon: Camera,
    accept: "image/*",
  },
  {
    label: "Audio",
    type: "audio",
    icon: Mic,
    accept: "audio/*",
  },
];

function getMessagePreview(message?: ChatMessage | null) {
  if (!message) return "";
  if (message.content) return message.content;
  if (message.type === "image") return "Image";
  if (message.type === "audio") return "Audio";
  if (message.type === "file") return message.fileName || "Document";
  return "Message";
}

function getMediaMessageTypeFromFile(
  file: File,
  selectedType: AttachmentType,
): MediaMessageType {
  if (file.type.startsWith("image/")) {
    return "image";
  }

  if (file.type.startsWith("audio/")) {
    return "audio";
  }

  // Backend does not have "video", so videos should go as file.
  if (file.type.startsWith("video/")) {
    return "file";
  }

  if (selectedType === "camera") {
    return "image";
  }

  return selectedType as MediaMessageType;
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;

  const kb = size / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;

  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
}

function getFileExtension(fileName: string) {
  const extension = fileName.split(".").pop()?.trim();
  return extension ? extension.toUpperCase() : "FILE";
}

function createPendingAttachment(
  file: File,
  selectedType: AttachmentType,
): PendingAttachment {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`,
    file,
    messageType: getMediaMessageTypeFromFile(file, selectedType),
    previewUrl: URL.createObjectURL(file),
  };
}

export function MessageComposer({
  onSendMessage,
  onSendMedia,
  isSending = false,
  mode = "normal",
  contextMessage = null,
  onCancelContext,
}: MessageComposerProps) {
  const [message, setMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedMediaType, setSelectedMediaType] =
    useState<AttachmentType>("file");
  const [pendingAttachments, setPendingAttachments] = useState<
    PendingAttachment[]
  >([]);
  const [activeAttachmentId, setActiveAttachmentId] = useState<string | null>(
    null,
  );
  const [isPreviewSending, setIsPreviewSending] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pendingAttachmentsRef = useRef<PendingAttachment[]>([]);

  const selectedAttachmentOption = ATTACHMENT_OPTIONS.find(
    (option) => option.type === selectedMediaType,
  );

  const currentAccept = selectedAttachmentOption?.accept ?? "*/*";
  const activeAttachment = useMemo(
    () =>
      pendingAttachments.find((item) => item.id === activeAttachmentId) ??
      pendingAttachments[0] ??
      null,
    [activeAttachmentId, pendingAttachments],
  );

  const isPreviewOpen = pendingAttachments.length > 0;

  const resetTextareaHeight = () => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "32px";
    textarea.style.overflowY = "hidden";
    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.border = "none";
  };

  const clearPendingAttachments = () => {
    pendingAttachments.forEach((item) => {
      URL.revokeObjectURL(item.previewUrl);
    });

    setPendingAttachments([]);
    setActiveAttachmentId(null);
    setAttachmentError(null);
  };

  const removePendingAttachment = (attachmentId: string) => {
    setAttachmentError(null);

    setPendingAttachments((current) => {
      const removedItem = current.find((item) => item.id === attachmentId);
      removedItem && URL.revokeObjectURL(removedItem.previewUrl);

      const nextAttachments = current.filter(
        (item) => item.id !== attachmentId,
      );

      if (!nextAttachments.length) {
        setActiveAttachmentId(null);
        return [];
      }

      if (activeAttachmentId === attachmentId) {
        setActiveAttachmentId(nextAttachments[0].id);
      }

      return nextAttachments;
    });
  };

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => {
        track.stop();
      });

      if (videoRef.current?.srcObject === cameraStream) {
        videoRef.current.srcObject = null;
      }
    };
  }, [cameraStream]);

  useEffect(() => {
    pendingAttachmentsRef.current = pendingAttachments;
  }, [pendingAttachments]);

  useEffect(() => {
    return () => {
      pendingAttachmentsRef.current.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  useEffect(() => {
    if (mode === "edit" && contextMessage) {
      setMessage(contextMessage.content || "");
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
        resetTextareaHeight();
      });
      return;
    }

    if (mode === "reply" && contextMessage) {
      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
      });
    }
  }, [contextMessage?.id, mode]);

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value);

    const textarea = event.target;

    textarea.style.height = "auto";

    const lineHeight = 20;
    const verticalPadding = 8;
    const maxHeight = lineHeight * 3 + verticalPadding;

    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;

    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";

    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.border = "none";
  };

  const handleSubmit = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending || isPreviewSending) {
      return;
    }

    const wasSent = await onSendMessage(trimmedMessage);

    if (wasSent) {
      setMessage("");
      onCancelContext?.();

      window.requestAnimationFrame(() => {
        resetTextareaHeight();
      });
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  const openCamera = async () => {
    try {
      setIsMenuOpen(false);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        console.error("Camera is not supported in this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      setCameraStream(stream);
      setIsCameraOpen(true);

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 0);
    } catch (error) {
      console.error("Camera open failed:", error);
    }
  };

  const closeCamera = () => {
    cameraStream?.getTracks().forEach((track) => {
      track.stop();
    });

    setCameraStream(null);
    setIsCameraOpen(false);

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || isSending || isPreviewSending) {
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }

        const file = new File([blob], `camera-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        const attachment = createPendingAttachment(file, "camera");

        setAttachmentError(null);
        setPendingAttachments([attachment]);
        setActiveAttachmentId(attachment.id);
        closeCamera();
      },
      "image/jpeg",
      0.92,
    );
  };

  const handleAttachmentClick = (type: AttachmentType) => {
    if (type === "camera") {
      void openCamera();
      return;
    }

    setSelectedMediaType(type);
    setIsMenuOpen(false);

    window.setTimeout(() => {
      fileInputRef.current?.click();
    }, 0);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length || isSending || isPreviewSending) {
      event.target.value = "";
      return;
    }

    const attachments = files.map((file) =>
      createPendingAttachment(file, selectedMediaType),
    );

    setAttachmentError(null);
    setPendingAttachments((current) => [...current, ...attachments]);
    setActiveAttachmentId((current) => current ?? attachments[0]?.id ?? null);
    event.target.value = "";
  };

  const handlePreviewSend = async () => {
    if (!pendingAttachments.length || isSending || isPreviewSending) {
      return;
    }

    setIsPreviewSending(true);
    setAttachmentError(null);

    const attachmentsToSend = [...pendingAttachments];

    try {
      for (const attachment of attachmentsToSend) {
        const wasSent = await onSendMedia(
          attachment.file,
          attachment.messageType,
        );

        if (!wasSent) {
          setActiveAttachmentId(attachment.id);
          setAttachmentError("Unable to send 1 attachment. Please retry.");
          return;
        }

        removePendingAttachment(attachment.id);
      }
    } finally {
      setIsPreviewSending(false);
    }
  };

  const renderPreviewContent = () => {
    if (!activeAttachment) return null;

    const { file, previewUrl, messageType } = activeAttachment;

    if (file.type.startsWith("image/")) {
      return (
        <img
          src={previewUrl}
          alt={file.name}
          className="max-h-full max-w-full rounded-[4px] object-contain"
        />
      );
    }

    if (file.type.startsWith("video/")) {
      return (
        <video
          src={previewUrl}
          controls
          className="max-h-full max-w-full rounded-[4px] bg-black object-contain"
        />
      );
    }

    if (file.type.startsWith("audio/") || messageType === "audio") {
      return (
        <div className="flex w-full max-w-[420px] flex-col items-center rounded-[16px] bg-white px-6 py-8 text-center shadow-sm">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
            <Mic size={34} />
          </div>
          <p className="max-w-full truncate text-[15px] font-semibold text-[#111827]">
            {file.name}
          </p>
          <p className="mt-1 text-[12px] text-[#64748B]">
            {formatFileSize(file.size)}
          </p>
          <audio src={previewUrl} controls className="mt-5 w-full" />
        </div>
      );
    }

    return (
      <div className="flex w-full max-w-[360px] flex-col items-center rounded-[16px] bg-white px-6 py-10 text-center shadow-sm">
        <div className="mb-4 flex h-[92px] w-[92px] items-center justify-center rounded-[18px] bg-[#F1F5F9] text-[#64748B]">
          <FileText size={44} />
        </div>
        <p className="max-w-full truncate text-[15px] font-semibold text-[#111827]">
          {file.name}
        </p>
        <p className="mt-1 text-[12px] text-[#64748B]">
          {getFileExtension(file.name)} · {formatFileSize(file.size)}
        </p>
      </div>
    );
  };

  const canSend = message.trim().length > 0 && !isSending && !isPreviewSending;
  const canSendPreview =
    pendingAttachments.length > 0 && !isSending && !isPreviewSending;
  const isEditMode = mode === "edit" && Boolean(contextMessage);
  const isReplyMode = mode === "reply" && Boolean(contextMessage);

  return (
    <div className="shrink-0 border-t border-[#F1F5F9] bg-white px-2.5 py-2 md:border-t-0 md:px-4 md:py-3">
      {(isEditMode || isReplyMode) && contextMessage && (
        <div className="mb-2 flex items-start gap-2 rounded-[12px] border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2">
          <div className="min-w-0 flex-1 border-l-4 border-[#007FFF] pl-2">
            <p className="text-[12px] font-semibold text-[#007FFF]">
              {isEditMode
                ? "Edit message"
                : `Reply to ${contextMessage.sender === "me" ? "yourself" : contextMessage.senderName || "message"}`}
            </p>
            <p className="line-clamp-2 text-[12px] text-[#54656F]">
              {getMessagePreview(contextMessage)}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancelContext}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#64748B] transition hover:bg-white hover:text-[#111827]"
            aria-label="Cancel message context"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="relative flex min-h-[44px] items-end rounded-[22px] border border-[#E5E7EB] bg-white px-2 py-1.5 shadow-[0px_1px_2px_0px_#0000000D] focus-within:border-[#E5E7EB] focus-within:ring-0">
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          disabled={isSending || isEditMode || isPreviewSending}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#111827] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Add attachment"
        >
          <Plus size={18} />
        </button>

        {isMenuOpen && (
          <div className="absolute bottom-[52px] left-0 z-50 w-[190px] overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white py-1.5 shadow-[0px_10px_25px_-5px_#00000026,0px_8px_10px_-6px_#0000001A] max-sm:w-[calc(100vw-20px)]">
            {ATTACHMENT_OPTIONS.map((option) => {
              const Icon = option.icon;

              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => handleAttachmentClick(option.type)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-[13px] font-medium text-[#111827] transition hover:bg-[#F8FAFC]"
                >
                  <Icon size={15} className="text-[#111827]" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={currentAccept}
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleMessageChange}
          onKeyDown={handleKeyDown}
          disabled={isSending || isPreviewSending}
          rows={1}
          placeholder={isEditMode ? "Edit message..." : "Type message..."}
          style={{
            height: "32px",
            outline: "none",
            boxShadow: "none",
            border: "none",
          }}
          className="max-h-[68px] min-h-8 flex-1 resize-none appearance-none overflow-hidden bg-transparent px-2 py-1 text-[13px] leading-5 text-[#111827] placeholder:text-[#8A9099] disabled:cursor-not-allowed focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        />

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!canSend}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
            canSend
              ? "bg-[#007FFF] text-white hover:bg-[#007FFF]"
              : "bg-black text-white"
          }`}
          aria-label="Send message"
        >
          <SendHorizontal size={16} />
        </button>
      </div>

      {typeof document !== "undefined" &&
        isPreviewOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex flex-col bg-white">
            <div className="flex h-[54px] shrink-0 items-center justify-between border-b border-[#E5E7EB] px-3 md:px-5">
              <button
                type="button"
                onClick={clearPendingAttachments}
                disabled={isPreviewSending}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#111827] transition hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close preview"
              >
                <X size={20} />
              </button>

              <div className="min-w-0 flex-1 px-3 text-center">
                <p className="truncate text-[13px] font-medium text-[#111827]">
                  {activeAttachment?.file.name ?? "Preview"}
                </p>
                {pendingAttachments.length > 1 && (
                  <p className="text-[11px] text-[#64748B]">
                    {pendingAttachments.findIndex(
                      (item) => item.id === activeAttachment?.id,
                    ) + 1}{" "}
                    / {pendingAttachments.length}
                  </p>
                )}
              </div>

              {activeAttachment && (
                <button
                  type="button"
                  onClick={() => removePendingAttachment(activeAttachment.id)}
                  disabled={isPreviewSending}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#111827] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Discard selected attachment"
                  title="Discard"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center bg-[#F8FAFC] p-4 md:p-8">
              {renderPreviewContent()}
            </div>

            <div className="shrink-0 border-t border-[#E5E7EB] bg-white px-3 py-3 md:px-5">
              {attachmentError && (
                <div
                  role="alert"
                  className="mx-auto mb-2 max-w-[820px] rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
                >
                  {attachmentError}
                </div>
              )}

              <div className="mx-auto flex max-w-[820px] items-center gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1">
                  {pendingAttachments.map((attachment) => {
                    const isActive = attachment.id === activeAttachment?.id;

                    return (
                      <button
                        key={attachment.id}
                        type="button"
                        onClick={() => setActiveAttachmentId(attachment.id)}
                        disabled={isPreviewSending}
                        className={`relative flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border bg-[#F8FAFC] transition disabled:cursor-not-allowed disabled:opacity-70 ${
                          isActive
                            ? "border-[#22C55E] ring-1 ring-[#22C55E]"
                            : "border-[#E5E7EB] hover:border-[#CBD5E1]"
                        }`}
                        aria-label={`Preview ${attachment.file.name}`}
                      >
                        {attachment.file.type.startsWith("image/") ? (
                          <img
                            src={attachment.previewUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : attachment.file.type.startsWith("video/") ? (
                          <video
                            src={attachment.previewUrl}
                            muted
                            className="h-full w-full object-cover"
                          />
                        ) : attachment.file.type.startsWith("audio/") ? (
                          <Mic size={20} className="text-[#64748B]" />
                        ) : (
                          <FileText size={20} className="text-[#64748B]" />
                        )}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isPreviewSending}
                    className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[8px] border border-[#D1D5DB] bg-white text-[#111827] transition hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Add more attachments"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handlePreviewSend()}
                  disabled={!canSendPreview}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0px_6px_18px_0px_#25D36640] transition hover:bg-[#1FB95A] disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label="Send attachment"
                >
                  <SendHorizontal size={20} />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {typeof document !== "undefined" &&
        isCameraOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 px-0 md:px-4">
            <div className="flex h-full w-full max-w-[520px] flex-col overflow-hidden rounded-none bg-white shadow-xl md:h-auto md:rounded-[16px]">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
                <h3 className="text-[14px] font-semibold text-[#111827]">
                  Camera
                </h3>

                <button
                  type="button"
                  onClick={closeCamera}
                  className="rounded-full px-3 py-1 text-[13px] font-medium text-[#111827] hover:bg-slate-100"
                >
                  Close
                </button>
              </div>

              <div className="bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-[calc(100dvh-132px)] w-full object-cover md:h-[360px]"
                />
              </div>

              <canvas ref={canvasRef} className="hidden" />

              <div className="flex items-center justify-center gap-3 px-4 py-4">
                <button
                  type="button"
                  onClick={closeCamera}
                  className="rounded-full border border-[#E5E7EB] px-5 py-2 text-[13px] font-medium text-[#111827] hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void capturePhoto()}
                  disabled={isSending || isPreviewSending}
                  className="rounded-full bg-[#007FFF] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#007FFF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Capture
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
