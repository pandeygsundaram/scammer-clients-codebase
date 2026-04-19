"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Mail,
  Phone,
  MapPin,
  FileText,
  Video,
  ExternalLink,
  FileSignature,
} from "lucide-react";
import { STATUS_OPTIONS } from "./constants";
import type { PipelineApplication } from "./types";
import { mapRawToPipelineApplication } from "@/features/audition/lib/utils/audition";
import Link from "next/link";

export interface ApplicationDetailModalProps {
  subapplication: any | null;
  onClose: () => void;
  onMove: (id: string, newStatus: string) => void;
  onInitiateAgreement?: (applicationId: string) => void;
  getAgreementBadge?: (status?: string) => React.ReactNode;
}

export function ApplicationDetailModal({
  subapplication,
  onClose,
  onMove,
  onInitiateAgreement,
  getAgreementBadge,
}: ApplicationDetailModalProps) {
  let application;
  if (!subapplication.applicantName)
    application = mapRawToPipelineApplication(subapplication);
  else application = subapplication;

  if (!application) return null;

  const statusLabel =
    STATUS_OPTIONS.find((o) => o.value === application.status)?.label ??
    application.status;

  console.log("APPLI", application);
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <Card
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage
                  className="rounded-sm object-cover"
                  src={application.applicantPhoto}
                />
                <AvatarFallback>
                  {application.applicantName
                    .split(" ")
                    .map((n: any) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{application.applicantName}</CardTitle>
                <CardDescription>{application.roleName}</CardDescription>
              </div>
            </div>
            <Badge>{statusLabel}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="mb-3">Personal Information</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{application.applicantEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{application.applicantPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{application.location}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Age:</span>{" "}
                {application.ageMin}-{application.ageMax} yrs
              </div>
              <div>
                <span className="text-muted-foreground">Gender:</span>{" "}
                {application.gender}
              </div>
              <div>
                <span className="text-muted-foreground">Experience:</span>{" "}
                {application.experience}
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-3">Cover Letter</h4>
            <p className="text-sm text-muted-foreground">
              {application.coverLetter || "—"}
            </p>
          </div>

          <div>
            <h4 className="mb-3">Portfolio & Materials</h4>
            <div className="space-y-2">
              {application.portfolioLink && (
                <Link
                  href={application.portfolioLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" /> View Portfolio
                </Link>
              )}
              {application.videoLink && (
                <Link
                  href={application.videoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                >
                  <Video className="w-4 h-4" /> Watch Showreel
                </Link>
              )}
              {application.resume && (
                <Link
                  href={application.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                >
                  <FileText className="w-4 h-4" /> Download Resume
                </Link>
              )}
              {!application.portfolioLink &&
                !application.videoLink &&
                !application.resume && (
                  <p className="text-sm text-muted-foreground">
                    No links provided
                  </p>
                )}
            </div>
          </div>

          <div>
            <h4 className="mb-3">Timeline</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Applied:</span>
                <span>
                  {new Date(application.appliedDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>
                  {new Date(application.lastUpdated).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {application.agreementStatus &&
            getAgreementBadge?.(application.agreementStatus) && (
              <div className="pb-4 border-b">
                <h4 className="mb-3 flex items-center gap-2">
                  <FileSignature className="w-4 h-4 text-blue-600" />
                  Agreement Status
                </h4>
                <div className="flex items-center justify-between mb-4">
                  {getAgreementBadge(application.agreementStatus)}
                  {application.agreementStatus === "Not Initiated" &&
                    onInitiateAgreement && (
                      <Button
                        size="sm"
                        onClick={() => onInitiateAgreement(application.id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <FileSignature className="w-4 h-4 mr-2" /> Generate
                        Agreement
                      </Button>
                    )}
                </div>
              </div>
            )}

          <div className="flex gap-3 pt-4 border-t">
            {onInitiateAgreement && (
              <Button
                variant="outline"
                onClick={() => {
                  onInitiateAgreement(application.id);
                  onClose();
                }}
                className="flex-1"
              >
                <FileSignature className="w-4 h-4 mr-2" /> Agreement
              </Button>
            )}
            <Select
              value={application.status}
              onValueChange={(value) => {
                onMove(application.id, value);
              }}
            >
              <SelectTrigger className="flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={onClose}>Close</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
