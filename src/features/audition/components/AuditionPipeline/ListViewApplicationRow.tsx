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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Briefcase,
  MapPin,
  Clock,
  Eye,
  MessageSquare,
  Send,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_OPTIONS } from "./constants";
import { APPLICATION_CARD_ITEM_TYPE } from "./ApplicationCard";
import { mapRawToPipelineApplication } from "@/features/audition/lib/utils/audition";

export interface ListViewApplicationRowProps {
  subapplication: any;
  onSelect: (app: any) => void;
  onMove: (id: string, newStatus: string) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
}

export function ListViewApplicationRow({
  subapplication,
  onSelect,
  onMove,
  isSelected,
  onToggleSelect,
}: ListViewApplicationRowProps) {
  const application = mapRawToPipelineApplication(subapplication) || null;

  const [{ isDragging }, drag] = useDrag(() => ({
    type: APPLICATION_CARD_ITEM_TYPE,
    item: { id: application.id, status: application.status },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  }));

  return (
    <div
      ref={(node) => {
        drag(node);
      }}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div
        className={cn(
          "flex items-center gap-16 justify-start px-5 py-3.5 bg-white hover:bg-slate-50/80 transition-all cursor-pointer group relative",
          "border-b border-slate-100/80",
          isSelected && "bg-blue-50/40 hover:bg-blue-50/60 border-blue-100",
        )}
        onClick={() => onSelect(application)}
      >
        {onToggleSelect && (
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggleSelect(application.id)}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0"
          />
        )}

        <div className="flex items-center gap-3.5 shrink-0">
          <Avatar className="w-10 h-10 border-2 border-slate-200 shadow-sm ring-1 ring-slate-100">
            <AvatarImage src={application.applicantPhoto} />
            <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-50 text-slate-700 font-semibold text-sm">
              {application.applicantName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="font-semibold text-[13px] text-slate-900 truncate leading-tight mb-1">
              {application.applicantName}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="font-medium">
                {application.ageMin && application.ageMax
                  ? `${application.ageMin}-${application.ageMax} yrs`
                  : "—"}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="capitalize">{application.gender}</span>
            </div>
          </div>
        </div>

        <div className=" shrink-0 text-[13px] text-slate-600 flex items-center gap-2">
          <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {typeof application.experience === "string" &&
            /\d+/.test(application.experience)
              ? `${application.experience.match(/\d+/)?.[0]}`
              : String(application.experience ?? "—")}
            {" yrs"}
          </span>
        </div>

        <div className=" shrink-0 text-[13px] text-slate-600 flex items-center gap-2.5">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">{application.location || "—"}</span>
        </div>

        <div className=" shrink-0 text-[12px] text-slate-500 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {application.appliedDate
              ? new Date(application.appliedDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "—"}
          </span>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <Select
            value={application.status}
            onValueChange={(value) => onMove(application.id, value)}
          >
            <SelectTrigger
              className="h-8 w-[140px] text-xs bg-white border-slate-200 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <MessageSquare className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-3"
              align="end"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Send Message</h3>
                  <Badge variant="outline" className="text-xs">
                    {application.applicantName}
                  </Badge>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="msg-subj-list" className="text-xs">
                    Subject
                  </Label>
                  <Input
                    id="msg-subj-list"
                    placeholder="Message subject..."
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="msg-body-list" className="text-xs">
                    Message
                  </Label>
                  <Textarea
                    id="msg-body-list"
                    placeholder="Type your message here..."
                    className="min-h-[100px] text-xs resize-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <Button size="sm" className="flex-1 h-8 text-xs">
                    <Send className="w-3 h-3 mr-1.5" /> Send Message
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs">
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(application);
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
