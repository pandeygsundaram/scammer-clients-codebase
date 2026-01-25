// import { useEffect, useState } from "react";
// import { Card } from "../ui/card";
// import { Badge } from "../ui/badge";
// import { Button } from "../ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../ui/select";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
// import { Progress } from "../ui/progress";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogDescription,
// } from "../ui/dialog";
// import {
//   Clock,
//   DollarSign,
//   Briefcase,
//   Star,
//   Eye,
//   TrendingUp,
//   AlertCircle,
//   CheckCircle2,
//   XCircle,
//   Send,
//   Calendar,
//   MapPin,
//   FileText,
//   Download,
//   MessageCircle,
//   Target,
//   Award,
//   Zap,
//   Users,
//   Video,
//   Mic,
//   Upload,
//   ExternalLink,
//   ChevronRight,
//   Filter,
//   BarChart3,
//   TrendingDown,
//   Lightbulb,
//   UserX,
//   Archive,
//   ChevronDown,
//   X,
//   Check,
//   Phone,
//   Mail,
// } from "lucide-react";
// import {
//   myApplicationsData,
//   applicationAnalytics,
//   Application,
// } from "../MyApplicationsData";
// import { api } from "@/shared/lib/api/client";

// export function MyApplications() {
//   const [activeStatus, setActiveStatus] = useState("all");
//   const [sortBy, setSortBy] = useState("most-recent");
//   const [filterRoleType, setFilterRoleType] = useState("all");
//   const [filterProduction, setFilterProduction] = useState("all");
//   const [selectedApplication, setSelectedApplication] =
//     useState<Application | null>(null);
//   const [showAnalytics, setShowAnalytics] = useState(true);

//   // Filter applications
//   const filteredApplications = myApplicationsData.filter((app) => {
//     if (activeStatus !== "all" && app.status !== activeStatus) return false;
//     if (filterRoleType !== "all" && app.roleType !== filterRoleType)
//       return false;
//     if (filterProduction !== "all" && app.type !== filterProduction)
//       return false;
//     return true;
//   });

//   useEffect(() => {
//     const res = async () => {
//       const res = await api.get("/audition-projects/submit-application/");
//       return res.data;
//     }
//     res();
//   }, []);

//   // Sort applications
//   const sortedApplications = [...filteredApplications].sort((a, b) => {
//     switch (sortBy) {
//       case "most-recent":
//         return (
//           new Date(b.appliedDateISO).getTime() -
//           new Date(a.appliedDateISO).getTime()
//         );
//       case "highest-pay":
//         return b.payNumeric - a.payNumeric;
//       case "success-probability":
//         return b.successProbability - a.successProbability;
//       case "deadline":
//         if (!a.actionDeadline) return 1;
//         if (!b.actionDeadline) return -1;
//         return (
//           new Date(a.actionDeadline).getTime() -
//           new Date(b.actionDeadline).getTime()
//         );
//       default:
//         return 0;
//     }
//   });

//   // Get action required items
//   const actionRequiredApps = myApplicationsData.filter(
//     (app) => app.actionRequired,
//   );
//   const urgentActions = actionRequiredApps.filter((app) => app.urgent);
//   const thisWeekActions = actionRequiredApps.filter(
//     (app) => !app.urgent && app.actionType !== "follow-up",
//   );
//   const todoActions = actionRequiredApps.filter(
//     (app) => app.actionType === "follow-up",
//   );

//   // Count by status
//   const pendingCount = myApplicationsData.filter(
//     (app) => app.status === "pending",
//   ).length;
//   const shortlistedCount = myApplicationsData.filter(
//     (app) => app.status === "shortlisted",
//   ).length;
//   const offerCount = myApplicationsData.filter(
//     (app) => app.status === "offer",
//   ).length;
//   const bookedCount = myApplicationsData.filter(
//     (app) => app.status === "booked",
//   ).length;
//   const rejectedCount = myApplicationsData.filter(
//     (app) => app.status === "rejected",
//   ).length;
//   const withdrawnCount = myApplicationsData.filter(
//     (app) => app.status === "withdrawn",
//   ).length;

//   // Status icon helper
//   const getStatusIcon = (status: string) => {
//     switch (status) {
//       case "pending":
//         return <Clock className="w-4 h-4" />;
//       case "shortlisted":
//         return <Star className="w-4 h-4" />;
//       case "offer":
//         return <FileText className="w-4 h-4" />;
//       case "booked":
//         return <CheckCircle2 className="w-4 h-4" />;
//       case "rejected":
//         return <XCircle className="w-4 h-4" />;
//       case "withdrawn":
//         return <UserX className="w-4 h-4" />;
//       default:
//         return <Briefcase className="w-4 h-4" />;
//     }
//   };

