"use client";

import { CalendarIcon } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Section2Props = {
  projectName: string;
  setProjectName: (projectName: string) => void;
  issueDate: string;
  formatDate(d: string): string;
  setIssueDate: (date: string) => void;
  poNumber: string;
  setPoNumber: (poNumber: string) => void;
  setDueDateDays: (days: string) => void;
  dueDateDays: string;
  dueDate: string;
};

export const Section2 = ({
  projectName,
  setProjectName,
  issueDate,
  setIssueDate,
  poNumber,
  setPoNumber,
  setDueDateDays,
  dueDateDays,
  formatDate,
  dueDate,
}: Section2Props) => {
  return (
    <section>
      <SectionLabel icon={CalendarIcon} label="Project & Dates" number={2} />

      <div className="space-y-2.5">
        <div className="space-y-1">
          <Label className="text-[11px] text-zinc-400">Project Name *</Label>
          <Input
            placeholder="e.g., Album Mastering — Midnight Echoes"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="h-8 rounded-lg text-[13px] border-zinc-200"
          />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Issue Date</Label>
            <Input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">Payment Due</Label>
            <Select value={dueDateDays} onValueChange={setDueDateDays}>
              <SelectTrigger className="h-8 rounded-lg text-[13px] border-zinc-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-lg z-[300]">
                <SelectItem value="7" className="text-[13px]">
                  Net 7
                </SelectItem>
                <SelectItem value="15" className="text-[13px]">
                  Net 15
                </SelectItem>
                <SelectItem value="30" className="text-[13px]">
                  Net 30
                </SelectItem>
                <SelectItem value="45" className="text-[13px]">
                  Net 45
                </SelectItem>
                <SelectItem value="60" className="text-[13px]">
                  Net 60
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-zinc-400">
              Link to Booking (Optional)
            </Label>
            <Input
              placeholder="e.g., BK-2026-0012"
              value={poNumber}
              onChange={(e) => setPoNumber(e.target.value)}
              className="h-8 rounded-lg text-[13px] border-zinc-200"
            />
          </div>
        </div>
        {/* Date preview pill */}
        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
          <CalendarIcon className="h-3 w-3" />
          <span>{formatDate(issueDate)}</span>
          <span>→</span>
          <span>Due {formatDate(dueDate)}</span>
        </div>
      </div>
    </section>
  );
};
