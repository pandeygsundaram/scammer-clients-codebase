"use client";

import { Edit2, CheckCircle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { PHASE_COLORS, STATUS_STYLES } from "./scheduleConstants";
import type { ScheduleEvent } from "./scheduleTypes";
import { format, differenceInDays, parseISO } from "date-fns";

interface Props {
  event: ScheduleEvent;
  onClose: () => void;
  onEdit: () => void;
}

const PHASE_ICONS: Record<string, string> = {
  "Development": "D",
  "Pre-Production": "P",
  "Production": "Pr",
  "Post-Production": "Po",
  "Censor & Upload": "C",
  "Marketing": "M",
  "Release": "R",
};

export default function EventDetailDialog({ event, onClose, onEdit }: Props) {
  const statusStyle = STATUS_STYLES[event.status] ?? STATUS_STYLES["In Progress"];
  const phaseColor = PHASE_COLORS[event.phase] ?? "#6b7280";
  const dayCount = differenceInDays(parseISO(event.endDate), parseISO(event.startDate)) + 1;
  const doneTasks = event.tasks.filter((t) => t.done).length;

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0">
        <VisuallyHidden>
          <DialogTitle>{event.name}</DialogTitle>
        </VisuallyHidden>
        {/* Header */}
        <div className="px-6 pt-6 pb-5 border-b border-gray-100">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 leading-tight">{event.name}</h2>
              <div className="flex items-center gap-3 mt-2">
                <span
                  className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide"
                  style={{ background: statusStyle.bg, color: statusStyle.text }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: statusStyle.dot }}
                  />
                  {event.status}
                </span>
                <span className="text-xs text-gray-400">Updated 2h ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {/* Phase + Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Production Phase</p>
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: phaseColor }}
                >
                  {PHASE_ICONS[event.phase] ?? "P"}
                </div>
                <span className="text-sm font-semibold text-gray-800">{event.phase}</span>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Category</p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-800">{event.category}</span>
              </div>
            </div>
          </div>

          {/* Timeframe */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Timeframe</p>
            <div className="flex items-center gap-4 border border-gray-100 rounded-xl p-4 bg-gray-50">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Start</p>
                <p className="text-base font-bold text-gray-900 mt-0.5">
                  {format(parseISO(event.startDate), "MMM d, yyyy")}
                </p>
              </div>
              <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase">End</p>
                <p className="text-base font-bold text-gray-900 mt-0.5">
                  {format(parseISO(event.endDate), "MMM d, yyyy")}
                </p>
              </div>
              <div className="ml-auto bg-gray-900 text-white text-xs font-bold px-3 py-2 rounded-lg">
                {dayCount} DAYS
              </div>
            </div>
          </div>

          {/* Tasks */}
          {event.tasks.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Sequence Tasks</p>
                <span className="text-xs text-gray-400">{event.tasks.length} total</span>
              </div>
              <div className="space-y-2">
                {event.tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-2">
                    <CheckCircle className={`w-4 h-4 flex-shrink-0 ${task.done ? "text-green-500" : "text-gray-300"}`} />
                    <span className={`text-sm ${task.done ? "line-through text-gray-400" : "text-gray-700"}`}>
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assigned Crew */}
          {event.assignedMembers.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-3">Assigned Crew</p>
              <div className="grid grid-cols-2 gap-2">
                {event.assignedMembers.map((m) => (
                  <div key={m} className="flex items-center gap-2 border border-gray-100 rounded-xl p-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-500 flex-shrink-0">
                      {m[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{m}</p>
                    </div>
                  </div>
                ))}
                <button className="flex items-center justify-center gap-1 border border-dashed border-gray-200 rounded-xl p-3 text-xs text-gray-400 hover:border-blue-300 hover:text-blue-500 transition cursor-pointer">
                  + Assign More
                </button>
              </div>
            </div>
          )}

          {/* Notes */}
          {event.notes && (
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Notes</p>
              <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-xl p-3">{event.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <button
            onClick={onEdit}
            className="flex items-center gap-2 border border-gray-200 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 transition cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
            Edit Details
          </button>
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 transition cursor-pointer">
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
