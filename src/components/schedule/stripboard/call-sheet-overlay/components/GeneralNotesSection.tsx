"use client";

import { useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { callSheetTableSectionClass } from "@/components/schedule/stripboard/callSheetUtils";
import type { AttachmentFile } from "../types";

interface Props {
  notes: string;
  attachments: AttachmentFile[];
  onNotesChange: (value: string) => void;
  onAttach: (files: FileList | null) => void;
  onDeleteAttachment: (attachment: AttachmentFile) => void;
}

export default function GeneralNotesSection({
  notes,
  attachments,
  onNotesChange,
  onAttach,
  onDeleteAttachment,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={callSheetTableSectionClass}>
      <div className="mb-2 flex w-full items-center justify-between">
        <p className="text-xs font-black text-gray-900 uppercase tracking-wide">
          General Notes / Agenda
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <span
            style={{
              position: "relative",
              width: 90,
              height: 15,
              fontFamily: "Poppins, sans-serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: 10,
              lineHeight: "15px",
              color: "#99A1AF",
            }}
          >
            File Size Max. 5MB
          </span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex shrink-0 items-center gap-1 text-xs font-black text-blue-500 cursor-pointer transition hover:text-blue-700"
          >
            <Paperclip className="w-3 h-3" /> Attach File
          </button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(event) => onAttach(event.target.files)}
      />

      <textarea
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        placeholder="Enter general notes for the entire crew..."
        rows={3}
        className="w-full border border-gray-800 rounded-none px-4 py-3 text-xs text-gray-900 placeholder:text-gray-500 placeholder:font-semibold outline-none focus:border-[#4880FF] transition resize-none bg-white shadow-none"
      />

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {attachments.map((attachment, index) => {
            const label = `Attachment ${index + 1}`;
            const isUrl = /^https?:\/\//i.test(attachment.url);

            return (
              <span
                key={`${attachment.id ?? attachment.url}-${index}`}
                className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded"
              >
                <Paperclip className="w-2.5 h-2.5 shrink-0" />
                {isUrl ? (
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {label}
                  </a>
                ) : (
                  <span>{label}</span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteAttachment(attachment)}
                  className="ml-0.5 text-blue-300 hover:text-red-500 transition-colors"
                  title="Remove attachment"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
