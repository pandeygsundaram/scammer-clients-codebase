"use client";

import { useDrag } from "react-dnd";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Briefcase,
  MapPin,
  Clock,
  Eye,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_OPTIONS } from "../domain/constants";
import { APPLICATION_CARD_ITEM_TYPE } from "./ApplicationCard";
import type { PipelineApplication } from "../domain/types";
import {
  formatApplicationDate,
  getApplicationInitials,
  normalizeApplication,
} from "../domain/types";

export interface ListViewApplicationRowProps {
  subapplication: PipelineApplication | Record<string, unknown>;
  onSelect: (app: PipelineApplication) => void;
  onMove: (id: string, newStatus: string) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
  onMessage: (application: PipelineApplication) => void;
}

export function ListViewApplicationRow({
  subapplication,
  onSelect,
  onMove,
  isSelected,
  onToggleSelect,
  onMessage,
}: ListViewApplicationRowProps) {
  const application = normalizeApplication(subapplication);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: APPLICATION_CARD_ITEM_TYPE,
      item: { id: application.id, status: application.status },
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [application.id, application.status],
  );

  const experienceValue =
    typeof application.experience === "string" &&
    /\d+/.test(application.experience)
      ? application.experience.match(/\d+/)?.[0]
      : application.totalExperience ?? application.experience ?? "—";

  return (
    <div
      ref={(node) => {
        drag(node);
      }}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      className={cn(
        "grid grid-cols-[32px_minmax(220px,1.4fr)_160px_minmax(200px,1fr)_120px_230px] items-center px-5 py-3 bg-white border-b border-slate-100 transition-colors cursor-pointer hover:bg-slate-50",
        isSelected && "bg-blue-50/50 hover:bg-blue-50 border-blue-100",
      )}
      onClick={() => onSelect(application)}
    >
      <div>
        {onToggleSelect && (
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggleSelect(application.id)}
            onClick={(e) => e.stopPropagation()}
            className="h-4 w-4"
          />
        )}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="h-10 w-10 shrink-0 border border-slate-200 shadow-sm">
          <AvatarImage src={application.applicantPhoto} />
          <AvatarFallback className="bg-slate-100 text-xs font-semibold text-slate-700">
            {getApplicationInitials(application.applicantName)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold leading-tight text-slate-900">
            {application.applicantName || "—"}
          </div>

          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
            <span>
              {application.ageMin && application.ageMax
                ? `${application.ageMin}-${application.ageMax} yrs`
                : "—"}
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="capitalize">{application.gender || "—"}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[13px] text-slate-600">
        <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>{experienceValue} yrs</span>
      </div>

      <div className="flex min-w-0 items-center gap-2 text-[13px] text-slate-600">
        <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="truncate">{application.location || "—"}</span>
      </div>

      <div className="flex items-center gap-2 text-[12px] text-slate-500">
        <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>{formatApplicationDate(application.appliedDate)}</span>
      </div>

      <div
        className="flex items-center justify-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <Select
          value={application.status}
          onValueChange={(value) => onMove(application.id, value)}
        >
          <SelectTrigger className="h-9 w-[120px] rounded-md border-slate-200 bg-white text-xs font-medium shadow-sm hover:border-slate-300 hover:bg-slate-50">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
          onClick={(event) => {
            event.stopPropagation();
            onMessage(application);
          }}
          aria-label={`Message ${application.applicantName}`}
        >
          <MessageSquare className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
          onClick={() => onSelect(application)}
        >
          <Eye className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}