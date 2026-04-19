"use client";

import { useDrag } from "react-dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Separator } from "@/components/ui/separator";
import {
  MapPin,
  Star,
  Calendar,
  MessageSquare,
  MoreVertical,
  Clock,
  Eye,
  Send,
  X,
  Plus,
  FileSignature,
  GripVertical,
} from "lucide-react";
import { STATUS_OPTIONS } from "./constants";
import type { PipelineApplication } from "./types";

const ITEM_TYPE = "application_card";

export interface DraggableCardProps {
  application: any;
  onSelect: (app: PipelineApplication) => void;
  onMove: (id: string, newStatus: string) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
  onInitiateAgreement?: (applicationId: string) => void;
  getAgreementBadge?: (status?: string) => React.ReactNode;
}

export function DraggableApplicationCard({
  application,
  onSelect,
  onMove,
  onInitiateAgreement,
  getAgreementBadge,
}: DraggableCardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ITEM_TYPE,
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
      <Card
        className="cursor-move hover:shadow-md transition-all hover:scale-[1.01] bg-white group"
        onClick={() => onSelect(application)}
      >
        <CardContent className="p-3">
          <div className="space-y-2.5">
            <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-3.5 h-3.5 text-gray-400" />
            </div>

            <div className="flex items-start gap-3">
              <Avatar className="w-10 h-10 shrink-0 ring-2 ring-gray-100">
                <AvatarImage src={application.user_details.image} />
                <AvatarFallback className="text-xs font-medium">
                  {application.user_details?.screen_name}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm truncate leading-snug">
                    {application.user_details?.screen_name}
                  </h4>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 hover:bg-slate-100 rounded p-1 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-80 p-3"
                      align="end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-sm">
                            Send Message
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {application.applicant.screen_name}
                          </Badge>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                          <Label htmlFor="msg-subj-det" className="text-xs">
                            Subject
                          </Label>
                          <Input
                            id="msg-subj-det"
                            placeholder="Message subject..."
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="msg-body-det" className="text-xs">
                            Message
                          </Label>
                          <Textarea
                            id="msg-body-det"
                            placeholder="Type your message here..."
                            className="min-h-[100px] text-xs resize-none"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <Button size="sm" className="flex-1 h-8 text-xs">
                            <Send className="w-3 h-3 mr-1.5" /> Send Message
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span>
                    {application.use_details.playing_age_min}-
                    {application.use_details.playing_age_max} yrs
                  </span>
                  <span className="text-gray-300">•</span>
                  <span>{application.gender}</span>
                </div>
              </div>
              {application.rating != null && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-md border border-amber-200">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span className="text-[10px] font-semibold">
                    {application.rating}
                  </span>
                </div>
              )}
            </div>

            {application.agreementStatus &&
              getAgreementBadge?.(application.agreementStatus)}

            <div className="space-y-1 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                <p className="text-xs font-medium text-gray-900 truncate">
                  {application.roleName}
                </p>
              </div>
              <p className="text-[11px] text-muted-foreground truncate pl-3">
                {application.projectTitle}
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <MapPin className="w-3 h-3 shrink-0 text-gray-400" />
                <span className="truncate">{application.location}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-2">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="whitespace-nowrap">
                  {new Date(application.appliedDate).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric" },
                  )}
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-gray-100">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs font-medium hover:bg-gray-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-3.5 h-3.5 mr-1.5" /> Actions
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-52 p-2" align="start">
                  <div className="space-y-0.5">
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Eye className="w-4 h-4 text-gray-600" /> View Details
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Calendar className="w-4 h-4 text-gray-600" /> Schedule
                      Audition
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Send className="w-4 h-4 text-gray-600" /> Send Email
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <MessageSquare className="w-4 h-4 text-gray-600" /> Add
                      Note
                    </button>
                    <Separator className="my-1.5" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onInitiateAgreement?.(application.id);
                      }}
                      className="w-full text-left px-3 py-2.5 text-sm hover:bg-blue-50 text-blue-600 rounded-md flex items-center gap-3 font-medium transition-colors"
                    >
                      <FileSignature className="w-4 h-4" /> Generate Agreement
                    </button>
                    <Separator className="my-1.5" />
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-red-50 text-red-600 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <X className="w-4 h-4" /> Reject Application
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
              <Select
                value={application.status}
                onValueChange={(value) => onMove(application.id, value)}
              >
                <SelectTrigger
                  className="h-8 text-xs font-medium flex-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem
                      key={o.value}
                      value={o.value}
                      className="text-sm"
                    >
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export type CompactCardProps = DraggableCardProps;

