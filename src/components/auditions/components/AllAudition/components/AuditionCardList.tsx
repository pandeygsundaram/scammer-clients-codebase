// import { Card, CardContent } from "@/components/ui/card";
// import { Checkbox } from "@radix-ui/react-checkbox";
// import {
//   Archive,
//   Clock,
//   Copy,
//   DollarSign,
//   Edit,
//   ExternalLink,
//   Eye,
//   MapPin,
//   MoreVertical,
//   Share2,
//   Star,
//   Trash2,
//   Users,
// } from "lucide-react";
// import { Separator } from "@/components/ui/separator";
// import { Button } from "@/components/ui/button";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import QuickActions from "./QuickActions";

// // List Card Component - Updated for real data
// export default function AuditionCardList({
//   audition,
//   isSelected,
//   onToggleSelect,
//   getStatusBadge,
//   getPriorityBadge,
//   isFeatured,
//   onToggleFeatured,
//   onNavigateToPipeline,
// }: any) {
//   const getHealthStatus = () => {
//     const daysUntilDeadline = Math.ceil(
//       (new Date(audition.auditionDetails?.endDate || 0).getTime() -
//         new Date().getTime()) /
//         (1000 * 60 * 60 * 24),
//     );
//     const applications = audition.totalApplications || 0;

//     if (daysUntilDeadline < 3 && applications < 10)
//       return {
//         status: "critical",
//         color: "bg-red-500",
//         label: "Critical",
//       };
//     if (applications < 20)
//       return {
//         status: "attention",
//         color: "bg-amber-500",
//         label: "Needs Attention",
//       };
//     return {
//       status: "healthy",
//       color: "bg-green-500",
//       label: "Healthy",
//     };
//   };

//   const health = getHealthStatus();

//   return (
//     <Card
//       className={`hover:shadow-md transition-all ${isSelected ? "ring-2 ring-blue-600" : ""}`}
//     >
//       <CardContent className="p-4">
//         <div className="flex items-center gap-4">
//           <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />

//           {isFeatured && (
//             <div className="text-amber-500">
//               <Star className="w-5 h-5 fill-amber-500" />
//             </div>
//           )}

//           {/* Health Indicator */}
//           <div
//             className={`w-3 h-3 rounded-full ${health.color} flex-shrink-0`}
//             title={health.label}
//           ></div>

//           <div className="flex-1 min-w-0">
//             <div className="flex items-start justify-between gap-4">
//               <div className="flex-1 min-w-0">
//                 <h3 className="font-bold text-lg line-clamp-1">
//                   {audition.roleName}
//                 </h3>
//                 <p className="text-sm text-muted-foreground">
//                   {audition.projectTitle}
//                 </p>
//               </div>
//               <div className="flex gap-2 flex-shrink-0">
//                 {getStatusBadge(audition.status)}
//                 {getPriorityBadge(audition.priority)}
//               </div>
//             </div>

//             <div className="flex flex-wrap gap-4 mt-3 text-sm">
//               <div className="flex items-center gap-1 text-muted-foreground">
//                 <MapPin className="w-4 h-4" />
//                 {audition.auditionDetails?.location || "TBD"}
//               </div>
//               <div className="flex items-center gap-1 text-muted-foreground">
//                 <DollarSign className="w-4 h-4" />
//                 {audition.compensation?.paymentAmount || "TBD"}
//               </div>
//               <div className="flex items-center gap-1 text-muted-foreground">
//                 <Clock className="w-4 h-4" />
//                 Deadline:{" "}
//                 {new Date(
//                   audition.auditionDetails?.endDate || 0,
//                 ).toLocaleDateString()}
//               </div>
//               <Separator orientation="vertical" className="h-4" />
//               <div className="flex items-center gap-1 font-medium text-blue-600">
//                 <Users className="w-4 h-4" />
//                 {audition.totalApplications || 0} apps
//               </div>
//             </div>
//           </div>

//           <div className="flex gap-2 flex-shrink-0">
//             <Button
//               className="bg-blue-600 hover:bg-blue-700"
//               size="sm"
//               onClick={() => onNavigateToPipeline?.(audition.id)}
//             >
//               <ExternalLink className="w-4 h-4 mr-2" />
//               Go to Pipeline
//             </Button>
//             <QuickActions
//               IMdetail={false}
//               audition={audition}
//               setViewMode={setViewMode}
//               setDeadline={setDeadline}
//             />
//           </div>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }
