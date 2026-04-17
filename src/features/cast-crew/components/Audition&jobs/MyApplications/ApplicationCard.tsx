"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Calendar,
  MessageCircle,
  TrendingUp,
  ChevronRight,
  DollarSign,
  Clock,
  Briefcase,
} from "lucide-react";

interface ApplicationCardProps {
  application: any;
  onViewDetails: () => void;
  onShowContractSigning: (app: any) => void;
  getStatusIcon: (status: string) => React.ReactNode;
  getStatusColor: (status: string) => string;
  getActionTypeBadge: (actionType: string | undefined) => React.ReactNode | null;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onViewDetails,
  onShowContractSigning,
  getStatusIcon,
  getStatusColor,
  getActionTypeBadge,
}) => {
  return (
    <Card className="border-2 border-zinc-200 rounded-[24px] shadow-sm hover:shadow-md hover:border-[#007FFF]/30 transition-all bg-white">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              className={`${getStatusColor(application.status)} text-[10px] uppercase tracking-wider font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5`}
            >
              {getStatusIcon(application.status)}
              <span>{application.status}</span>
            </Badge>
            {application.actionRequired &&
              getActionTypeBadge(application.actionType)}
          </div>
          <div className="text-right">
            <div className="text-[12px] text-zinc-500 font-medium uppercase tracking-wider" suppressHydrationWarning>
              Applied {application.appliedDate}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="mb-4">
          <h3 className="font-bold text-zinc-900 text-xl mb-1.5 tracking-tight">
            {application.productionTitle}
          </h3>
          <p className="text-sm text-zinc-600 mb-4">
            <span className="font-semibold text-zinc-900">
              {application.roleName}
            </span>{" "}
            • {application.productionCompany}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
            <div className="flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-zinc-400" />
              <span className="font-medium">{application.type}</span>
            </div>
            <div className="w-px h-4 bg-zinc-300"></div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-zinc-900">{application.pay}</span>
            </div>
            <div className="w-px h-4 bg-zinc-300"></div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-zinc-400" />
              <span className="font-medium">{application.location}</span>
            </div>
          </div>
        </div>

        {/* Sub Status Info */}
        <div className="bg-zinc-50 border border-zinc-100 rounded-[12px] p-4 mb-4">
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
            Current Status
          </div>
          <div className="font-semibold text-zinc-900 text-sm">
            {application.subStatus}
          </div>

          {application.callback && (
            <div className="mt-3 pt-3 border-t border-zinc-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-zinc-400 uppercase">
                      Upcoming Callback
                    </div>
                    <div className="text-xs font-bold text-zinc-900">
                      {application.callback.date} • {application.callback.time}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-[11px] font-bold border-zinc-200"
                >
                  Prepare Checklist
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-zinc-100 mt-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#007FFF]" />
              <span className="text-xs font-bold text-zinc-900">
                {application.successProbability}% Success Rate
              </span>
            </div>
            {application.unreadMessages > 0 && (
              <div className="flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-emerald-600">
                  {application.unreadMessages} New Message
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {application.status === "booked" &&
              application.subStatus === "Contract Pending" && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onShowContractSigning(application);
                  }}
                  className="bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl px-4 h-10 text-sm font-bold flex items-center gap-1.5 shadow-sm"
                >
                  Sign Contract Now
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            <Button
              variant="ghost"
              onClick={onViewDetails}
              className="text-[#007FFF] hover:bg-[#007FFF]/10 rounded-xl px-4 h-10 text-sm font-bold flex items-center gap-1.5 transition-all"
            >
              View Details
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