export function CompactApplicationCard({
  application,
  onSelect,
  onMove,
  onInitiateAgreement,
  getAgreementBadge,
}: CompactCardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ITEM_TYPE,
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
      <Card
        className="cursor-move mt-3 hover:shadow-md transition-all hover:bg-slate-50 bg-white group"
        onClick={() => onSelect(application)}
      >
        <CardContent className="p-2 flex items-center gap-2">
          <div className="cursor-grab text-gray-300 hover:text-gray-500 -ml-1">
            <GripVertical className="w-3.5 h-3.5" />
          </div>
          <Avatar className="w-8 h-8 shrink-0 ring-1 ring-slate-100">
            <AvatarImage src={application.user_details.image} />
            <AvatarFallback className="text-[10px] font-medium">
              {application.user_details?.screen_name}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs truncate text-slate-900 text-[12px] font-bold">
                {application.user_details?.screen_name}
              </h4>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 hover:bg-slate-100 rounded p-0.5 transition-colors text-[20px]"
                  >
                    <MessageSquare className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                  </button>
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
                        {application.applicant?.screen_name}
                      </Badge>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <Label htmlFor="message-subject" className="text-xs">
                        Subject
                      </Label>
                      <Input
                        id="message-subject"
                        placeholder="Message subject..."
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message-body" className="text-xs">
                        Message
                      </Label>
                      <Textarea
                        id="message-body"
                        placeholder="Type your message here..."
                        className="min-h-[100px] text-xs resize-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <Button size="sm" className="flex-1 h-8 text-xs">
                        <Send className="w-3 h-3 mr-1.5" /> Send Message
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="mt-0.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="text-[11px] flex items-center gap-1">
                  {/* {application.experience?.match(/(\d+)/)?.[0]
                    ? `${application.experience.match(/(\d+)/)?.[0]} Yrs`
                    : application.experience} */}
                  {application.user_details.cast_experiences.total_experience}
                  {" yrs"}
                </span>
                <span>•</span>
                <span className="truncate text-[12px]">
                  {application.user_details.city}
                </span>
              </div>
            </div>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-slate-400 hover:text-slate-700"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-1" align="end">
              <div className="space-y-0.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(application);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-100 rounded flex items-center gap-2 text-slate-700"
                >
                  <Eye className="w-3.5 h-3.5" /> View Details
                </button>
                <button className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-100 rounded flex items-center gap-2 text-slate-700">
                  <Send className="w-3.5 h-3.5" /> Send Message
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onInitiateAgreement?.(application.id);
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 rounded flex items-center gap-2 text-blue-600"
                >
                  <FileSignature className="w-3.5 h-3.5" /> Generate Agreement
                </button>
                <Separator className="my-1" />
                <Select
                  value={application.status}
                  onValueChange={(v) => onMove(application.id, v)}
                >
                  <SelectTrigger className="h-7 text-xs w-full border-0 p-2 hover:bg-slate-100 justify-start">
                    Move Application...
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((o) => (
                      <SelectItem
                        key={o.value}
                        value={o.value}
                        className="text-xs"
                      >
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </PopoverContent>
          </Popover>
        </CardContent>
      </Card>
    </div>
  );
}

export const APPLICATION_CARD_ITEM_TYPE = ITEM_TYPE;
