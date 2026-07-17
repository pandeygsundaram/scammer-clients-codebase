"use client";

import { Edit2, Trash2, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import type { ScheduleEvent } from "./scheduleTypes";
import { format, differenceInDays, parseISO } from "date-fns";

interface Props {
  event: ScheduleEvent;
  onClose: () => void;
  onEdit: () => void;
  onDelete?: () => void;
}

const STATUS_CONFIG: Record<string, { bg: string; border: string; dot: string; text: string; label: string }> = {
  "In Progress":   { bg: "rgba(0,91,196,0.1)",   border: "rgba(0,91,196,0.2)",   dot: "#005BC4", text: "#005BC4", label: "IN PROGRESS" },
  "On Hold":       { bg: "rgba(234,88,12,0.1)",   border: "rgba(234,88,12,0.2)",  dot: "#EA580C", text: "#EA580C", label: "ON HOLD" },
  "Needs Review":  { bg: "rgba(202,138,4,0.1)",   border: "rgba(202,138,4,0.2)", dot: "#CA8A04", text: "#CA8A04", label: "NEEDS REVIEW" },
  "Completed":     { bg: "rgba(22,163,74,0.1)",   border: "rgba(22,163,74,0.2)",  dot: "#16A34A", text: "#16A34A", label: "COMPLETED" },
};

function isApiId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) || /^\d+$/.test(value);
}