//   // Status color helper
//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "pending":
//         return "bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white";
//       case "shortlisted":
//         return "bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white";
//       case "offer":
//         return "bg-gradient-to-r from-[#10B981] to-[#059669] text-white";
//       case "booked":
//         return "bg-gradient-to-r from-[#10B981] to-[#059669] text-white";
//       case "rejected":
//         return "bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white";
//       case "withdrawn":
//         return "bg-[#6B7280] text-white";
//       default:
//         return "bg-[#F3F4F6] text-[#374151]";
//     }
//   };

//   // Action type badge
//   const getActionTypeBadge = (actionType: string | undefined) => {
//     if (!actionType) return null;

//     switch (actionType) {
//       case "callback-soon":
//         return (
//           <Badge className="bg-[#EF4444] text-white text-xs px-2 py-1 rounded-full animate-pulse">
//             <Zap className="w-3 h-3 mr-1" />
//             CALLBACK SOON
//           </Badge>
//         );
//       case "respond-to-offer":
//         return (
//           <Badge className="bg-[#10B981] text-white text-xs px-2 py-1 rounded-full">
//             <FileText className="w-3 h-3 mr-1" />
//             RESPOND TO OFFER
//           </Badge>
//         );
//       case "upload-materials":
//         return (
//           <Badge className="bg-[#6366F1] text-white text-xs px-2 py-1 rounded-full">
//             <Upload className="w-3 h-3 mr-1" />
//             UPLOAD REQUIRED
//           </Badge>
//         );
//       case "contract-expiring":
//         return (
//           <Badge className="bg-[#F59E0B] text-white text-xs px-2 py-1 rounded-full">
//             <AlertCircle className="w-3 h-3 mr-1" />
//             CONTRACT EXPIRING
//           </Badge>
//         );
//       case "follow-up":
//         return (
//           <Badge className="bg-[#8B5CF6] text-white text-xs px-2 py-1 rounded-full">
//             <MessageCircle className="w-3 h-3 mr-1" />
//             FOLLOW UP
//           </Badge>
//         );
//       default:
//         return null;
//     }
//   };

//   return (
//     <div className="w-full space-y-6">
//       {/* Analytics Dashboard */}
//       {showAnalytics && (
//         <Card className="border-none shadow-sm bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white relative overflow-hidden">
//           <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
//           <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>

//           <div className="p-6 relative z-10">
//             <div className="flex items-center justify-between mb-5">
//               <div className="flex items-center gap-2">
//                 <BarChart3 className="w-5 h-5" />
//                 <h2 className="font-bold text-lg">
//                   Your Application Analytics
//                 </h2>
//               </div>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 className="text-white hover:bg-white/10"
//                 onClick={() => setShowAnalytics(false)}
//               >
//                 <X className="w-4 h-4" />
//               </Button>
//             </div>

//             {/* Stats Grid */}
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
//               <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
//                 <div className="text-3xl font-bold mb-1">
//                   {applicationAnalytics.last90Days.applied}
//                 </div>
//                 <div className="text-sm text-white/80">
//                   Applications (90 days)
//                 </div>
//                 <div className="text-xs text-white/60 mt-1">
//                   ↑ 23% vs last quarter
//                 </div>
//               </div>
//               <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
//                 <div className="text-3xl font-bold mb-1">
//                   {applicationAnalytics.last90Days.bookingRate}%
//                 </div>
//                 <div className="text-sm text-white/80">Booking Rate</div>
//                 <div className="text-xs text-white/60 mt-1">
//                   Industry avg: 6.2%
//                 </div>
//               </div>
//               <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
//                 <div className="text-3xl font-bold mb-1">
//                   {applicationAnalytics.last90Days.avgResponseTime}d
//                 </div>
//                 <div className="text-sm text-white/80">Avg Response Time</div>
//                 <div className="text-xs text-white/60 mt-1">
//                   Faster than 70% of productions
//                 </div>
//               </div>
//               <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
//                 <div className="text-3xl font-bold mb-1">
//                   {applicationAnalytics.earningsPotential.bookedProjects}
//                 </div>
//                 <div className="text-sm text-white/80">Booked Earnings</div>
//                 <div className="text-xs text-white/60 mt-1">
//                   + {applicationAnalytics.earningsPotential.pendingOffers}{" "}
//                   pending
//                 </div>
//               </div>
//             </div>

