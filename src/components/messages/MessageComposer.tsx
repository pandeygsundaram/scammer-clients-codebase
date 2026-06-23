"use client";

import {
  Camera,
  FileText,
  Image as ImageIcon,
  Mic,
  Plus,
  SendHorizontal,
} from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";

type MediaMessageType = "image" | "audio" | "file";

type MessageComposerProps = {
  onSendMessage: (content: string) => Promise<boolean>;
  onSendMedia: (
    file: File,
    messageType: MediaMessageType,
  ) => Promise<boolean>;
  isSending?: boolean;
};

const ATTACHMENT_OPTIONS: {
  label: string;
  type: MediaMessageType;
  icon: React.ElementType;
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
    type: "image",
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

export function MessageComposer({
  onSendMessage,
  onSendMedia,
  isSending = false,
}: MessageComposerProps) {
  const [message, setMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedMediaType, setSelectedMediaType] =
    useState<MediaMessageType>("file");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) {
      return;
    }

    const wasSent = await onSendMessage(trimmedMessage);

    if (wasSent) {
      setMessage("");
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

  const handleAttachmentClick = (
    type: MediaMessageType,
  ) => {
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

    await onSendMedia(file, selectedMediaType);

    event.target.value = "";
  };

  const canSend =
    message.trim().length > 0 && !isSending;

  const currentAccept =
    ATTACHMENT_OPTIONS.find(
      (option) => option.type === selectedMediaType,
    )?.accept ?? "*/*";

  return (
    <div className="shrink-0 bg-white px-4 py-3">
      <div className="relative flex min-h-[44px] items-end rounded-[22px] border border-[#E5E7EB] bg-white px-2 py-1.5 shadow-[0px_1px_2px_0px_#0000000D]">
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          disabled={isSending}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#111827] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Add attachment"
        >
          <Plus size={18} />
        </button>

        {isMenuOpen && (
          <div className="absolute bottom-[52px] left-0 z-50 w-[190px] overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white py-1.5 shadow-[0px_10px_25px_-5px_#00000026,0px_8px_10px_-6px_#0000001A]">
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
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          onKeyDown={handleKeyDown}
          disabled={isSending}
          rows={1}
          placeholder="Ask anything"
          className="max-h-28 min-h-8 flex-1 resize-3 bg-transparent px-2 py-1 text-[13px] leading-5 text-[#111827] outline-none placeholder:text-[#8A9099] disabled:cursor-not-allowed"
        />

        <button
          type="button"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#111827] transition hover:bg-slate-100"
          aria-label="Voice message"
        >
          <Mic size={16} />
        </button>

        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!canSend}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
            canSend
              ? "bg-[#16A34A] text-white hover:bg-[#15803D]"
              : "bg-black text-white"
          }`}
          aria-label="Send message"
        >
          <SendHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}