export default function EventDetailDialog({ event, onClose, onEdit, onDelete }: Props) {
  const status = STATUS_CONFIG[event.status] ?? STATUS_CONFIG["In Progress"];
  const dayCount = differenceInDays(parseISO(event.endDate), parseISO(event.startDate)) + 1;
  const assignedMemberLabels = event.assignedMemberLabels?.length
    ? event.assignedMemberLabels
    : event.assignedMembers.filter((member) => !isApiId(member));
  const visibleTasks = Array.from(
    new Map(
      event.tasks
        .filter((task) => task.text.trim())
        .map((task) => [task.text.replace(/\s+/g, " ").trim().toLowerCase(), task])
    ).values()
  );

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="w-[100vw] p-0 flex flex-col gap-0 [&>button]:hidden overflow-hidden"
        style={{
          maxWidth: 580,
          background: "#FFFFFF",
          border: "1px solid rgba(169,180,185,0.2)",
          boxShadow: "0px 8px 30px rgba(0,0,0,0.12)",
          borderRadius: 8,
          height: 835,
          maxHeight: "90vh",
        }}
      >
        <VisuallyHidden>
          <DialogTitle>{event.name}</DialogTitle>
        </VisuallyHidden>

        {/* Modal Header */}
        <div
          className="flex flex-row justify-between items-start flex-shrink-0"
          style={{ padding: "24px 24px 16px", minHeight: 101 }}
        >
          {/* Left: title + status row */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 310, flexShrink: 0 }}>
            {/* Title */}
            <div style={{ width: 310, minHeight: 32 }}>
              <h2
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 800,
                  fontSize: 24,
                  lineHeight: "32px",
                  letterSpacing: "-0.6px",
                  color: "#2A3439",
                  margin: 0,
                }}
              >
                {event.name}
              </h2>
            </div>

            {/* Status pill + timestamp */}
            <div
              className="flex items-center"
              style={{ width: 310, height: 21, gap: 8 }}
            >
              {/* Status pill */}
              <div
                className="flex items-center flex-shrink-0"
                style={{
                  padding: "2px 8px",
                  gap: 4,
                  height: 21,
                  background: status.bg,
                  border: `1px solid ${status.border}`,
                  borderRadius: 9999,
                }}
              >
                <div style={{ width: 6, height: 6, borderRadius: 9999, background: status.dot, flexShrink: 0 }} />
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 10,
                    lineHeight: "15px",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                    color: status.text,
                    whiteSpace: "nowrap",
                  }}
                >
                  {status.label}
                </span>
              </div>

              {/* Timestamp */}
              <div style={{ width: 77, height: 15, display: "flex", alignItems: "center", flexShrink: 0 }}>
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 500,
                    fontSize: 10,
                    lineHeight: "15px",
                    color: "#717C82",
                    whiteSpace: "nowrap",
                  }}
                >
                  Updated 2h ago
                </span>
              </div>
            </div>
          </div>

          {/* Close button — 36×36, radius 4px */}
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center hover:bg-gray-100 transition flex-shrink-0"
            style={{ width: 36, height: 36, borderRadius: 4, border: "none", outline: "none", background: "transparent", cursor: "pointer", boxSizing: "border-box" }}
          >
            <X style={{ width: 24, height: 24, color: "#717C82" }} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          className="overflow-y-auto flex-1"
          style={{ padding: "8px 24px 16px", display: "flex", flexDirection: "column", gap: 24, minHeight: 0 }}
        >
          {/* Metadata Grid */}
          <div style={{ display: "flex", flexDirection: "row" }}>
            {/* Production Phase */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4.5 }}>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 10,
                  lineHeight: "15px",
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  color: "#717C82",
                }}
              >
                Production Phase
              </span>
              <div className="flex items-center" style={{ padding: "4px 0", gap: 8, height: 28 }}>
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    lineHeight: "20px",
                    color: "#2A3439",
                  }}
                >
                  {event.phase}
                </span>
              </div>
            </div>
            {/* Category */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4.5 }}>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 10,
                  lineHeight: "15px",
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  color: "#717C82",
                }}
              >
                Category
              </span>
              <div className="flex items-center" style={{ padding: "4px 0", gap: 8, height: 28 }}>
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    lineHeight: "20px",
                    color: "#2A3439",
                  }}
                >
                  {event.category || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Timeframe Section */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8.5 }}>
            <span
              style={{
                fontFamily: "Inter, sans-serif",
                fontWeight: 700,
                fontSize: 10,
                lineHeight: "15px",
                letterSpacing: "0.5px",
                textTransform: "uppercase",
                color: "#717C82",
              }}
            >
              Timeframe
            </span>
            <div
              className="flex items-center justify-between"
              style={{
                padding: 16,
                background: "rgba(240,244,247,0.4)",
                border: "1px solid rgba(169,180,185,0.1)",
                borderRadius: 8,
                height: 71.5,
              }}
            >
              {/* Start + arrow + End */}
              <div className="flex items-center" style={{ gap: 24 }}>
                {/* Start */}
                <div style={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                  <span
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                      fontSize: 10,
                      lineHeight: "15px",
                      letterSpacing: "-0.25px",
                      textTransform: "uppercase",
                      color: "#717C82",
                    }}
                  >
                    Start
                  </span>
                  <span
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                      lineHeight: "20px",
                      color: "#2A3439",
                    }}
                  >
                    {format(parseISO(event.startDate), "MMM d, yyyy")}
                  </span>
                </div>

                {/* Arrow */}
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M1 4.5H8M8 4.5L5.5 2M8 4.5L5.5 7" stroke="rgba(113,124,130,0.4)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>

                {/* End */}
                <div style={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                  <span
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                      fontSize: 10,
                      lineHeight: "15px",
                      letterSpacing: "-0.25px",
                      textTransform: "uppercase",
                      color: "#717C82",
                    }}
                  >
                    End
                  </span>
                  <span
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                      lineHeight: "20px",
                      color: "#2A3439",
                    }}
                  >
                    {format(parseISO(event.endDate), "MMM d, yyyy")}
                  </span>
                </div>
              </div>

              {/* Days badge */}
              <div
                style={{
                  padding: "4px 8px",
                  background: "#4880FF",
                  boxShadow: "0px 1px 2px rgba(0,0,0,0.05)",
                  borderRadius: 4,
                  height: 23,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 900,
                    fontSize: 14,
                    lineHeight: "15px",
                    letterSpacing: "0.5px",
                    color: "#FFFFFF",
                    whiteSpace: "nowrap",
                  }}
                >
                  {dayCount} DAYS
                </span>
              </div>
            </div>
          </div>

          {/* Sequence Tasks Section */}
          {visibleTasks.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {/* Header row with bottom border */}
              <div
                className="flex items-center justify-between"
                style={{ paddingBottom: 6, borderBottom: "1px solid rgba(169,180,185,0.1)" }}
              >
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 10,
                    lineHeight: "15px",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                    color: "#717C82",
                  }}
                >
                  Sequence Tasks
                </span>
                <div
                  style={{
                    padding: "2px 6px",
                    background: "#E1E9EE",
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                      fontSize: 10,
                      lineHeight: "15px",
                      color: "#717C82",
                    }}
                  >
                    {visibleTasks.length} total
                  </span>
                </div>
              </div>

              {/* Task rows */}
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {visibleTasks.map((task) => (
                  <div
                    key={`${event.id}-task-${task.text.replace(/\s+/g, " ").trim().toLowerCase()}`}
                    className="flex items-center"
                    style={{
                      padding: 8,
                      gap: 12,
                      minHeight: 36,
                      borderRadius: 4,
                      background: task.done ? "rgba(240,244,247,0.3)" : "transparent",
                    }}
                  >
                    {/* Icon — outlined circle when pending, filled blue circle+check when done */}
                    <div style={{ width: 15, height: 15, flexShrink: 0 }}>
                      {task.done ? (
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                          <circle cx="7.5" cy="7.5" r="7.5" fill="#005BC4"/>
                          <path d="M4.5 7.8L6.3 9.6L10.5 5.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                          <circle cx="7.5" cy="7.5" r="6.75" stroke="rgba(113,124,130,0.4)" strokeWidth="1.5" fill="none"/>
                        </svg>
                      )}
                    </div>
                    {/* Text */}
                    <span
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 400,
                        fontSize: 14,
                        lineHeight: "20px",
                        color: task.done ? "#717C82" : "#2A3439",
                        textDecoration: task.done ? "line-through" : "none",
                        flex: 1,
                      }}
                    >
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assigned Cast & Crew Section */}
          {assignedMemberLabels.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16.5 }}>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 10,
                  lineHeight: "15px",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  color: "#566166",
                }}
              >
                Assigned Cast &amp; Crew
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
                {assignedMemberLabels.map((memberLabel, index) => (
                  <div
                    key={`${event.id}-member-${index}`}
                    className="flex items-center min-w-0"
                    style={{ padding: "4px 12px 4px 0px", gap: 8, borderRadius: 12 }}
                  >
                    {/* Avatar */}
                    <div
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        background: "#D9E4EC",
                        boxShadow: "0px 0px 0px 1px rgba(169,180,185,0.2)",
                        overflow: "hidden",
                      }}
                    >
                      {event.assignedMemberAvatars?.[index] ? (
                        <img
                          src={event.assignedMemberAvatars[index]}
                          alt={memberLabel}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                            fontSize: 10,
                            color: "#566166",
                            lineHeight: 1,
                          }}
                        >
                          {memberLabel[0]?.toUpperCase()}
                        </span>
                      )}
                    </div>
                    {/* Name + role */}
                    <div className="min-w-0" style={{ display: "flex", flexDirection: "column" }}>
                      <span
                        className="truncate"
                        style={{
                          display: "block",
                          fontFamily: "Inter, sans-serif",
                          fontWeight: 600,
                          fontSize: 14,
                          lineHeight: "16px",
                          color: "#2A3439",
                        }}
                      >
                        {memberLabel}
                      </span>
                      <span
                        className="truncate"
                        style={{
                          display: "block",
                          fontFamily: "Inter, sans-serif",
                          fontWeight: 500,
                          fontSize: 10,
                          lineHeight: "15px",
                          color: "#566166",
                        }}
                      >
                        {event.assignedMemberRoles?.[index] || "Crew"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {event.notes && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8.5 }}>
              <span
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 10,
                  lineHeight: "15px",
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  color: "#717C82",
                }}
              >
                Notes
              </span>
              <div
                style={{
                  padding: 12,
                  background: "rgba(240,244,247,0.4)",
                  border: "1px solid rgba(169,180,185,0.1)",
                  borderRadius: 8,
                }}
              >
                <p
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 400,
                    fontSize: 12,
                    lineHeight: "20px",
                    color: "#2A3439",
                    margin: 0,
                  }}
                >
                  {event.notes}
                </p>
              </div>
            </div>
          )}

          {/* Attachments */}
          {event.attachments && event.attachments.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {/* Header row */}
              <div
                className="flex items-center justify-between"
                style={{ paddingBottom: 6, borderBottom: "1px solid rgba(169,180,185,0.1)" }}
              >
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 10,
                    lineHeight: "15px",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                    color: "#717C82",
                  }}
                >
                  Attachments
                </span>
                <div style={{ padding: "2px 6px", background: "#E1E9EE", borderRadius: 4, display: "flex", alignItems: "center" }}>
                  <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 10, lineHeight: "15px", color: "#717C82" }}>
                    {event.attachments.length} total
                  </span>
                </div>
              </div>

              {/* File cards — 2-col grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {event.attachments.map((file, idx) => {
                  const isImage = /^(png|jpg|jpeg|gif|webp|svg)$/i.test(file.fileType);
                  const iconColor = isImage ? "#9F403D" : "#005BC4";
                  const iconSize = isImage ? 15 : 13.5;
                  const CardTag: "a" | "div" = file.url ? "a" : "div";
                  return (
                    <CardTag
                      key={idx}
                      className="flex items-center"
                      {...(file.url ? { href: file.url, target: "_blank", rel: "noopener noreferrer" } : {})}
                      style={{
                        padding: 8,
                        gap: 8,
                        height: 46,
                        background: "#FFFFFF",
                        border: "1px solid rgba(169,180,185,0.3)",
                        boxShadow: "0px 1px 2px rgba(0,0,0,0.05)",
                        borderRadius: 8,
                        cursor: file.url ? "pointer" : "default",
                        textDecoration: "none",
                      }}
                    >
                      {/* File type icon */}
                      <div style={{ width: iconSize, height: iconSize, flexShrink: 0 }}>
                        <svg width={iconSize} height={iconSize} viewBox="0 0 16 16" fill="none">
                          <rect width="16" height="16" rx="2" fill={iconColor}/>
                          <path d="M4 6h8M4 9h6" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
                        </svg>
                      </div>
                      {/* Name + type */}
                      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                        <span
                          className="truncate"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                            fontSize: 10,
                            lineHeight: "15px",
                            color: "#2A3439",
                          }}
                        >
                          {`Attachment ${idx + 1}`}
                        </span>
                        <span
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 500,
                            fontSize: 8,
                            lineHeight: "12px",
                            letterSpacing: "-0.2px",
                            textTransform: "uppercase",
                            color: "#717C82",
                          }}
                        >
                          {file.fileType}
                        </span>
                      </div>
                    </CardTag>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          className="flex items-center justify-between flex-shrink-0"
          style={{
            boxSizing: "border-box",
            padding: "16px 24px",
            borderTop: "1px solid rgba(169,180,185,0.1)",
            background: "#FFFFFF",
          }}
        >
          {/* Close button — left side */}
          <button
            type="button"
            onClick={onClose}
            className="flex flex-col items-center justify-center"
            style={{
              boxSizing: "border-box",
              padding: "8px 16px",
              width: 72,
              height: 32,
              background: "#FFFFFF",
              border: "0.5px solid #000000",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            <span
              className="flex items-center justify-center"
              style={{
                width: 40,
                height: 16,
                fontFamily: "Inter, sans-serif",
                fontWeight: 700,
                fontSize: 14,
                lineHeight: "16px",
                color: "#566166",
                whiteSpace: "nowrap",
              }}
            >
              Close
            </span>
          </button>

          {/* Right side — Delete Event, then Edit Details */}
          <div className="flex items-center" style={{ gap: 12 }}>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="flex items-center"
                style={{
                  boxSizing: "border-box",
                  padding: "8px 16px",
                  gap: 8,
                  width: 146,
                  height: 32,
                  background: "#FFFFFF",
                  border: "0.5px solid #FB2C36",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                <div className="flex items-center justify-center" style={{ width: 14, height: 14, flexShrink: 0 }}>
                  <Trash2 style={{ width: 14, height: 14, color: "#FB2C36" }} strokeWidth={1.16667} />
                </div>
                <span
                  className="flex items-center justify-center"
                  style={{
                    width: 90,
                    height: 16,
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    lineHeight: "16px",
                    color: "#FB2C36",
                    whiteSpace: "nowrap",
                  }}
                >
                  Delete Event
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onEdit}
              className="flex items-center"
              style={{
                boxSizing: "border-box",
                padding: "8px 16px",
                gap: 8,
                width: 132,
                height: 34,
                background: "rgba(255,255,255,0.002)",
                border: "1px solid rgba(0,91,196,0.2)",
                boxShadow: "0px 1px 2px rgba(0,0,0,0.05)",
                borderRadius: 4,
                cursor: "pointer",
              }}
            >
              <div className="flex items-center justify-center" style={{ width: 12, height: 12, flexShrink: 0 }}>
                <Edit2 style={{ width: 12, height: 12, color: "#005BC4" }} />
              </div>
              <span
                className="flex items-center justify-center"
                style={{
                  width: 78,
                  height: 16,
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  lineHeight: "16px",
                  color: "#005BC4",
                  whiteSpace: "nowrap",
                }}
              >
                Edit Details
              </span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