//             {/* Success Funnel */}
//             <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
//               <h3 className="font-semibold text-sm mb-3">
//                 Success Funnel (Last 90 Days)
//               </h3>
//               <div className="space-y-2">
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Applied</span>
//                     <span>{applicationAnalytics.successFunnel.applied}</span>
//                   </div>
//                   <Progress value={100} className="h-2 bg-white/20" />
//                 </div>
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Viewed by Producer</span>
//                     <span>
//                       {applicationAnalytics.successFunnel.viewed} (
//                       {Math.round(
//                         (applicationAnalytics.successFunnel.viewed /
//                           applicationAnalytics.successFunnel.applied) *
//                           100,
//                       )}
//                       %)
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       (applicationAnalytics.successFunnel.viewed /
//                         applicationAnalytics.successFunnel.applied) *
//                       100
//                     }
//                     className="h-2 bg-white/20"
//                   />
//                 </div>
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Shortlisted</span>
//                     <span>
//                       {applicationAnalytics.successFunnel.shortlisted} (
//                       {Math.round(
//                         (applicationAnalytics.successFunnel.shortlisted /
//                           applicationAnalytics.successFunnel.applied) *
//                           100,
//                       )}
//                       %)
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       (applicationAnalytics.successFunnel.shortlisted /
//                         applicationAnalytics.successFunnel.applied) *
//                       100
//                     }
//                     className="h-2 bg-white/20"
//                   />
//                 </div>
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Callbacks</span>
//                     <span>
//                       {applicationAnalytics.successFunnel.callbacks} (
//                       {Math.round(
//                         (applicationAnalytics.successFunnel.callbacks /
//                           applicationAnalytics.successFunnel.applied) *
//                           100,
//                       )}
//                       %)
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       (applicationAnalytics.successFunnel.callbacks /
//                         applicationAnalytics.successFunnel.applied) *
//                       100
//                     }
//                     className="h-2 bg-white/20"
//                   />
//                 </div>
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Offers Received</span>
//                     <span>
//                       {applicationAnalytics.successFunnel.offers} (
//                       {Math.round(
//                         (applicationAnalytics.successFunnel.offers /
//                           applicationAnalytics.successFunnel.applied) *
//                           100,
//                       )}
//                       %)
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       (applicationAnalytics.successFunnel.offers /
//                         applicationAnalytics.successFunnel.applied) *
//                       100
//                     }
//                     className="h-2 bg-white/20"
//                   />
//                 </div>
//                 <div>
//                   <div className="flex items-center justify-between text-xs mb-1">
//                     <span>Booked</span>
//                     <span className="font-bold">
//                       {applicationAnalytics.successFunnel.booked} (
//                       {Math.round(
//                         (applicationAnalytics.successFunnel.booked /
//                           applicationAnalytics.successFunnel.applied) *
//                           100,
//                       )}
//                       %)
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       (applicationAnalytics.successFunnel.booked /
//                         applicationAnalytics.successFunnel.applied) *
//                       100
//                     }
//                     className="h-2 bg-white/20"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </Card>
//       )}

//       {/* Quick Insights */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <Card className="border-l-4 border-l-[#10B981] bg-[#ECFDF5] shadow-sm">
//           <div className="p-4">
//             <div className="flex items-start gap-3">
//               <div className="bg-[#10B981] rounded-full p-2">
//                 <Lightbulb className="w-4 h-4 text-white" />
//               </div>
//               <div>
//                 <h4 className="font-semibold text-[#111827] text-sm mb-1">
//                   💡 Smart Insights
//                 </h4>
//                 <ul className="space-y-1 text-xs text-[#374151]">
//                   {applicationAnalytics.insights.map((insight, idx) => (
//                     <li key={idx} className="flex items-start gap-2">
//                       <span className="text-[#10B981] mt-0.5">•</span>
//                       <span>{insight.text}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             </div>
//           </div>
//         </Card>

//         <Card className="border-l-4 border-l-[#F59E0B] bg-[#FFFBEB] shadow-sm">
//           <div className="p-4">
//             <div className="flex items-start gap-3">
//               <div className="bg-[#F59E0B] rounded-full p-2">
//                 <TrendingUp className="w-4 h-4 text-white" />
//               </div>
//               <div>
//                 <h4 className="font-semibold text-[#111827] text-sm mb-1">
//                   📈 Areas for Improvement
//                 </h4>
//                 <ul className="space-y-1 text-xs text-[#374151]">
//                   {applicationAnalytics.improvements.map((improvement, idx) => (
//                     <li key={idx} className="flex items-start gap-2">
//                       <span className="text-[#F59E0B] mt-0.5">•</span>
//                       <span>{improvement.text}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             </div>
//           </div>
//         </Card>
//       </div>

//       {/* Action Required Dashboard */}
//       {actionRequiredApps.length > 0 && (
//         <Card className="border-2 border-[#EF4444] shadow-lg">
//           <div className="bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white p-4">
//             <div className="flex items-center gap-2">
//               <AlertCircle className="w-5 h-5" />
//               <h3 className="font-bold text-lg">
//                 Action Required ({actionRequiredApps.length})
//               </h3>
//             </div>
//             <p className="text-sm text-white/80 mt-1">
//               These applications need your immediate attention
//             </p>
//           </div>

//           <div className="p-5 space-y-4">
//             {/* Urgent */}
//             {urgentActions.length > 0 && (
//               <div>
//                 <h4 className="font-bold text-[#EF4444] text-sm mb-2 flex items-center gap-2">
//                   <Zap className="w-4 h-4" />
//                   🚨 URGENT ({urgentActions.length})
//                 </h4>
//                 <div className="space-y-2">
//                   {urgentActions.map((app) => (
//                     <div
//                       key={app.id}
//                       className="bg-[#FEF2F2] border border-[#EF4444] rounded-lg p-3 hover:shadow-md transition-shadow"
//                     >
//                       <div className="flex items-start justify-between gap-3">
//                         <div className="flex-1">
//                           <div className="flex items-center gap-2 mb-1">
//                             {getActionTypeBadge(app.actionType)}
//                           </div>
//                           <h5 className="font-bold text-[#111827] text-sm">
//                             {app.productionTitle}
//                           </h5>
//                           <p className="text-xs text-[#6B7280]">
//                             {app.roleName} • {app.productionCompany}
//                           </p>
//                           {app.actionDeadline && (
//                             <div className="flex items-center gap-1 text-xs text-[#EF4444] font-semibold mt-1">
//                               <Clock className="w-3 h-3" />
//                               <span>Due: {app.actionDeadline}</span>
//                             </div>
//                           )}
//                         </div>
//                         <Button
//                           size="sm"
//                           className="bg-gradient-to-r from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white rounded-lg px-4 h-8 font-semibold text-xs"
//                           onClick={() => setSelectedApplication(app)}
//                         >
//                           Take Action
//                         </Button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* This Week */}
//             {thisWeekActions.length > 0 && (
//               <div>
//                 <h4 className="font-bold text-[#F59E0B] text-sm mb-2 flex items-center gap-2">
//                   <Calendar className="w-4 h-4" />⏰ THIS WEEK (
//                   {thisWeekActions.length})
//                 </h4>
//                 <div className="space-y-2">
//                   {thisWeekActions.map((app) => (
//                     <div
//                       key={app.id}
//                       className="bg-[#FFFBEB] border border-[#F59E0B] rounded-lg p-3"
//                     >
//                       <div className="flex items-start justify-between gap-3">
//                         <div className="flex-1">
//                           <div className="flex items-center gap-2 mb-1">
//                             {getActionTypeBadge(app.actionType)}
//                           </div>
//                           <h5 className="font-bold text-[#111827] text-sm">
//                             {app.productionTitle}
//                           </h5>
//                           <p className="text-xs text-[#6B7280]">
//                             {app.roleName}
//                           </p>
//                         </div>
//                         <Button
//                           size="sm"
//                           variant="outline"
//                           className="border-[#F59E0B] text-[#F59E0B] rounded-lg px-4 h-8 font-semibold text-xs"
//                           onClick={() => setSelectedApplication(app)}
//                         >
//                           View Details
//                         </Button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* To Do */}
//             {todoActions.length > 0 && (
//               <div>
//                 <h4 className="font-bold text-[#6366F1] text-sm mb-2 flex items-center gap-2">
//                   <CheckCircle2 className="w-4 h-4" />
//                   📋 TO DO ({todoActions.length})
//                 </h4>
//                 <div className="space-y-2">
//                   {todoActions.map((app) => (
//                     <div
//                       key={app.id}
//                       className="bg-white border border-[#E5E7EB] rounded-lg p-3"
//                     >
//                       <div className="flex items-start justify-between gap-3">
//                         <div className="flex-1">
//                           <h5 className="font-bold text-[#111827] text-sm">
//                             {app.productionTitle}
//                           </h5>
//                           <p className="text-xs text-[#6B7280]">
//                             {app.roleName} • Follow up recommended
//                           </p>
//                         </div>
//                         <Button
//                           size="sm"
//                           variant="ghost"
//                           className="text-[#6366F1] rounded-lg px-4 h-8 font-semibold text-xs"
//                         >
//                           Follow Up
//                         </Button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </Card>
//       )}

//       {/* Filters & Sorting */}
//       <Card className="border-none shadow-sm">
//         <div className="p-5">
//           <div className="flex flex-wrap items-center gap-4">
//             <div className="flex-1 min-w-[180px]">
//               <Select value={filterRoleType} onValueChange={setFilterRoleType}>
//                 <SelectTrigger className="w-full border-[#E5E7EB] rounded-lg h-10">
//                   <SelectValue placeholder="Role Type" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Role Types</SelectItem>
//                   <SelectItem value="Lead">Lead</SelectItem>
//                   <SelectItem value="Supporting">Supporting</SelectItem>
//                   <SelectItem value="Character">Character</SelectItem>
//                   <SelectItem value="Voice">Voice</SelectItem>
//                   <SelectItem value="Commercial">Commercial</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="flex-1 min-w-[180px]">
//               <Select
//                 value={filterProduction}
//                 onValueChange={setFilterProduction}
//               >
//                 <SelectTrigger className="w-full border-[#E5E7EB] rounded-lg h-10">
//                   <SelectValue placeholder="Production Type" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Production Types</SelectItem>
//                   <SelectItem value="Feature Film">Feature Film</SelectItem>
//                   <SelectItem value="Web Series">Web Series</SelectItem>
//                   <SelectItem value="Commercial">Commercial</SelectItem>
//                   <SelectItem value="Dubbing">Dubbing</SelectItem>
//                   <SelectItem value="Theater">Theater</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="flex-1 min-w-[180px]">
//               <Select value={sortBy} onValueChange={setSortBy}>
//                 <SelectTrigger className="w-full border-[#E5E7EB] rounded-lg h-10">
//                   <SelectValue placeholder="Sort By" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="most-recent">Most Recent</SelectItem>
//                   <SelectItem value="highest-pay">Highest Pay</SelectItem>
//                   <SelectItem value="success-probability">
//                     Success Probability
//                   </SelectItem>
//                   <SelectItem value="deadline">
//                     Deadline (Urgent First)
//                   </SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>
//         </div>
//       </Card>

//       {/* Status Tabs */}
//       <Tabs
//         value={activeStatus}
//         onValueChange={setActiveStatus}
//         className="w-full"
//       >
//         <TabsList className="grid w-full grid-cols-7 bg-white border border-[#E5E7EB] rounded-lg p-1 shadow-sm">
//           <TabsTrigger
//             value="all"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             All ({myApplicationsData.length})
//           </TabsTrigger>
//           <TabsTrigger
//             value="pending"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#F59E0B] data-[state=active]:to-[#D97706] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <Clock className="w-3 h-3 mr-1" />
//             Pending ({pendingCount})
//           </TabsTrigger>
//           <TabsTrigger
//             value="shortlisted"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <Star className="w-3 h-3 mr-1" />
//             Shortlisted ({shortlistedCount})
//           </TabsTrigger>
//           <TabsTrigger
//             value="offer"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#10B981] data-[state=active]:to-[#059669] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <FileText className="w-3 h-3 mr-1" />
//             Offers ({offerCount})
//           </TabsTrigger>
//           <TabsTrigger
//             value="booked"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#10B981] data-[state=active]:to-[#059669] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <CheckCircle2 className="w-3 h-3 mr-1" />
//             Booked ({bookedCount})
//           </TabsTrigger>
//           <TabsTrigger
//             value="rejected"
//             className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#EF4444] data-[state=active]:to-[#DC2626] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <XCircle className="w-3 h-3 mr-1" />
//             Rejected ({rejectedCount})
//           </TabsTrigger>
//           <TabsTrigger
//             value="withdrawn"
//             className="rounded-lg data-[state=active]:bg-[#6B7280] data-[state=active]:text-white font-semibold text-xs py-2"
//           >
//             <UserX className="w-3 h-3 mr-1" />
//             Withdrawn ({withdrawnCount})
//           </TabsTrigger>
//         </TabsList>

//         {/* Content for all tabs */}
//         <TabsContent value={activeStatus} className="mt-6">
//           <div className="space-y-4">
//             {sortedApplications.length === 0 ? (
//               <Card className="border-none shadow-sm">
//                 <div className="p-12 text-center">
//                   <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
//                     <Briefcase className="w-8 h-8 text-[#9CA3AF]" />
//                   </div>
//                   <h3 className="font-bold text-[#111827] text-lg mb-2">
//                     No applications found
//                   </h3>
//                   <p className="text-[#6B7280] text-sm">
//                     Try adjusting your filters or browse available opportunities
//                   </p>
//                 </div>
//               </Card>
//             ) : (
//               sortedApplications.map((app) => (
//                 <ApplicationCard
//                   key={app.id}
//                   application={app}
//                   onViewDetails={() => setSelectedApplication(app)}
//                   getStatusIcon={getStatusIcon}
//                   getStatusColor={getStatusColor}
//                   getActionTypeBadge={getActionTypeBadge}
//                 />
//               ))
//             )}
//           </div>
//         </TabsContent>
//       </Tabs>

//       {/* Application Details Dialog */}
//       {selectedApplication && (
//         <ApplicationDetailsDialog
//           application={selectedApplication}
//           onClose={() => setSelectedApplication(null)}
//           getStatusIcon={getStatusIcon}
//           getStatusColor={getStatusColor}
//         />
//       )}
//     </div>
//   );
// }

// // Application Card Component
// function ApplicationCard({
//   application,
//   onViewDetails,
//   getStatusIcon,
//   getStatusColor,
//   getActionTypeBadge,
// }: {
//   application: Application;
//   onViewDetails: () => void;
//   getStatusIcon: (status: string) => JSX.Element;
//   getStatusColor: (status: string) => string;
//   getActionTypeBadge: (actionType: string | undefined) => JSX.Element | null;
// }) {
//   return (
//     <Card
//       className={`border-2 rounded-xl shadow-sm hover:shadow-md transition-all ${
//         application.actionRequired
//           ? "border-[#EF4444] bg-gradient-to-r from-[#FEF2F2] to-white"
//           : "border-[#E5E7EB] bg-white"
//       }`}
//     >
//       <div className="p-5">
//         {/* Header */}
//         <div className="flex items-start justify-between mb-3">
//           <div className="flex items-center gap-2">
//             <Badge
//               className={`${getStatusColor(application.status)} text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1`}
//             >
//               {getStatusIcon(application.status)}
//               <span className="uppercase">{application.status}</span>
//             </Badge>
//             {application.actionRequired &&
//               getActionTypeBadge(application.actionType)}
//             {application.featured && (
//               <Badge className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white text-xs px-2 py-1 rounded">
//                 <Star className="w-3 h-3 mr-1" />
//                 Featured
//               </Badge>
//             )}
//           </div>
//           <div className="text-right">
//             <div className="text-xs text-[#9CA3AF]">
//               Applied {application.appliedDate}
//             </div>
//             {application.viewCount > 0 && (
//               <div className="text-xs text-[#6366F1] font-semibold flex items-center gap-1 justify-end mt-1">
//                 <Eye className="w-3 h-3" />
//                 Viewed {application.viewCount}x
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="mb-4">
//           <h3 className="font-bold text-[#111827] text-lg mb-1">
//             {application.productionTitle}
//           </h3>
//           <p className="text-sm text-[#6B7280] mb-3">
//             <span className="font-semibold text-[#374151]">
//               {application.roleName}
//             </span>{" "}
//             • {application.productionCompany}
//           </p>

//           <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280]">
//             <div className="flex items-center gap-1">
//               <Briefcase className="w-4 h-4" />
//               <span>{application.type}</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <DollarSign className="w-4 h-4 text-[#10B981]" />
//               <span className="font-semibold text-[#10B981]">
//                 {application.pay}
//               </span>
//             </div>
//             <div className="flex items-center gap-1">
//               <MapPin className="w-4 h-4" />
//               <span>{application.location}</span>
//             </div>
//             {application.successProbability > 0 && (
//               <div className="flex items-center gap-1">
//                 <Target className="w-4 h-4 text-[#6366F1]" />
//                 <span className="font-semibold text-[#6366F1]">
//                   {application.successProbability}% match
//                 </span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Sub Status Info */}
//         <div className="bg-[#F9FAFB] rounded-lg p-3 mb-4">
//           <div className="text-xs text-[#6B7280] mb-1">Current Status</div>
//           <div className="font-semibold text-[#374151]">
//             {application.subStatus}
//           </div>

//           {application.callback && (
//             <div className="mt-2 pt-2 border-t border-[#E5E7EB]">
//               <div className="flex items-center gap-2 text-sm">
//                 <Calendar className="w-4 h-4 text-[#6366F1]" />
//                 <span className="font-semibold text-[#111827]">
//                   Callback: {application.callback.date} at{" "}
//                   {application.callback.time}
//                 </span>
//               </div>
//               <div className="text-xs text-[#6B7280] mt-1">
//                 {
//                   application.callback.preparationItems.filter(
//                     (item) => item.completed,
//                   ).length
//                 }
//                 /{application.callback.preparationItems.length} preparation
//                 items complete
//               </div>
//             </div>
//           )}

//           {application.offerDetails && (
//             <div className="mt-2 pt-2 border-t border-[#E5E7EB]">
//               <div className="text-sm font-bold text-[#10B981] mb-1">
//                 {application.offerDetails.offerAmount}
//               </div>
//               <div className="text-xs text-[#EF4444] font-semibold">
//                 Expires: {application.offerDetails.expiryDate}
//               </div>
//             </div>
//           )}

//           {application.contract && (
//             <div className="mt-2 pt-2 border-t border-[#E5E7EB]">
//               <div className="text-sm font-semibold text-[#111827] mb-1">
//                 Shoot: {application.shootStartDate} - {application.shootEndDate}
//               </div>
//               <div className="text-xs text-[#6B7280]">
//                 {
//                   application.contract.paymentSchedule.filter(
//                     (p) => p.status === "paid",
//                   ).length
//                 }
//                 /{application.contract.paymentSchedule.length} payments received
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Actions */}
//         <div className="flex items-center gap-2">
//           <Button
//             className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#4F46E5] hover:to-[#7C3AED] text-white rounded-lg px-5 h-10 font-semibold text-sm shadow-sm flex-1"
//             onClick={onViewDetails}
//           >
//             <Eye className="w-4 h-4 mr-2" />
//             View Full Details
//           </Button>
//           {application.messageCount > 0 && (
//             <Button
//               variant="outline"
//               className="border-[#E5E7EB] rounded-lg px-4 h-10"
//             >
//               <MessageCircle className="w-4 h-4 mr-2" />
//               Messages{" "}
//               {application.unreadMessages > 0 &&
//                 `(${application.unreadMessages})`}
//             </Button>
//           )}
//         </div>
//       </div>
//     </Card>
//   );
// }

// // Application Details Dialog Component
// function ApplicationDetailsDialog({
//   application,
//   onClose,
//   getStatusIcon,
//   getStatusColor,
// }: {
//   application: Application;
//   onClose: () => void;
//   getStatusIcon: (status: string) => JSX.Element;
//   getStatusColor: (status: string) => string;
// }) {
//   return (
//     <Dialog open={true} onOpenChange={onClose}>
//       <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-2xl">
//             {application.productionTitle}
//           </DialogTitle>
//           <DialogDescription>
//             {application.roleName} • {application.productionCompany}
//           </DialogDescription>
//         </DialogHeader>

//         <div className="space-y-6 py-4">
//           {/* Status & Match Score */}
//           <div className="flex items-center gap-3">
//             <Badge
//               className={`${getStatusColor(application.status)} text-sm font-semibold px-4 py-2 rounded-full flex items-center gap-2`}
//             >
//               {getStatusIcon(application.status)}
//               <span className="uppercase">
//                 {application.status}: {application.subStatus}
//               </span>
//             </Badge>
//             {application.successProbability > 0 && (
//               <Badge className="bg-[#6366F1] text-white text-sm px-4 py-2 rounded-full">
//                 {application.successProbability}% Success Probability
//               </Badge>
//             )}
//           </div>

//           {/* Timeline */}
//           <div>
//             <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
//               <Clock className="w-5 h-5" />
//               Application Timeline
//             </h3>
//             <div className="relative pl-8 space-y-4">
//               <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-[#E5E7EB]"></div>
//               {application.timeline.map((event, idx) => (
//                 <div key={idx} className="relative">
//                   <div className="absolute -left-8 w-6 h-6 bg-[#6366F1] rounded-full flex items-center justify-center">
//                     <div className="w-2 h-2 bg-white rounded-full"></div>
//                   </div>
//                   <div className="bg-[#F9FAFB] rounded-lg p-3">
//                     <div className="flex items-center justify-between mb-1">
//                       <span className="font-semibold text-[#111827] text-sm">
//                         {event.status}
//                       </span>
//                       <span className="text-xs text-[#6B7280]">
//                         {event.date}
//                       </span>
//                     </div>
//                     <p className="text-sm text-[#6B7280]">
//                       {event.description}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Callback Details */}
//           {application.callback && (
//             <div>
//               <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
//                 <Calendar className="w-5 h-5" />
//                 Callback Details
//               </h3>
//               <Card className="border-2 border-[#6366F1] bg-gradient-to-r from-[#EEF2FF] to-white">
//                 <div className="p-5 space-y-3">
//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <div className="text-xs text-[#6B7280] mb-1">
//                         Date & Time
//                       </div>
//                       <div className="font-bold text-[#111827]">
//                         {application.callback.date}
//                       </div>
//                       <div className="text-sm text-[#374151]">
//                         {application.callback.time}
//                       </div>
//                     </div>
//                     <div>
//                       <div className="text-xs text-[#6B7280] mb-1">
//                         Location
//                       </div>
//                       <div className="font-semibold text-[#111827]">
//                         {application.callback.location}
//                       </div>
//                       <div className="text-xs text-[#6B7280]">
//                         {application.callback.address}
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <div className="text-xs text-[#6B7280] mb-2">
//                       Meeting With
//                     </div>
//                     <div className="flex flex-wrap gap-2">
//                       {application.callback.meetingWith.map((person, idx) => (
//                         <Badge
//                           key={idx}
//                           className="bg-[#DBEAFE] text-[#1E40AF] text-xs px-2 py-1 rounded"
//                         >
//                           <Users className="w-3 h-3 mr-1" />
//                           {person}
//                         </Badge>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <div className="text-xs text-[#6B7280] mb-2">
//                       Preparation Checklist
//                     </div>
//                     <div className="space-y-2">
//                       {application.callback.preparationItems.map(
//                         (item, idx) => (
//                           <div key={idx} className="flex items-center gap-2">
//                             {item.completed ? (
//                               <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
//                             ) : (
//                               <div className="w-4 h-4 border-2 border-[#E5E7EB] rounded"></div>
//                             )}
//                             <span
//                               className={`text-sm ${item.completed ? "text-[#6B7280] line-through" : "text-[#111827]"}`}
//                             >
//                               {item.item}
//                             </span>
//                           </div>
//                         ),
//                       )}
//                     </div>
//                   </div>

//                   {application.callback.notes && (
//                     <div className="bg-[#FEF3C7] border border-[#F59E0B] rounded-lg p-3">
//                       <div className="text-xs font-semibold text-[#92400E] mb-1">
//                         📝 Important Notes
//                       </div>
//                       <p className="text-sm text-[#78350F]">
//                         {application.callback.notes}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//               </Card>
//             </div>
//           )}

//           {/* Contract Details */}
//           {application.contract && (
//             <div>
//               <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
//                 <FileText className="w-5 h-5" />
//                 Contract & Payment Details
//               </h3>
//               <Card className="border-2 border-[#10B981]">
//                 <div className="p-5 space-y-4">
//                   <div className="grid grid-cols-3 gap-4">
//                     <div>
//                       <div className="text-xs text-[#6B7280] mb-1">
//                         Total Amount
//                       </div>
//                       <div className="font-bold text-[#10B981] text-xl">
//                         {application.contract.totalAmount}
//                       </div>
//                     </div>
//                     <div>
//                       <div className="text-xs text-[#6B7280] mb-1">
//                         Contract Period
//                       </div>
//                       <div className="font-semibold text-[#111827] text-sm">
//                         {application.shootStartDate}
//                       </div>
//                       <div className="text-xs text-[#6B7280]">
//                         to {application.shootEndDate}
//                       </div>
//                     </div>
//                     <div>
//                       <div className="text-xs text-[#6B7280] mb-1">
//                         Signed On
//                       </div>
//                       <div className="font-semibold text-[#111827]">
//                         {application.contract.signedDate}
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <div className="text-sm font-semibold text-[#111827] mb-2">
//                       Payment Schedule
//                     </div>
//                     <div className="space-y-2">
//                       {application.contract.paymentSchedule.map(
//                         (payment, idx) => (
//                           <div
//                             key={idx}
//                             className="flex items-center justify-between bg-[#F9FAFB] rounded-lg p-3"
//                           >
//                             <div>
//                               <div className="font-semibold text-[#111827] text-sm">
//                                 {payment.milestone}
//                               </div>
//                               <div className="text-xs text-[#6B7280]">
//                                 Due: {payment.dueDate}
//                               </div>
//                             </div>
//                             <div className="flex items-center gap-3">
//                               <div className="font-bold text-[#111827]">
//                                 {payment.amount}
//                               </div>
//                               <Badge
//                                 className={`${
//                                   payment.status === "paid"
//                                     ? "bg-[#10B981] text-white"
//                                     : payment.status === "pending"
//                                       ? "bg-[#F59E0B] text-white"
//                                       : "bg-[#E5E7EB] text-[#6B7280]"
//                                 } text-xs px-3 py-1 rounded-full uppercase`}
//                               >
//                                 {payment.status}
//                               </Badge>
//                             </div>
//                           </div>
//                         ),
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </Card>
//             </div>
//           )}

//           {/* Submitted Documents */}
//           {application.documentsSubmitted.length > 0 && (
//             <div>
//               <h3 className="font-bold text-[#111827] mb-3 flex items-center gap-2">
//                 <FileText className="w-5 h-5" />
//                 Submitted Materials
//               </h3>
//               <div className="grid grid-cols-2 gap-3">
//                 {application.documentsSubmitted.map((doc) => (
//                   <div
//                     key={doc.id}
//                     className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3 flex items-center justify-between"
//                   >
//                     <div className="flex items-center gap-2">
//                       <FileText className="w-4 h-4 text-[#6366F1]" />
//                       <div>
//                         <div className="font-semibold text-[#111827] text-sm">
//                           {doc.name}
//                         </div>
//                         <div className="text-xs text-[#6B7280]">
//                           Uploaded {doc.uploadedAt}
//                         </div>
//                       </div>
//                     </div>
//                     <Button
//                       size="sm"
//                       variant="ghost"
//                       className="text-[#6366F1]"
//                     >
//                       <Download className="w-4 h-4" />
//                     </Button>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Actions */}
//           <div className="flex items-center gap-3 pt-4 border-t border-[#E5E7EB]">
//             <Button
//               variant="outline"
//               className="flex-1 border-[#E5E7EB] rounded-lg px-5 h-11 font-semibold"
//               onClick={onClose}
//             >
//               Close
//             </Button>
//             {application.status === "pending" && (
//               <Button
//                 variant="outline"
//                 className="flex-1 border-[#EF4444] text-[#EF4444] hover:bg-[#FEF2F2] rounded-lg px-5 h-11 font-semibold"
//               >
//                 Withdraw Application
//               </Button>
//             )}
//             {application.status === "shortlisted" && application.callback && (
//               <Button className="flex-1 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#4F46E5] hover:to-[#7C3AED] text-white rounded-lg px-5 h-11 font-semibold">
//                 <Calendar className="w-4 h-4 mr-2" />
//                 Add to Calendar
//               </Button>
//             )}
//             {application.status === "offer" && (
//               <>
//                 <Button
//                   variant="outline"
//                   className="flex-1 border-[#E5E7EB] rounded-lg px-5 h-11 font-semibold"
//                 >
//                   Decline Offer
//                 </Button>
//                 <Button className="flex-1 bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] text-white rounded-lg px-5 h-11 font-semibold">
//                   <CheckCircle2 className="w-4 h-4 mr-2" />
//                   Accept Offer
//                 </Button>
//               </>
//             )}
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// }
