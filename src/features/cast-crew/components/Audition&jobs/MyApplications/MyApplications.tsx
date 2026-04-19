"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Clock,
  Briefcase,
  Star,
  CheckCircle2,
  XCircle,
  FileText,
  MessageCircle,
  Zap,
  Upload,
  AlertCircle,
  UserX,
  Eye,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { ApplicationDetailsDialogEnhanced } from "./ApplicationDetailsDialogEnhanced";
import ContractSigningDialog from "./ContractSigningDialog";
import { ApplicationCard } from "./ApplicationCard";

export default function MyApplications() {
  const [activeStatus, setActiveStatus] = useState("all");
  const [sortBy, setSortBy] = useState("most-recent");
  const [filterRoleType, setFilterRoleType] = useState("all");
  const [filterProduction, setFilterProduction] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [applications, setApplications] = useState<any[]>([]);
  const [showContractSigning, setShowContractSigning] = useState(false);
  const [signingApplication, setSigningApplication] = useState<any>(null);

  function mapApiApplicationToUi(apiItem: any) {
    const role = apiItem.audition_role;
    const project = role.project_setup;
    const amount = Number(role?.payment?.total_amount || 0);

    return {
      id: apiItem.id,
      status: apiItem.application_status || "pending",
      subStatus: apiItem.application_status === "pending"
        ? "Application Under Review"
        : apiItem.application_status || "Application Submitted",
      productionTitle: project?.project_name || project?.movie?.title || "Untitled Project",
      productionCompany: project?.production_house?.name || "Unknown Production",
      roleName: role?.title || "Unknown Role",
      roleType: role?.role_category?.name || "all",
      type: project?.project_type?.name || "Unknown",
      pay: `₹${Number(amount).toLocaleString("en-IN")}`,
      payNumeric: amount,
      location: role?.shooting_city || role?.location_info || "TBA",
      appliedDate: new Date(apiItem.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      appliedDateISO: apiItem.created_at,
      successProbability: 30,
      messageCount: 0,
      unreadMessages: 0,
      actionRequired: false,
      urgent: false,
      actionType: undefined,
      callback: role?.callback_date ? {
        date: new Date(role.callback_date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        time: "10:00 AM",
      } : null,
      timeline: apiItem.application_history?.map((h: any) => ({
        date: new Date(h.created_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        status: h.to_status || "pending",
        description: h.note || "Status updated",
        icon: "clock",
      })) || [],
    };
  }

  const currentApplication = applications?.find(
    (app) => app.id === selectedApplication?.id,
  );

  useEffect(() => {
    async function fetchApplications() {
      try {
        const res: any = await api.get("/audition-projects/submit-application/");
        if (res?.results) {
          setApplications(res.results.map(mapApiApplicationToUi));
        } else if (Array.isArray(res)) {
          setApplications(res.map(mapApiApplicationToUi));
        } else {
          setApplications([]);
        }
      } catch (err) {
        console.error("Failed to fetch applications", err);
      }
    }
    fetchApplications();
  }, []);

  const handleAcceptOffer = (appId: number) => {
    setApplications((prevApps: any) =>
      prevApps.map((app: any) => app.id === appId ? {
        ...app,
        status: "booked",
        subStatus: "Contract Pending",
        timeline: [...app.timeline, {
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          status: "Offer Accepted",
          description: "Offer accepted, contract signing pending",
          icon: "check-circle",
        }],
      } : app)
    );
  };

  const filteredApplications = applications?.filter((app) => {
    if (activeStatus === "archived") return app.status === "rejected" || app.status === "withdrawn";
    if (activeStatus === "contract") return app.status === "booked" && app.subStatus === "Contract Pending";
    if (activeStatus === "booked") return app.status === "booked" && app.subStatus === "Contract Signed";
    if (activeStatus !== "all" && app.status !== activeStatus) return false;
    return true;
  });

  const sortedApplications = [...(filteredApplications || [])].sort((a, b) => {
    if (sortBy === "most-recent") return new Date(b.appliedDateISO).getTime() - new Date(a.appliedDateISO).getTime();
    if (sortBy === "highest-pay") return b.payNumeric - a.payNumeric;
    return 0;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="w-4 h-4" />;
      case "shortlisted": return <Star className="w-4 h-4" />;
      case "booked": return <CheckCircle2 className="w-4 h-4" />;
      case "rejected": return <XCircle className="w-4 h-4" />;
      case "withdrawn": return <UserX className="w-4 h-4" />;
      default: return <Briefcase className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-50 text-amber-700 border border-amber-200";
      case "shortlisted": return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "offer": return "bg-violet-50 text-violet-700 border border-violet-200";
      case "booked": return "bg-[#007FFF]/10 text-[#007FFF] border border-[#007FFF]/20";
      case "rejected": return "bg-red-50 text-red-600 border border-red-200";
      case "withdrawn": return "bg-orange-50 text-orange-700 border border-orange-200";
      default: return "bg-zinc-50 text-zinc-600 border border-zinc-200";
    }
  };

  const getActionTypeBadge = (actionType: string | undefined) => {
    if (!actionType) return null;
    switch (actionType) {
      case "callback-soon": return <Badge className="bg-[#007FFF] text-white text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md"><Zap className="w-3 h-3 mr-1" />Callback Soon</Badge>;
      case "respond-to-offer": return <Badge className="bg-emerald-50 text-emerald-700 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md"><FileText className="w-3 h-3 mr-1" />Respond to Offer</Badge>;
      default: return null;
    }
  };

  const handleContractSigned = (appId: number) => {
    setApplications((prevApps: any) =>
      prevApps.map((app: any) => app.id === appId ? {
        ...app,
        subStatus: "Contract Signed",
        timeline: [...app.timeline, {
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          status: "Contract Signed",
          description: "Contract signed successfully",
          icon: "file-check",
        }],
      } : app)
    );
  };

  return (
    <div className="w-full space-y-6 font-['Inter']">
      <Card className="border border-zinc-200 shadow-sm bg-white rounded-[24px]">
        <div className="p-6">
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight mb-1">My Applications</h1>
          <p className="text-zinc-500 text-sm">{sortedApplications.length} applications • Track your casting journey</p>
        </div>
      </Card>

      <Tabs value={activeStatus} onValueChange={setActiveStatus} className="w-full">
        <TabsList className="w-full bg-white border-b border-zinc-100 p-0 h-auto mb-6 flex items-center gap-1 rounded-none overflow-x-auto">
          {[
            { id: "all", label: "All Apps" },
            { id: "pending", label: "Pending" },
            { id: "shortlisted", label: "Shortlisted" },
            { id: "booked", label: "Booked" },
            { id: "archived", label: "Archived" },
          ].map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="rounded-none border-b-[3px] pt-4 border-transparent bg-transparent data-[state=active]:border-[#007FFF] data-[state=active]:text-[#007FFF] text-zinc-500 px-4 pb-3 text-sm font-medium transition-all"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeStatus} className="mt-0">
          <div className="grid grid-cols-1 gap-4">
            {sortedApplications.length === 0 ? (
              <Card className="border border-zinc-200 border-dashed p-20 text-center rounded-[24px]">
                <Briefcase className="w-10 h-10 text-zinc-300 mx-auto mb-4" />
                <h3 className="font-semibold text-zinc-900 text-lg mb-2">No Applications Found</h3>
                <p className="text-zinc-500 text-sm mb-6">Browse available opportunities to get started.</p>
              </Card>
            ) : (
              sortedApplications.map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  onViewDetails={() => setSelectedApplication(app)}
                  onShowContractSigning={(a) => { setSigningApplication(a); setShowContractSigning(true); }}
                  getStatusIcon={getStatusIcon}
                  getStatusColor={getStatusColor}
                  getActionTypeBadge={getActionTypeBadge}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {selectedApplication && (
        <ApplicationDetailsDialogEnhanced
          application={currentApplication || selectedApplication}
          onClose={() => setSelectedApplication(null)}
          getStatusIcon={getStatusIcon}
          getStatusColor={getStatusColor}
          onAcceptOffer={handleAcceptOffer}
          onShowContractSigning={(a) => { setSigningApplication(a); setShowContractSigning(true); }}
        />
      )}

      {showContractSigning && signingApplication && (
        <ContractSigningDialog
          application={signingApplication}
          onClose={() => setShowContractSigning(false)}
          onContractSigned={() => {
            handleContractSigned(signingApplication.id);
            setShowContractSigning(false);
          }}
        />
      )}
    </div>
  );
}
