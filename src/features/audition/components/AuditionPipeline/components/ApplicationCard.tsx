"use client";

import { useRef } from "react";
import type { ElementType, ReactNode } from "react";
import { useDrag } from "react-dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  MapPin,
  Clock,
  MessageSquare,
  MoreVertical,
  Eye,
  Send,
  GripVertical,
  Briefcase,
  Star,
  X,
  ChevronRight,
  CalendarDays,
  RefreshCw,
  FileText,
  CheckSquare,
  Ban,
  LogOut,
  Hourglass,
} from "lucide-react";
import type { PipelineApplication } from "../domain/types";
import {
  formatApplicationDate,
  getApplicationInitials,
  normalizeApplication,
} from "../domain/types";

const ITEM_TYPE = "application_card";

type NotifyActionType =
  | "rejection_notice"
  | "callback_schedule"
  | "offer_terms"
  | "shooting_details"
  | "confirmation_message";

type CandidateMenuAction =
  | {
      type: "view";
      label: string;
      icon: ElementType;
      className?: string;
    }
  | {
      type: "move";
      label: string;
      icon: ElementType;
      targetStatus: string;
      className?: string;
    }
  | {
      type: "notify";
      label: string;
      icon: ElementType;
      notifyType: NotifyActionType;
      className?: string;
    }
  | {
      type: "section";
      label: string;
    }
  | {
      type: "divider";
    };

function getCandidateMenuActions(status: string): CandidateMenuAction[] {
  const viewAction: CandidateMenuAction = {
    type: "view",
    label: "View Profile",
    icon: Eye,
    className: "text-slate-700 hover:bg-slate-50",
  };

  switch (status) {
    case "pending":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Advance" },
        {
          type: "move",
          label: "Shortlist Applicant",
          icon: Star,
          targetStatus: "shortlisted_1",
          className: "text-fuchsia-600 hover:bg-fuchsia-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "shortlisted_1":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Advance" },
        {
          type: "move",
          label: "Move to 2nd Shortlist",
          icon: ChevronRight,
          targetStatus: "shortlisted_2",
          className: "text-indigo-600 hover:bg-indigo-50",
        },
        {
          type: "move",
          label: "Schedule Audition",
          icon: CalendarDays,
          targetStatus: "audition_scheduled",
          className: "text-purple-600 hover:bg-purple-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "shortlisted_2":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Advance" },
        {
          type: "move",
          label: "Schedule Audition",
          icon: CalendarDays,
          targetStatus: "audition_scheduled",
          className: "text-purple-600 hover:bg-purple-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "audition_scheduled":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Notify Cast/Crew" },
        {
          type: "notify",
          label: "Send Call Back Schedule",
          icon: Send,
          notifyType: "callback_schedule",
          className: "text-violet-600 hover:bg-violet-50",
        },
        { type: "section", label: "After Audition" },
        {
          type: "move",
          label: "Move to Callback",
          icon: RefreshCw,
          targetStatus: "negotiation_callback",
          className: "text-orange-600 hover:bg-orange-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "negotiation_callback":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Negotiation" },
        {
          type: "notify",
          label: "Send New Offer/Payments Terms",
          icon: FileText,
          notifyType: "offer_terms",
          className: "text-blue-600 hover:bg-blue-50",
        },
        { type: "divider" },
        { type: "section", label: "Confirm" },
        {
          type: "move",
          label: "Confirm Selection",
          icon: CheckSquare,
          targetStatus: "selected",
          className: "text-emerald-600 hover:bg-emerald-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "selected":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Notify Cast/Crew" },
        {
          type: "notify",
          label: "Send Shooting Details",
          icon: Send,
          notifyType: "shooting_details",
          className: "text-emerald-600 hover:bg-emerald-50",
        },
        {
          type: "notify",
          label: "Send Confirmation Message",
          icon: Star,
          notifyType: "confirmation_message",
          className: "text-emerald-600 hover:bg-emerald-50",
        },
        { type: "divider" },
        {
          type: "move",
          label: "Reject Application",
          icon: X,
          targetStatus: "rejected",
          className: "text-red-600 hover:bg-red-50",
        },
      ];

    case "rejected":
      return [
        viewAction,
        { type: "divider" },
        { type: "section", label: "Notify" },
        {
          type: "notify",
          label: "Send Rejection Notice",
          icon: MessageSquare,
          notifyType: "rejection_notice",
          className: "text-slate-700 hover:bg-slate-50",
        },
        {
          type: "move",
          label: "Reconsider / Re-Shortlist",
          icon: RefreshCw,
          targetStatus: "shortlisted_1",
          className: "text-fuchsia-600 hover:bg-fuchsia-50",
        },
      ];

    default:
      return [viewAction];
  }
}

export interface DraggableCardProps {
  application: PipelineApplication | Record<string, unknown>;
  onSelect: (app: PipelineApplication) => void;
  onMove: (id: string, newStatus: string) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
  onInitiateAgreement?: (applicationId: string) => void;
  getAgreementBadge?: (status?: string) => ReactNode;
  onNotifyAction?: (applicationId: string, action: NotifyActionType) => void;
  currentStageValue?: string;
  onMessage?: (application: PipelineApplication) => void;
}

const REJECTED_PIPELINE_STATUSES = {
  rejected: { label: "Rejected", icon: Ban },
  withdrawn: { label: "Withdrawn", icon: LogOut },
  expired: { label: "Expired", icon: Hourglass },
} as const;

