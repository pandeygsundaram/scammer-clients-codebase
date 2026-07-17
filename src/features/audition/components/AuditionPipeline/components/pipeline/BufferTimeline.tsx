"use client";

import { parseApiDate } from "../../domain/application-utils";

type BufferTimelineProps = {
  bufferDays: number;
  expiryDate?: string | null;
  bufferExtended: boolean;
  onExtend: () => void;
};

export function BufferTimeline({
  bufferDays,
  expiryDate,
  bufferExtended,
  onExtend,
}: BufferTimelineProps) {
  const parsedExpiryDate = parseApiDate(expiryDate);
  const formattedExpiryDate = parsedExpiryDate
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }).format(parsedExpiryDate)
    : "";

  const visible =
    (bufferExtended && Boolean(expiryDate)) || (!bufferExtended && bufferDays > 0);

  if (!visible) return null;

  return (
    <div className="-mt-1 flex min-h-5 items-center border-b border-indigo-300 px-2 pb-1 text-[10px] font-medium text-red-500">
      {bufferExtended ? (
        <span>Extended Buffer Timeline {formattedExpiryDate}</span>
      ) : (
        <span>
          Buffer Timeline of {bufferDays} {bufferDays === 1 ? "Day" : "Days"}
          <span className="text-slate-500"> · </span>
          <button
            type="button"
            className="font-semibold text-blue-600 hover:underline"
            onClick={onExtend}
          >
            Extend Timeline
          </button>
        </span>
      )}
    </div>
  );
}
