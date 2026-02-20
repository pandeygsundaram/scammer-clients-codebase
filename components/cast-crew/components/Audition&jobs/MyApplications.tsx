import { useEffect, useState } from "react";
import { Card } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Progress } from "../../ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "../../ui/dialog";
import {
  Clock,
  DollarSign,
  Briefcase,
  Star,
  Eye,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Send,
  Calendar,
  MapPin,
  FileText,
  Download,
  MessageCircle,
  Target,
  Award,
  Zap,
  Users,
  Video,
  Mic,
  Upload,
  ExternalLink,
  ChevronRight,
  Filter,
  BarChart3,
  TrendingDown,
  Lightbulb,
  UserX,
  Archive,
  ChevronDown,
  X,
  Check,
  Phone,
  Mail,
} from "lucide-react";
import { api } from "@/shared/lib/api/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { ApplicationDetailsDialogEnhanced } from "./ApplicationDetailsDialogEnhanced";

export default function MyApplications() {
  const [activeStatus, setActiveStatus] = useState("all");
  const [sortBy, setSortBy] = useState("most-recent");
  const [filterRoleType, setFilterRoleType] = useState("all");
  const [filterProduction, setFilterProduction] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [showAnalytics, setShowAnalytics] = useState(true);
  // const [messagingApplication, setMessagingApplication] =
  //   useState<Application | null>(null);
  const [applications, setApplications] = useState<any[]>();
  const [showContractSigning, setShowContractSigning] = useState(false);
  // const [signingApplication, setSigningApplication] =
  //   useState<Application | null>(null);

  function mapApiApplicationToUi(apiItem: any) {
    const role = apiItem.audition_role;
    const project = role.project_setup;

    const amount = Number(role?.payment?.total_amount || 0);

    return {
      id: apiItem.id,
      status: apiItem.application_status || "pending",
      subStatus: apiItem.application_status
        ? apiItem.application_status === "pending"
          ? "Application Under Review"
          : apiItem.application_status
        : "Application Submitted",

      productionTitle:
        project?.project_name || project?.movie?.title || "Untitled Project",
      productionCompany:
        project?.production_house?.name || "Unknown Production",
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

      successProbability: 30, // temp placeholder (can come from backend later)
      messageCount: 0,
      unreadMessages: 0,
      actionRequired: false,
      urgent: false,
      actionType: undefined,
      callback: role?.callback_date
        ? {
            date: new Date(role.callback_date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            }),
            time: "10:00 AM",
            preparationItems: [],
          }
        : null,

      offerDetails: null,
      contract: null,
      shootStartDate: null,
      shootEndDate: null,
      timeline:
        apiItem.application_history?.map((h: any) => ({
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

  console.log("selectedApplication:", selectedApplication);

  useEffect(() => {
    async function fetchApplications() {
      try {
        const res: any = await api.get(
          "/audition-projects/submit-application/",
        );
        console.log("My Applications API:", res);
        const mapped = res.results.map(mapApiApplicationToUi);
        setApplications(mapped);
      } catch (err) {
        console.error("Failed to fetch applications", err);
      }
    }

    fetchApplications();
  }, []);

  // Handle offer acceptance and status change
  // const handleAcceptOffer = (appId: number) => {
  //   setApplications((prevApps) =>
  //     prevApps.map((app) => {
  //       if (app.id === appId) {
  //         return {
  //           ...app,
  //           status: "booked" as const,
  //           subStatus: "Contract Pending",
  //           timeline: [
  //             ...app.timeline,
  //             {
  //               date: new Date().toLocaleDateString("en-US", {
  //                 month: "short",
  //                 day: "numeric",
  //               }),
  //               status: "Offer Accepted",
  //               description: "Offer accepted, contract signing pending",
  //               icon: "check-circle",
  //             },
  //           ],
  //         };
  //       }
  //       return app;
  //     }),
  //   );
  // };

  // Handle contract signing completion
  // const handleContractSigned = (appId: number) => {
  //   setApplications((prevApps) =>
  //     prevApps.map((app) => {
  //       if (app.id === appId) {
  //         return {
  //           ...app,
  //           subStatus: "Contract Signed",
  //           contract: {
  //             ...app.contract!,
  //             contractSigned: true,
  //             contractSignedDate: new Date().toLocaleDateString("en-IN", {
  //               day: "numeric",
  //               month: "short",
  //               year: "numeric",
  //             }),
  //           },
  //           timeline: [
  //             ...app.timeline,
  //             {
  //               date: new Date().toLocaleDateString("en-US", {
  //                 month: "short",
  //                 day: "numeric",
  //               }),
  //               status: "Contract Signed",
  //               description: "Contract signed successfully",
  //               icon: "file-check",
  //             },
  //           ],
  //           onboardingChecklist: {
  //             tasks: [
  //               {
  //                 id: "1",
  //                 title: "Upload PAN Card",
  //                 description:
  //                   "Upload a clear copy of your PAN card for tax purposes",
  //                 type: "document",
  //                 status: "pending",
  //                 dueDate: "Feb 5, 2026",
  //                 priority: "high",
  //                 requiredDocuments: [
  //                   { name: "PAN Card (Front)", uploaded: false },
  //                 ],
  //               },
  //               {
  //                 id: "2",
  //                 title: "Upload Aadhar Card",
  //                 description:
  //                   "Upload both sides of your Aadhar card for identity verification",
  //                 type: "document",
  //                 status: "pending",
  //                 dueDate: "Feb 5, 2026",
  //                 priority: "high",
  //                 requiredDocuments: [
  //                   { name: "Aadhar Card (Front)", uploaded: false },
  //                   { name: "Aadhar Card (Back)", uploaded: false },
  //                 ],
  //               },
  //               {
  //                 id: "3",
  //                 title: "Submit Bank Details",
  //                 description:
  //                   "Provide bank account details for payment processing",
  //                 type: "document",
  //                 status: "pending",
  //                 dueDate: "Feb 5, 2026",
  //                 priority: "high",
  //                 requiredDocuments: [
  //                   {
  //                     name: "Cancelled Cheque or Bank Statement",
  //                     uploaded: false,
  //                   },
  //                 ],
  //               },
  //               {
  //                 id: "4",
  //                 title: "Medical Certificate",
  //                 description: "Upload recent medical fitness certificate",
  //                 type: "document",
  //                 status: "pending",
  //                 dueDate: "Feb 10, 2026",
  //                 priority: "medium",
  //                 requiredDocuments: [
  //                   { name: "Medical Fitness Certificate", uploaded: false },
  //                 ],
  //               },
  //               {
  //                 id: "5",
  //                 title: "Costume Fitting",
  //                 description: "Attend costume trial at Mehboob Studio",
  //                 type: "meeting",
  //                 status: "pending",
  //                 dueDate: "Feb 12, 2026",
  //                 priority: "medium",
  //               },
  //               {
  //                 id: "6",
  //                 title: "Script Reading Session",
  //                 description:
  //                   "Participate in table read with cast and director",
  //                 type: "meeting",
  //                 status: "pending",
  //                 dueDate: "Feb 15, 2026",
  //                 priority: "high",
  //               },
  //               {
  //                 id: "7",
  //                 title: "Production Meeting",
  //                 description:
  //                   "Attend pre-production meeting with director and team",
  //                 type: "meeting",
  //                 status: "pending",
  //                 dueDate: "Feb 20, 2026",
  //                 priority: "high",
  //               },
  //             ],
  //             overallProgress: 0,
  //             nextMilestone: "Upload KYC Documents (PAN & Aadhar)",
  //           },
  //         };
  //       }
  //       return app;
  //     }),
  //   );
  // };

  // Handle task completion
  const handleTaskComplete = (appId: number, taskId: string) => {
    setApplications((prevApps: any) =>
      prevApps.map((app: any) => {
        if (app.id === appId && app.onboardingChecklist) {
          const updatedTasks = app.onboardingChecklist.tasks.map((task: any) =>
            task.id === taskId
              ? { ...task, status: "completed" as const }
              : task,
          );
          const completedCount = updatedTasks.filter(
            (t: any) => t.status === "completed",
          ).length;
          const progress = Math.round(
            (completedCount / updatedTasks.length) * 100,
          );

          return {
            ...app,
            onboardingChecklist: {
              ...app.onboardingChecklist,
              tasks: updatedTasks,
              overallProgress: progress,
              nextMilestone:
                updatedTasks.find((t: any) => t.status !== "completed")
                  ?.title || "All tasks complete!",
            },
          };
        }
        return app;
      }),
    );
  };

  // Filter applications
  const filteredApplications = applications?.filter((app) => {
    if (activeStatus === "archived") {
      return app.status === "rejected" || app.status === "withdrawn";
    }

    if (activeStatus === "contract") {
      return app.status === "booked" && app.subStatus === "Contract Pending";
    }

    if (activeStatus === "booked") {
      return app.status === "booked" && app.subStatus === "Contract Signed";
    }

    if (activeStatus !== "all" && app.status !== activeStatus) return false;

    if (filterRoleType !== "all" && app.roleType !== filterRoleType)
      return false;
    if (filterProduction !== "all" && app.type !== filterProduction)
      return false;

    return true;
  });

  // Sort applications
  const sortedApplications = [...(filteredApplications || [])].sort((a, b) => {
    switch (sortBy) {
      case "most-recent":
        return (
          new Date(b.appliedDateISO).getTime() -
          new Date(a.appliedDateISO).getTime()
        );
      case "highest-pay":
        return b.payNumeric - a.payNumeric;
      case "success-probability":
        return b.successProbability - a.successProbability;
      case "deadline":
        if (!a.actionDeadline) return 1;
        if (!b.actionDeadline) return -1;
        return (
          new Date(a.actionDeadline).getTime() -
          new Date(b.actionDeadline).getTime()
        );
      default:
        return 0;
    }
  });

  // Get action required items
  const actionRequiredApps = applications?.filter((app) => app.actionRequired);
  const urgentActions = actionRequiredApps?.filter((app) => app.urgent);
  const thisWeekActions = actionRequiredApps?.filter(
    (app) => !app.urgent && app.actionType !== "follow-up",
  );
  const todoActions = actionRequiredApps?.filter(
    (app) => app.actionType === "follow-up",
  );

  // Count by status
  const pendingCount = applications?.filter(
    (app) => app.status === "pending",
  ).length;
  const shortlistedCount = applications?.filter(
    (app) => app.status === "shortlisted",
  ).length;
  const offerCount = applications?.filter(
    (app) => app.status === "offer",
  ).length;
  const contractCount = applications?.filter(
    (app) => app.status === "booked" && app.subStatus === "Contract Pending",
  ).length;
  const bookedCount = applications?.filter(
    (app) => app.status === "booked" && app.subStatus === "Contract Signed",
  ).length;
  const rejectedCount = applications?.filter(
    (app) => app.status === "rejected",
  ).length;
  const withdrawnCount = applications?.filter(
    (app) => app.status === "withdrawn",
  ).length;

  // Status icon helper
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "shortlisted":
        return <Star className="w-4 h-4" />;
      case "offer":
        return <FileText className="w-4 h-4" />;
      case "booked":
        return <CheckCircle2 className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      case "withdrawn":
        return <UserX className="w-4 h-4" />;
      default:
        return <Briefcase className="w-4 h-4" />;
    }
  };

  // Status color helper
  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      case "shortlisted":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "offer":
        return "bg-violet-50 text-violet-700 border border-violet-200";
      case "booked":
        return "bg-[#007FFF]/10 text-[#007FFF] border border-[#007FFF]/20";
      case "rejected":
        return "bg-red-50 text-red-600 border border-red-200";
      case "withdrawn":
        return "bg-orange-50 text-orange-700 border border-orange-200";
      default:
        return "bg-zinc-50 text-zinc-600 border border-zinc-200";
    }
  };

  // Action type badge
  const getActionTypeBadge = (actionType: string | undefined) => {
    if (!actionType) return null;

    switch (actionType) {
      case "callback-soon":
        return (
          <Badge className="bg-[#007FFF] text-white text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-[#007FFF]">
            <Zap className="w-3 h-3 mr-1" />
            Callback Soon
          </Badge>
        );
      case "respond-to-offer":
        return (
          <Badge className="bg-emerald-50 text-emerald-700 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-emerald-200">
            <FileText className="w-3 h-3 mr-1" />
            Respond to Offer
          </Badge>
        );
      case "upload-materials":
        return (
          <Badge className="bg-amber-50 text-amber-700 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-amber-200">
            <Upload className="w-3 h-3 mr-1" />
            Upload Required
          </Badge>
        );
      case "contract-expiring":
        return (
          <Badge className="bg-red-50 text-red-700 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-red-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            Contract Expiring
          </Badge>
        );
      case "follow-up":
        return (
          <Badge className="bg-violet-50 text-violet-700 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-violet-200">
            <MessageCircle className="w-3 h-3 mr-1" />
            Follow Up
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full space-y-6 font-['Inter']">
      {/* Header Section with Filters */}
      <Card className="border border-zinc-200 shadow-sm bg-white rounded-[24px]">
        <div className="p-6 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight mb-1">
              My Applications
            </h1>
            <p className="text-zinc-500 text-sm">
              {sortedApplications.length} application
              {sortedApplications.length !== 1 ? "s" : ""} • Track your progress
              and manage your casting journey
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            <div className="w-full sm:w-[160px]">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Role Type
              </label>
              <Select value={filterRoleType} onValueChange={setFilterRoleType}>
                <SelectTrigger className="w-full border border-zinc-200 rounded-full h-10 bg-white text-sm font-medium text-zinc-900 shadow-sm hover:border-[#007FFF] transition-colors">
                  <SelectValue placeholder="All Role Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Role Types</SelectItem>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Supporting">Supporting</SelectItem>
                  <SelectItem value="Character">Character</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-[160px]">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                Production Type
              </label>
              <Select
                value={filterProduction}
                onValueChange={setFilterProduction}
              >
                <SelectTrigger className="w-full border border-zinc-200 rounded-full h-10 bg-white text-sm font-medium text-zinc-900 shadow-sm hover:border-[#007FFF] transition-colors">
                  <SelectValue placeholder="All Productions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Productions</SelectItem>
                  <SelectItem value="Feature Film">Feature Film</SelectItem>
                  <SelectItem value="Web Series">Web Series</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-[160px]">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Sort By
              </label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full border border-zinc-200 rounded-full h-10 bg-white text-sm font-medium text-zinc-900 shadow-sm hover:border-[#007FFF] transition-colors">
                  <SelectValue placeholder="Most Recent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="most-recent">Most Recent</SelectItem>
                  <SelectItem value="highest-pay">Highest Pay</SelectItem>
                  <SelectItem value="success-probability">
                    Success Probability
                  </SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      {/* Analytics Dashboard */}
      {showAnalytics && (
        <Card className="border border-zinc-200 shadow-sm bg-white rounded-[24px] overflow-hidden"></Card>
      )}

      {/* Action Required Dashboard */}

      {/* Status Tabs */}
      <Tabs
        value={activeStatus}
        onValueChange={setActiveStatus}
        className="w-full"
      >
        <TabsList className="w-full bg-white border-b border-transparent p-0 h-auto mb-6 flex items-center gap-1 rounded-none">
          {[
            { id: "all", label: "All Apps", count: applications?.length },
            { id: "pending", label: "Pending", count: pendingCount },
            {
              id: "shortlisted",
              label: "Shortlisted",
              count: shortlistedCount,
            },
            {
              id: "2nd-round",
              label: "2nd Round",
              count: applications?.filter((app) => app.status === "2nd-round")
                .length,
            },
            { id: "offer", label: "Offers & Negotiation", count: offerCount },
            { id: "contract", label: "Contract", count: contractCount },
            { id: "booked", label: "Booked", count: bookedCount },
            {
              id: "archived",
              label: "Archived",
              count: (rejectedCount || 0) + (withdrawnCount || 0),
            },
          ].map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="rounded-none border-b-[3px] border-transparent bg-transparent data-[state=active]:border-[#007FFF] data-[state=active]:text-[#007FFF] text-zinc-500 px-3 pb-3 text-sm font-medium transition-all hover:text-zinc-700 flex items-center gap-2"
            >
              {tab.label}
              <span className="text-zinc-400 data-[state=active]:text-[#007FFF] font-semibold">
                ({tab.count})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Content for all tabs */}
        <TabsContent value={activeStatus} className="mt-0">
          <div className="grid grid-cols-1 gap-4">
            {applications?.length === 0 ? (
              <Card className="border border-zinc-200 border-dashed shadow-sm rounded-[24px] bg-white">
                <div className="p-20 text-center">
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-7 h-7 text-zinc-400" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 text-lg mb-2">
                    No Applications Found
                  </h3>
                  <p className="text-zinc-500 text-sm max-w-md mx-auto mb-6">
                    Try adjusting your filters or browse available
                    opportunities.
                  </p>
                  <Button className="bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-[12px] px-5 h-10 text-sm font-medium">
                    Browse Auditions
                  </Button>
                </div>
              </Card>
            ) : (
              sortedApplications.map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  onViewDetails={() => setSelectedApplication(app)}
                  // onOpenMessages={() => setMessagingApplication(app)}
                  onShowContractSigning={() => {
                    // setSigningApplication(app);
                    setShowContractSigning(true);
                  }}
                  getStatusIcon={getStatusIcon}
                  getStatusColor={getStatusColor}
                  getActionTypeBadge={getActionTypeBadge}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Application Details Dialog */}
      {selectedApplication && (
        <ApplicationDetailsDialogEnhanced
          application={
            applications?.find((app) => {
              const res = app.id === selectedApplication.id;
              console.log("SEE HERE", res);
              return res;
            }) || selectedApplication
          }
          onClose={() => setSelectedApplication(null)}
          getStatusIcon={getStatusIcon}
          getStatusColor={getStatusColor}
          // onAcceptOffer={handleAcceptOffer}
          // onShowContractSigning={(app) => {
          //   setSigningApplication(app);
          //   setShowContractSigning(true);
          // }}
        />
      )}

      {/* Messaging Dialog */}
      {/* {messagingApplication && (
        <MessagingDialog
          application={messagingApplication}
          onClose={() => setMessagingApplication(null)}
        />
      )} */}

      {/* Contract Signing Dialog */}
      {/* {showContractSigning && signingApplication && (
        <ContractSigningDialog
          application={signingApplication}
          onClose={() => {
            setShowContractSigning(false);
            setSigningApplication(null);
          }}
          onContractSigned={() => {
            handleContractSigned(signingApplication.id);
            setShowContractSigning(false);
            // Show the application again to see onboarding checklist
            const updatedApp = applications.find(
              (app) => app.id === signingApplication.id,
            );
            if (updatedApp) {
              setTimeout(() => {
                setSelectedApplication(updatedApp);
              }, 500);
            }
          }}
        />
      )} */}

      {/* Onboarding Checklist Dialog */}
      {/* {selectedApplication && selectedApplication.onboardingChecklist && (
        <OnboardingChecklist
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onTaskComplete={(taskId) =>
            handleTaskComplete(selectedApplication.id, taskId)
          }
        />
      )} */}
    </div>
  );
}

// Application Card Component
function ApplicationCard({
  application,
  onViewDetails,
  // onOpenMessages,
  onShowContractSigning,
  getStatusIcon,
  getStatusColor,
  getActionTypeBadge,
}: {
  application: any;
  onViewDetails: () => void;
  // onOpenMessages: () => void;
  onShowContractSigning: () => void;
  getStatusIcon: (status: string) => any;
  getStatusColor: (status: string) => string;
  getActionTypeBadge: (actionType: string | undefined) => any | null;
}) {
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
            <div className="text-[12px] text-zinc-500 font-medium uppercase tracking-wider">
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
              <div className="flex items-center gap-2 text-sm mb-1">
                <Calendar className="w-4 h-4 text-[#007FFF]" />
                <span className="font-bold text-zinc-900">
                  Callback: {application.callback.date}
                </span>
              </div>
              <div className="text-xs text-zinc-600 font-medium ml-6">
                {application.callback.time} •{" "}
                {
                  application.callback.preparationItems.filter(
                    (item: any) => item.completed,
                  ).length
                }
                /{application.callback.preparationItems.length} items ready
              </div>
            </div>
          )}

          {application.offerDetails && (
            <div className="mt-3 pt-3 border-t border-zinc-200">
              <div className="text-sm font-bold text-emerald-700 mb-1">
                {application.offerDetails.offerAmount}
              </div>
              <div className="text-xs text-amber-700 font-semibold">
                Expires: {application.offerDetails.expiryDate}
              </div>
            </div>
          )}

          {application.contract && (
            <div className="mt-3 pt-3 border-t border-zinc-200">
              {application.subStatus === "Contract Signed" ? (
                <>
                  <div className="text-sm font-semibold text-zinc-900 mb-1">
                    Shoot: {application.shootStartDate} -{" "}
                    {application.shootEndDate}
                  </div>
                  {application.contract.paymentSchedule &&
                    application.contract.paymentSchedule.length > 0 && (
                      <div className="text-xs text-zinc-600 font-medium">
                        {
                          application.contract.paymentSchedule.filter(
                            (p: any) => p.status === "paid",
                          ).length
                        }
                        /{application.contract.paymentSchedule.length} payments
                        received
                      </div>
                    )}
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-semibold text-amber-700">
                    Contract awaiting signature
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {application.status === "booked" &&
          application.subStatus === "Contract Pending" ? (
            <div className="w-full space-y-2">
              <Button
                className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-[14px] px-6 h-11 font-semibold text-sm shadow-md hover:shadow-lg transition-all w-1/2"
                onClick={onShowContractSigning}
              >
                <FileText className="w-4 h-4 mr-2" />
                Sign Contract
              </Button>
              <Button
                className="bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-[14px] px-4 h-11 font-semibold text-sm shadow-md hover:shadow-lg transition-all w-1/4"
                onClick={onViewDetails}
              >
                <Eye className="w-4 h-4 mr-2" />
                Details
              </Button>
              <Button
                className="bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-[14px] px-4 h-11 font-semibold text-sm shadow-md hover:shadow-lg transition-all w-1/4"
                // onClick={onOpenMessages}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Message
              </Button>
            </div>
          ) : (
            <>
              <Button
                className="bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-[14px] px-6 h-11 font-semibold text-sm shadow-md hover:shadow-lg transition-all w-[60%]"
                onClick={onViewDetails}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Full Details
              </Button>
              {application.messageCount > 0 && (
                <Button
                  variant="outline"
                  className="bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 hover:border-zinc-300 rounded-[14px] px-4 h-11 font-semibold text-sm shadow-md hover:shadow-lg transition-all w-[40%]"
                  // onClick={onOpenMessages}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {application.unreadMessages > 0
                    ? `${application.unreadMessages} New`
                    : "Messages"}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

// Messaging Dialog Component
// function MessagingDialog({
//   application,
//   onClose,
// }: {
//   application: any;
//   onClose: () => void;
// }) {
//   const [newMessage, setNewMessage] = useState("");
//   const messages = messageThreads[application.id] || [];

//   const getSenderIcon = (sender: "casting_director" | "producer" | "you") => {
//     switch (sender) {
//       case "casting_director":
//         return <Users className="w-4 h-4" />;
//       case "producer":
//         return <Briefcase className="w-4 h-4" />;
//       case "you":
//         return (
//           <div className="w-6 h-6 rounded-full bg-[#007FFF] flex items-center justify-center text-white text-xs font-bold">
//             Y
//           </div>
//         );
//     }
//   };

//   return (
//     <Dialog open={true} onOpenChange={onClose}>
//       <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col">
//         <DialogHeader className="border-b border-zinc-200 pb-4">
//           <div className="flex items-center justify-between">
//             <div>
//               <DialogTitle className="text-2xl font-bold text-zinc-900">
//                 {application.productionTitle}
//               </DialogTitle>
//               <DialogDescription className="text-sm text-zinc-600 mt-1">
//                 {application.roleName} • {application.productionCompany}
//               </DialogDescription>
//             </div>
//             <div className="flex items-center gap-2">
//               <Badge className="bg-zinc-100 text-zinc-700 px-3 py-1.5 rounded-full text-xs font-semibold">
//                 <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
//                 {messages.length}{" "}
//                 {messages.length === 1 ? "Message" : "Messages"}
//               </Badge>
//               <Button variant="ghost" size="sm" className="rounded-full">
//                 <Phone className="w-4 h-4" />
//               </Button>
//             </div>
//           </div>
//         </DialogHeader>

//         {/* Messages Container */}
//         <div className="flex-1 overflow-y-auto py-6 px-2 space-y-4 max-h-[500px]">
//           {messages.length === 0 ? (
//             <div className="flex flex-col items-center justify-center h-full py-16 text-center">
//               <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
//                 <MessageCircle className="w-7 h-7 text-zinc-400" />
//               </div>
//               <h3 className="font-bold text-zinc-900 text-lg mb-1">
//                 No messages yet
//               </h3>
//               <p className="text-zinc-600 text-sm max-w-xs">
//                 Start a conversation with the casting team about this
//                 application.
//               </p>
//             </div>
//           ) : (
//             messages.map((message) => {
//               const isYou = message.sender === "you";
//               return (
//                 <div
//                   key={message.id}
//                   className={`flex items-start gap-3 ${isYou ? "flex-row-reverse" : ""}`}
//                 >
//                   {/* Avatar */}
//                   <div
//                     className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
//                       message.sender === "casting_director"
//                         ? "bg-[#007FFF]/10 text-[#007FFF]"
//                         : message.sender === "producer"
//                           ? "bg-emerald-100 text-emerald-700"
//                           : "bg-[#007FFF]"
//                     }`}
//                   >
//                     {getSenderIcon(message.sender)}
//                   </div>

//                   {/* Message Content */}
//                   <div
//                     className={`flex-1 max-w-[70%] ${isYou ? "items-end" : "items-start"}`}
//                   >
//                     <div
//                       className={`flex items-baseline gap-2 mb-1 ${isYou ? "flex-row-reverse" : ""}`}
//                     >
//                       <span className="font-bold text-sm text-zinc-900">
//                         {message.senderName}
//                       </span>
//                       <span className="text-xs text-zinc-500">
//                         {message.timestamp}
//                       </span>
//                     </div>

//                     {message.type === "attachment" ? (
//                       <div
//                         className={`p-4 rounded-[16px] border-2 ${
//                           isYou
//                             ? "bg-[#007FFF] border-[#007FFF] text-white"
//                             : "bg-white border-zinc-200 text-zinc-900"
//                         }`}
//                       >
//                         <div className="flex items-center gap-3">
//                           <div
//                             className={`p-2 rounded-lg ${isYou ? "bg-white/20" : "bg-zinc-100"}`}
//                           >
//                             <FileText
//                               className={`w-5 h-5 ${isYou ? "text-white" : "text-[#007FFF]"}`}
//                             />
//                           </div>
//                           <div className="flex-1">
//                             <div
//                               className={`text-sm font-semibold ${isYou ? "text-white" : "text-zinc-900"}`}
//                             >
//                               {message.attachmentName}
//                             </div>
//                             <div
//                               className={`text-xs ${isYou ? "text-white/80" : "text-zinc-600"}`}
//                             >
//                               {message.content}
//                             </div>
//                           </div>
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             className={
//                               isYou
//                                 ? "text-white hover:bg-white/20"
//                                 : "text-[#007FFF] hover:bg-zinc-100"
//                             }
//                           >
//                             <Download className="w-4 h-4" />
//                           </Button>
//                         </div>
//                       </div>
//                     ) : (
//                       <div
//                         className={`p-4 rounded-[16px] ${
//                           isYou
//                             ? "bg-[#007FFF] text-white"
//                             : "bg-zinc-100 text-zinc-900"
//                         }`}
//                       >
//                         <p className="text-sm leading-relaxed">
//                           {message.content}
//                         </p>
//                       </div>
//                     )}

//                     {/* Unread indicator */}
//                     {!message.read && !isYou && (
//                       <Badge className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 mt-1 rounded-md">
//                         NEW
//                       </Badge>
//                     )}
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>

//         {/* Message Input */}
//         <div className="border-t border-zinc-200 pt-4 mt-4">
//           <div className="flex items-end gap-3">
//             <div className="flex-1">
//               <textarea
//                 value={newMessage}
//                 onChange={(e) => setNewMessage(e.target.value)}
//                 placeholder="Type your message here..."
//                 rows={3}
//                 className="w-full border-2 border-zinc-200 rounded-[14px] px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] resize-none"
//               />
//             </div>
//             <div className="flex flex-col gap-2">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 className="rounded-[12px] border-2 border-zinc-200 hover:border-zinc-300 px-3 h-9"
//               >
//                 <Upload className="w-4 h-4" />
//               </Button>
//               <Button
//                 className="bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-[12px] px-6 h-10 font-semibold text-sm shadow-md"
//                 onClick={() => {
//                   if (newMessage.trim()) {
//                     // In a real app, this would send the message
//                     console.log("Sending message:", newMessage);
//                     setNewMessage("");
//                   }
//                 }}
//               >
//                 <Send className="w-4 h-4 mr-2" />
//                 Send
//               </Button>
//             </div>
//           </div>
//           <p className="text-xs text-zinc-500 mt-2">
//             💡 <strong>Tip:</strong> Be professional and concise in your
//             communication with the casting team.
//           </p>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// }
