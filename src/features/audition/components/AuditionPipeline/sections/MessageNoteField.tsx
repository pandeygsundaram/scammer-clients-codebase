"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type MessageNoteFieldProps = {
  subject: string;
  message: string;
  subjectPlaceholder?: string;
  messagePlaceholder?: string;
  onSubjectChange: (value: string) => void;
  onMessageChange: (value: string) => void;
};

export function MessageNoteField({
  subject,
  message,
  subjectPlaceholder = "Subject",
  messagePlaceholder = "Write message...",
  onSubjectChange,
  onMessageChange,
}: MessageNoteFieldProps) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-slate-700">
          Subject
        </Label>
        <Input
          value={subject}
          onChange={(event) =>
            onSubjectChange(event.target.value)
          }
          placeholder={subjectPlaceholder}
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-semibold text-slate-700">
            Message Note
          </Label>
          <span className="text-[10px] text-slate-400">
            Brief descriptive • Max 600 characters
          </span>
        </div>

        <textarea
          value={message}
          onChange={(event) =>
            onMessageChange(event.target.value.slice(0, 600))
          }
          placeholder={messagePlaceholder}
          className="min-h-[96px] w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}