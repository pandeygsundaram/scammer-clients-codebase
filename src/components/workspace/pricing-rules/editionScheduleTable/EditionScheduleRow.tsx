import {
  AlertTriangle,
  CalendarIcon,
  CheckCircle2,
  Clock,
  Edit2,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/single-calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

import { BASE_EXAMPLE_PRICE } from "../pricing.constants";
import {
  formatDateDisplay,
  getMultiplierLabel,
  toISODate,
} from "../pricing.helpers";
import type {
  DeadlineInfo,
  EditionEditState,
  UIScheduleEntry,
} from "../pricing.types";
import { Calendar2 } from "@/components/ui/Calendar2";
import { useState } from "react";

interface EditionScheduleRowProps {
  entry: UIScheduleEntry;
  index: number;
  bucket: "expired" | "upcoming";
  editState: EditionEditState;
  deletingId: string | null;
  togglingId: string | null;
  isSavingEdit: boolean;
  deadline: DeadlineInfo | null;
  onEditStateChange: (state: EditionEditState) => void;
  onStartEdit: (entry: UIScheduleEntry) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onToggleActive: (entry: UIScheduleEntry) => void;
}

export function EditionScheduleRow({
  entry,
  index,
  bucket,
  editState,
  deletingId,
  togglingId,
  isSavingEdit,
  deadline,
  onEditStateChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onToggleActive,
}: EditionScheduleRowProps) {
  const isEditing = editState.id === entry.id;
  const [editDateOpen, setEditDateOpen] = useState(false);
  const isDeleting = deletingId === entry.id;
  const isToggling = togglingId === entry.id;
  const displayMult = isEditing
    ? parseFloat(editState.multiplier) || 1.0
    : entry.price_multiplier;
  const busyOther =
    (!!editState.id && editState.id !== entry.id) ||
    (!!deletingId && deletingId !== entry.id);

  return (
    <div
      className={`px-5 py-3 grid grid-cols-12 gap-3 items-center text-sm transition-all duration-200 ${
        isDeleting
          ? "opacity-25 pointer-events-none"
          : entry.isOptimistic
            ? "opacity-60"
            : bucket === "expired"
              ? "bg-red-50/30 opacity-60"
              : index % 2 === 0
                ? "bg-white"
                : "bg-slate-50/30"
      }`}
    >
      <div className="col-span-3 font-medium">
        {isEditing ? (
          <Input
            value={editState.name}
            onChange={(e) =>
              onEditStateChange({ ...editState, name: e.target.value })
            }
            className="h-7 text-xs bg-white rounded-[8px] border-[#4880FF]"
            autoFocus
          />
        ) : (
          <span
            className={
              bucket === "expired"
                ? "line-through text-slate-400"
                : "text-slate-800"
            }
          >
            {entry.name}
          </span>
        )}
      </div>

      <div className="col-span-2">
        {isEditing ? (
          <Popover open={editDateOpen} onOpenChange={setEditDateOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="h-8 w-full justify-start text-xs bg-white border-slate-200 hover:border-[#4880FF]"
              >
                <CalendarIcon size={11} className="mr-1 text-slate-400" />

                {editState.date ? (
                  <span className="text-slate-800">
                    {formatDateDisplay(toISODate(editState.date))}
                  </span>
                ) : (
                  <span className="text-slate-400">Pick date</span>
                )}
              </Button>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              sideOffset={6}
              className="w-auto p-0 bg-white rounded-xl border border-slate-200 shadow-lg z-[9999]"
            >
              <Calendar2
                mode="single"
                selected={editState.date ?? undefined}
                onSelect={(date) => {
                  if (!date) return;

                  onEditStateChange({
                    ...editState,
                    date,
                  });

                  setEditDateOpen(false);
                }}
                disabled={(date) =>
                  date < new Date(new Date().setHours(0, 0, 0, 0))
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
        ) : (
          <>
            <div
              className={`flex items-center gap-1.5 text-xs ${
                bucket === "expired" ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <Clock
                size={12}
                className={
                  bucket === "expired" ? "text-red-300" : "text-slate-400"
                }
              />
              {formatDateDisplay(entry.start_date)}
            </div>

            {deadline && (
              <div
                className={`flex items-center gap-1 mt-1 ${
                  deadline.isPast ? "text-red-500" : "text-amber-600"
                }`}
              >
                <AlertTriangle size={10} className="shrink-0" />
                <span className="text-[10px]">Book by: {deadline.str}</span>
              </div>
            )}
          </>
        )}
      </div>

      <div className="col-span-2 flex justify-center">
        {bucket === "expired" ? (
          <Badge
            variant="outline"
            className="text-[10px] border-red-200 bg-red-50 text-red-500 px-2.5 py-0.5"
          >
            Expired
          </Badge>
        ) : deadline?.isPast ? (
          <div className="flex flex-col items-center gap-0.5">
            <Badge
              variant="outline"
              className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-600 px-2.5 py-0.5"
            >
              Upcoming
            </Badge>
            <Badge
              variant="outline"
              className="text-[9px] border-red-200 bg-red-50 text-red-500 px-1.5 py-0"
            >
              Deadline Passed
            </Badge>
          </div>
        ) : (
          <Badge
            variant="outline"
            className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-600 px-2.5 py-0.5"
          >
            Upcoming
          </Badge>
        )}
      </div>

      <div className="col-span-2 flex justify-center">
        <div className="flex flex-col items-center gap-0.5">
          {isEditing ? (
            <Input
              type="number"
              step="0.05"
              min="0.1"
              max="10"
              value={editState.multiplier}
              onChange={(e) =>
                onEditStateChange({ ...editState, multiplier: e.target.value })
              }
              className="h-8 w-20 text-center text-xs font-semibold bg-slate-50 rounded-[8px] border-slate-200 focus:border-[#4880FF]"
            />
          ) : (
            <span className="text-xs font-semibold text-slate-700">
              {entry.price_multiplier}×
            </span>
          )}

          <span
            className={`text-[10px] font-medium ${
              displayMult > 1
                ? "text-[#4880FF]"
                : displayMult < 1
                  ? "text-emerald-600"
                  : "text-slate-400"
            }`}
          >
            {getMultiplierLabel(displayMult)}
          </span>
        </div>
      </div>

      <div className="col-span-1 text-right">
        <span
          className={`text-sm font-medium ${
            bucket === "expired"
              ? "text-slate-400"
              : entry.price_multiplier > 1
                ? "text-[#4880FF]"
                : entry.price_multiplier < 1
                  ? "text-emerald-600"
                  : "text-slate-700"
          }`}
        >
          ₹
          {(BASE_EXAMPLE_PRICE * entry.price_multiplier).toLocaleString(
            "en-IN",
          )}
        </span>
      </div>

      <div className="col-span-1 flex justify-center">
        {bucket === "upcoming" ? (
          isToggling ? (
            <Loader2 size={14} className="animate-spin text-[#4880FF]" />
          ) : (
            <Switch
              checked={entry.is_active}
              onCheckedChange={() => onToggleActive(entry)}
              disabled={busyOther || isSavingEdit}
              className="scale-75 data-[state=checked]:bg-[#000000] bg-slate-400"
            />
          )
        ) : (
          <span className="text-[10px] text-slate-400">—</span>
        )}
      </div>

      <div className="col-span-1 flex justify-center gap-1">
        {bucket === "upcoming" ? (
          isEditing ? (
            <>
              <button
                onClick={() => onSaveEdit(entry.id)}
                disabled={isSavingEdit}
                className="p-1 rounded hover:bg-emerald-50 text-emerald-500 hover:text-emerald-600 transition-colors disabled:opacity-50"
                title="Save"
              >
                {isSavingEdit ? (
                  <Loader2 size={22} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={22} />
                )}
              </button>

              <button
                onClick={onCancelEdit}
                disabled={isSavingEdit}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                title="Cancel"
              >
                <X size={14} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onStartEdit(entry)}
                disabled={busyOther || isToggling}
                className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-[#4880FF] transition-colors disabled:opacity-40"
                title="Edit"
              >
                <Edit2 size={13} />
              </button>

              <button
                onClick={() => onDelete(entry.id, entry.name)}
                disabled={busyOther || isToggling}
                className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40"
                title="Delete"
              >
                {isDeleting ? (
                  <Loader2 size={13} className="animate-spin text-red-400" />
                ) : (
                  <Trash2 size={13} />
                )}
              </button>
            </>
          )
        ) : (
          <span className="text-[10px] text-slate-400">—</span>
        )}
      </div>
    </div>
  );
}