function CandidateCardInner({
  application,
  onSelect,
  onMove,
  onNotifyAction,
  getAgreementBadge,
  currentStageValue,
  compact = false,
  isSelected = false,
  onToggleSelect,
  onMessage,
}: DraggableCardProps & { compact?: boolean }) {
  const app = normalizeApplication(application);
  const chatApplication = {
    ...app,
    chatroom_slug: (application as PipelineApplication & {
      chatroom_slug?: string | null;
    }).chatroom_slug,
  };
  const menuStatus = currentStageValue || app.status;
  const menuActions = getCandidateMenuActions(menuStatus);
  const applicationStatus = String(app.status ?? "").toLowerCase();
  const rejectedPipelineStatus =
    currentStageValue === "rejected"
      ? REJECTED_PIPELINE_STATUSES[
          applicationStatus as keyof typeof REJECTED_PIPELINE_STATUSES
        ]
      : undefined;

  return (
    <Card
      className={`group cursor-move rounded-xl border bg-white shadow-sm transition-all hover:bg-slate-50 hover:shadow-md ${
        isSelected ? "border-blue-400 ring-1 ring-blue-200" : "border-slate-200"
      }`}
      onClick={() => onSelect(app)}
    >
      <CardContent className={compact ? "p-2" : "p-3"}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={isSelected ? "Deselect application" : "Select application"}
            onClick={(event) => {
              event.stopPropagation();
              onToggleSelect?.(app.id);
            }}
            className="cursor-grab rounded text-slate-300 hover:text-slate-600 group-hover:text-slate-500"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>

          <Avatar
            className={compact ? "h-8 w-8 shrink-0" : "h-10 w-10 shrink-0"}
          >
            <AvatarImage src={app.applicantPhoto} />
            <AvatarFallback className="text-[10px] font-semibold">
              {getApplicationInitials(app.applicantName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="truncate text-[12px] font-bold text-slate-900">
                {app.applicantName}
              </h4>

              <div className="flex shrink-0 items-center gap-1">
                {rejectedPipelineStatus && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-red-600">
                    <rejectedPipelineStatus.icon className="h-3.5 w-3.5" />
                    {rejectedPipelineStatus.label}
                  </span>
                )}
              <button
  type="button"
  onClick={(event) => {
    event.stopPropagation();
    onMessage?.(app);
  }}
  className="relative rounded p-1 pr-4 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  title="Messages"
  aria-label={`Message ${app.applicantName}`}
>
  <MessageSquare className="h-3.5 w-3.5" />

  {Number(app.unread_message_count || 0) > 0 && (
    <span className="absolute -right-1 top-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white">
      {Number(app.unread_message_count) > 99
        ? "99+"
        : app.unread_message_count}
    </span>
  )}
</button>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-slate-400 hover:text-slate-700"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent
                    className="w-56 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                    align="end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="space-y-0.5">
                      {menuActions.map((action, index) => {
                        if (action.type === "divider") {
                          return (
                            <div
                              key={`divider-${index}`}
                              className="my-1 border-t border-slate-100"
                            />
                          );
                        }

                        if (action.type === "section") {
                          return (
                            <div
                              key={`section-${action.label}-${index}`}
                              className="px-2 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                            >
                              {action.label}
                            </div>
                          );
                        }

                        const Icon = action.icon;

                        return (
                          <button
                            key={`${action.type}-${action.label}`}
                            type="button"
                            onClick={() => {
                              if (action.type === "view") {
                                onSelect(app);
                                return;
                              }

                              if (action.type === "move") {
                                onMove(app.id, action.targetStatus);
                                return;
                              }

                              if (action.type === "notify") {
                                onNotifyAction?.(app.id, action.notifyType);
                              }
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                              action.className ??
                              "text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span>{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              {app.ageMin && app.ageMax && (
                <>
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-3 w-3" />
                    {app.ageMin}-{app.ageMax} yrs
                  </span>
                  <span>•</span>
                </>
              )}

              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {app.totalExperience ?? app.experience ?? "0"} yrs
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{app.location}</span>
              </span>

              <span className="flex shrink-0 items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatApplicationDate(app.appliedDate)}
              </span>
            </div>

            {app.agreementStatus &&
              getAgreementBadge?.(app.agreementStatus) && (
                <div className="mt-2">
                  {getAgreementBadge(app.agreementStatus)}
                </div>
              )}

            {app.coverLetter && !compact && (
              <Badge
                variant="outline"
                className="mt-2 max-w-full truncate text-[10px]"
              >
                {app.coverLetter}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DraggableApplicationCard(props: DraggableCardProps) {
  const app = normalizeApplication(props.application);
  const dragRef = useRef<HTMLDivElement | null>(null);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ITEM_TYPE,
      item: { id: app.id, status: props.currentStageValue || app.status },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [app.id, app.status, props.currentStageValue],
  );

  drag(dragRef);

  return (
    <div ref={dragRef} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <CandidateCardInner
        {...props}
        application={{ ...props.application, ...app }}
      />
    </div>
  );
}

export type CompactCardProps = DraggableCardProps;

export function CompactApplicationCard(props: CompactCardProps) {
  const app = normalizeApplication(props.application);
  const dragRef = useRef<HTMLDivElement | null>(null);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ITEM_TYPE,
      item: { id: app.id, status: props.currentStageValue || app.status },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [app.id, app.status, props.currentStageValue],
  );

  drag(dragRef);
  return (
    <div ref={dragRef} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <CandidateCardInner
        {...props}
        application={{ ...props.application, ...app }}
        compact
      />
    </div>
  );
}

export const APPLICATION_CARD_ITEM_TYPE = ITEM_TYPE;