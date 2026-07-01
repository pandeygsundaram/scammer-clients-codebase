"use client";

import {
  Camera,
  FileText,
  Image as ImageIcon,
  Mic,
  Plus,
  SendHorizontal,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ElementType,
  type KeyboardEvent,
} from "react";
import type { ChatMessage } from "./messages.types";

type MediaMessageType = "image" | "audio" | "file";
type AttachmentType = MediaMessageType | "camera";

type MessageComposerProps = {
  onSendMessage: (content: string) => Promise<boolean>;
  onSendMedia: (
    file: File,
    messageType: MediaMessageType,
  ) => Promise<boolean>;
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

  // Backend does not have "video", so videos should go as file
  if (file.type.startsWith("video/")) {
    return "file";
  }

  if (selectedType === "camera") {
    return "image";
  }

  return selectedType as MediaMessageType;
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

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] =
    useState<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedAttachmentOption = ATTACHMENT_OPTIONS.find(
    (option) => option.type === selectedMediaType,
  );

  const currentAccept = selectedAttachmentOption?.accept ?? "*/*";

  const resetTextareaHeight = () => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "32px";
    textarea.style.overflowY = "hidden";
    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.border = "none";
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

  const handleMessageChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    setMessage(event.target.value);

    const textarea = event.target;

    textarea.style.height = "auto";

    const lineHeight = 20;
    const verticalPadding = 8;
    const maxHeight = lineHeight * 3 + verticalPadding;

    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      maxHeight,
    )}px`;

    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";

    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.border = "none";
  };

  const handleSubmit = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) {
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

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) => {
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

    if (!video || !canvas || isSending) {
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
      async (blob) => {
        if (!blob) {
          return;
        }

        const file = new File(
          [blob],
          `camera-${Date.now()}.jpg`,
          {
            type: "image/jpeg",
          },
        );

        const wasSent = await onSendMedia(file, "image");

        if (wasSent) {
          closeCamera();
        }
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

const handleFileChange = async (
  event: ChangeEvent<HTMLInputElement>,
) => {
  const file = event.target.files?.[0];

  if (!file || isSending) {
    return;
  }

  const messageType = getMediaMessageTypeFromFile(
    file,
    selectedMediaType,
  );

  await onSendMedia(file, messageType);

  event.target.value = "";
};

  const canSend = message.trim().length > 0 && !isSending;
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
          disabled={isSending || isEditMode}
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
                  onClick={() =>
                    handleAttachmentClick(option.type)
                  }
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
          className="hidden"
          onChange={handleFileChange}
        />

        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleMessageChange}
          onKeyDown={handleKeyDown}
          disabled={isSending}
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

      {isCameraOpen && (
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
                disabled={isSending}
                className="rounded-full bg-[#007FFF] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#007FFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Capture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
