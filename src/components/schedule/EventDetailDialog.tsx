"use client";

import { Edit2, CheckCircle, Circle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { STATUS_STYLES } from "./scheduleConstants";
import type { ScheduleEvent } from "./scheduleTypes";
import { format, differenceInDays, parseISO } from "date-fns";

interface Props {
  event: ScheduleEvent;
  onClose: () => void;
  onEdit: () => void;
}

export default function EventDetailDialog({ event, onClose, onEdit }: Props) {
  const statusStyle = STATUS_STYLES[event.status] ?? STATUS_STYLES["In Progress"];
  const isInProgress = event.status === "In Progress";
  const dayCount = differenceInDays(parseISO(event.endDate), parseISO(event.startDate)) + 1;

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[100vw] max-w-[1360px] rounded-[24px] bg-[#FCFCFD] border border-[#ECEEF2] shadow-[0_18px_48px_rgba(15,23,42,0.12)] overflow-hidden p-0 max-h-[90vh] flex flex-col gap-0 [&>button]:hidden">
        <VisuallyHidden>
          <DialogTitle>{event.name}</DialogTitle>
        </VisuallyHidden>

        <div className="px-6 pt-6 pb-5 border-b border-[#F1F3F6]">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[24px] leading-[32px] font-[700] tracking-[-0.02em] text-[#2B3441]">
                {event.name}
              </h2>

              <div className="flex items-center gap-3 mt-3">
                <div className={`h-7 px-3 rounded-full border flex items-center gap-1.5 ${isInProgress ? "bg-[#DCE7F5] border-[#AFC8E8] text-[#0B63C9]" : statusStyle}`}>
                  <div className="w-2 h-2 rounded-full bg-current" />
                  <span className="text-[11px] font-[700] uppercase tracking-[0.04em]">
                    {event.status}
                  </span>
                </div>

                <span className="text-[14px] leading-[20px] font-[500] text-[#7B8794]">Updated 2h ago</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 space-y-8 overflow-y-auto">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3] mb-3">Production Phase</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-[10px] bg-[#EEF2F6] flex items-center justify-center text-[#5B6472]">⌁</div>
                <span className="text-[16px] leading-[22px] font-[600] text-[#2B3441]">{event.phase}</span>
              </div>
            </div>

            <div>
              <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3] mb-3">Category</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-[10px] bg-[#EEF2F6] flex items-center justify-center text-[#5B6472]">☰</div>
                <span className="text-[16px] leading-[22px] font-[600] text-[#2B3441]">{event.category}</span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3] mb-3">Timeframe</p>
            <div className="rounded-[18px] border border-[#EEF1F4] bg-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-10">
                <div>
                  <p className="text-[10px] font-[700] uppercase tracking-[0.05em] text-[#98A2B3] mb-1">Start</p>
                  <p className="text-[17px] leading-[24px] font-[700] text-[#2B3441]">{format(parseISO(event.startDate), "MMM d, yyyy")}</p>
                </div>

                <div className="text-[#C7CDD4] text-lg">→</div>

                <div>
                  <p className="text-[10px] font-[700] uppercase tracking-[0.05em] text-[#98A2B3] mb-1">End</p>
                  <p className="text-[17px] leading-[24px] font-[700] text-[#2B3441]">{format(parseISO(event.endDate), "MMM d, yyyy")}</p>
                </div>
              </div>

              <div className="px-3 py-2 rounded-[10px] bg-[#2B3441] text-white text-[11px] font-[700] uppercase tracking-[0.04em]">
                {dayCount} Days
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3]">Sequence Tasks</p>
              <div className="px-2 py-1 rounded-md bg-[#EEF2F6] text-[12px] leading-[16px] font-[700] text-[#7B8794]">{event.tasks.length} total</div>
            </div>

            <div className="space-y-3.5">
              {event.tasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3">
                  {task.done ? (
                    <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    </div>
                  ) : (
                    <Circle className="w-5 h-5 text-[#C7CDD4]" />
                  )}

                  <p className={`text-[15px] leading-[22px] font-[500] ${task.done ? "text-[#98A2B3] line-through" : "text-[#2B3441]"}`}>
                    {task.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3] mb-4">Assigned Crew</p>

            <div className="grid grid-cols-2 gap-3">
              {event.assignedMembers.map((m) => (
                <div key={m} className="rounded-[14px] border border-[#E8EBF0] bg-white p-3 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#D9DEE5] flex items-center justify-center text-sm font-semibold text-[#667085]">
                    {m[0]}
                  </div>

                  <div>
                    <p className="text-[15px] leading-[21px] font-[700] text-[#2B3441]">{m}</p>
                    <p className="text-[11px] leading-[16px] uppercase tracking-[0.05em] text-[#98A2B3] font-[700]">Crew</p>
                  </div>
                </div>
              ))}

              <button className="rounded-[14px] border border-dashed border-[#D8DEE6] bg-[#FCFCFD] flex items-center justify-center text-[13px] font-[700] uppercase tracking-[0.05em] text-[#7B8794] hover:bg-[#F8FAFC] transition">
                + Assign More
              </button>
            </div>
          </div>

          {event.notes && (
            <div>
                <p className="text-[12px] leading-[16px] font-[700] uppercase tracking-[0.06em] text-[#98A2B3] mb-3">Notes</p>
              <div className="rounded-[14px] border border-[#E8EBF0] bg-white p-3 text-[15px] leading-[24px] text-[#2B3441]">
                {event.notes}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-5 border-t border-[#F1F3F6] flex items-center justify-between bg-white">
          <button
            onClick={onEdit}
            className="h-11 px-6 rounded-[10px] border-2 border-[#BFD7F4] bg-white text-[#0B63C9] text-[14px] font-[700] hover:bg-[#F8FBFF] transition flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit Details
          </button>

          <button onClick={onClose} className="text-[14px] font-[600] text-[#667085] hover:text-[#2B3441] transition">
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
