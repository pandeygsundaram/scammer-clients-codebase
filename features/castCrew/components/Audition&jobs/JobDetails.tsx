// import { useState, useEffect } from "react";
// import { Card } from "../ui/card";
// import { Badge } from "../ui/badge";
// import { Button } from "../ui/button";
// import { Separator } from "../ui/seperator";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogDescription,
// } from "../ui/dialog";
// import {
//   Heart,
//   Share2,
//   Clock,
//   Calendar,
//   Users,
//   Briefcase,
//   CheckCircle,
//   Info,
//   ChevronDown,
//   ChevronUp,
//   Mic,
//   Video,
//   Camera,
//   DollarSign,
//   MapPin,
//   Building,
//   FileText,
//   CreditCard,
//   X,
//   Bookmark,
//   Utensils,
//   Car,
//   Home,
//   ArrowRight,
//   Clapperboard,
//   Film,
//   UserPlus,
//   Baby,
//   Plus,
// } from "lucide-react";

// interface Role {
//   id: string;
//   name: string;
//   type: string;
//   gender: string;
//   ageRange: string;
//   workFromHome?: boolean;
//   description?: string;
//   languages?: string[];
//   accents?: string[];
//   voiceStyles?: string[];
//   requiredMedia?: string[];
//   preScreenRequests?: string[];
//   rate?: string;
//   totalPay?: string;
//   estimatedHours?: string;
//   openings?: {
//     total: number;
//     male: number;
//     female: number;
//     child: number;
//   };
// }

// interface Production {
//   id: number;
//   title: string;
//   featured: boolean;
//   staffPick: boolean;
//   payRange: string;
//   location: string;
//   postedDate: string;
//   expiresDate: string;
//   description: string;
//   fullDescription: string;
//   datesLocations: string;
//   tags: string[];
//   roles: Role[];
//   platform: string;
//   saved: boolean;
//   paid?: boolean;
//   union?: string;
//   companyName?: string;
//   memberSince?: string;
//   jobsPosted?: number;
//   idChecked?: boolean;
//   industry?: string | string[];
//   director?: string;
//   producer?: string;
//   genre?: string | string[];
//   language?: string | string[];
//   status?: string;
// }

// interface JobDetailsPageProps {
//   job: Production;
//   onBack: () => void;
//   selectedRoleId?: string | null;
// }

// export function JobDetailsPage({
//   job,
//   onBack,
//   selectedRoleId,
// }: JobDetailsPageProps) {
//   const [expandedRoles, setExpandedRoles] = useState<{
//     [key: string]: boolean;
//   }>({});
//   const [saved, setSaved] = useState(job.saved);
//   const [applicationStep, setApplicationStep] = useState<
//     "details" | "selection" | "success"
//   >("details");
//   const [bgSelection, setBgSelection] = useState<{
//     male: number;
//     female: number;
//     child: number;
//   }>({ male: 0, female: 0, child: 0 });

//   // Auto-expand selected role if provided
//   useEffect(() => {
//     if (selectedRoleId) {
//       setExpandedRoles((prev) => ({
//         ...prev,
//         [selectedRoleId]: true,
//       }));
//     }
//   }, [selectedRoleId]);

//   const toggleRole = (roleId: string) => {
//     setExpandedRoles((prev) => {
//       const newState = { ...prev, [roleId]: !prev[roleId] };
//       // Reset application step when closing/opening
//       if (newState[roleId]) {
//         setApplicationStep("details");
//         setBgSelection({ male: 0, female: 0, child: 0 });
//       }
//       return newState;
//     });
//   };

//   const toggleSave = () => {
//     setSaved(!saved);
//   };

//   const handleShare = async () => {
//     const shareData = {
//       title: "Job Application",
//       text: `Check out this role I'm applying for!`,
//       url: window.location.href,
//     };

//     if (navigator.share) {
//       try {
//         await navigator.share(shareData);
//         return;
//       } catch {}
//     }

//     // Fallback: copy URL
//     try {
//       await navigator.clipboard.writeText(window.location.href);
//       // Optional: toast notification "Link copied!"
//     } catch {
//       // Legacy fallback if needed
//       const textArea = document.createElement("textarea");
//       textArea.value = window.location.href;
//       document.body.appendChild(textArea);
//       textArea.focus();
//       textArea.select();
//       document.execCommand("copy");
//       document.body.removeChild(textArea);
//     }
//   };

//   const handleBgApply = () => {
//     setApplicationStep("success");
//   };

//   return (
//     <div
//       className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900"
//       style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
//     >
//       {/* Header */}
//       <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-40 transition-all duration-200">
//         <div className="max-w-5xl mx-auto px-6 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <Button
//                 onClick={toggleSave}
//                 variant="outline"
//                 className={`rounded-full h-9 px-4 text-xs font-semibold border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors ${saved ? "text-rose-500 border-rose-100 bg-rose-50 hover:bg-rose-100" : "text-zinc-600"}`}
//               >
//                 <Heart
//                   className={`w-3.5 h-3.5 mr-2 ${saved ? "fill-current" : ""}`}
//                 />
//                 {saved ? "Saved" : "Save Job"}
//               </Button>
//               <Button
//                 variant="outline"
//                 className="rounded-full h-9 px-4 text-xs font-semibold text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
//               >
//                 <Share2 className="w-3.5 h-3.5 mr-2" />
//                 Share
//               </Button>
//             </div>
//             <div className="flex items-center gap-4">
//               <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider hidden sm:block">
//                 Expires{" "}
//                 <span className="text-zinc-900 ml-1 font-semibold">
//                   {job.expiresDate}
//                 </span>
//               </div>
//               <Button
//                 onClick={onBack}
//                 variant="ghost"
//                 className="w-9 h-9 p-0 hover:bg-zinc-100 rounded-full text-zinc-500 hover:text-zinc-900 transition-colors"
//               >
//                 <X className="w-5 h-5" />
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
//         {/* Project Header Card */}
//         <div className="bg-white rounded-[24px] border border-zinc-200 p-6 md:p-8 shadow-sm mb-12 relative overflow-hidden font-['Inter']">
//           {/* Background decoration */}
//           <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none" />

//           <div className="flex flex-col md:flex-row gap-8 relative z-10">
//             {/* Poster */}
//             <div className="w-full md:w-[240px] shrink-0">
//               <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-200 relative group">
//                 <img
//                   src="https://images.unsplash.com/photo-1579692944153-e6b629542cc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMGJvbGx5d29vZHxlbnwxfHx8fDE3Njg3MjU2OTJ8MA&ixlib=rb-4.1.0&q=80&w=1080"
//                   alt="Project Poster"
//                   className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
//                 />
//               </div>

//               {/* Mobile: Apply Button below poster */}
//               <div className="mt-4 md:hidden">
//                 <Button className="w-full rounded-full bg-zinc-900 text-white font-bold h-11">
//                   Apply Now
//                 </Button>
//               </div>
//             </div>

//             {/* Details */}
//             <div className="flex-1 min-w-0 flex flex-col h-full">
//               <div className="mb-3">
//                 <h1 className="md:text-4xl lg:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.1] mb-1.5 text-[36px]">
//                   {job.title}
//                 </h1>

//                 <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium mb-3 flex-wrap">
//                   <div className="flex items-center gap-2">
//                     <Building className="w-4 h-4 text-zinc-400" />
//                     <span>{job.companyName || "Production House"}</span>
//                     <span className="w-1 h-1 rounded-full bg-zinc-300 mx-1" />
//                     <span className="text-zinc-400">
//                       Est. {job.memberSince || "2010"}
//                     </span>
//                   </div>

//                   <div className="hidden sm:block w-px h-3.5 bg-zinc-300 mx-1"></div>

//                   <div className="flex items-center gap-2.5">
//                     <a
//                       href="#"
//                       className="text-zinc-400 hover:text-zinc-800 transition-colors"
//                       aria-label="Instagram"
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         width="14"
//                         height="14"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <rect
//                           width="20"
//                           height="20"
//                           x="2"
//                           y="2"
//                           rx="5"
//                           ry="5"
//                         />
//                         <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
//                         <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
//                       </svg>
//                     </a>
//                     <a
//                       href="#"
//                       className="text-zinc-400 hover:text-zinc-800 transition-colors"
//                       aria-label="Twitter"
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         width="14"
//                         height="14"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
//                       </svg>
//                     </a>
//                     <a
//                       href="#"
//                       className="text-zinc-400 hover:text-zinc-800 transition-colors"
//                       aria-label="Website"
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         width="14"
//                         height="14"
//                         viewBox="0 0 24 24"
//                         fill="none"
//                         stroke="currentColor"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       >
//                         <circle cx="12" cy="12" r="10" />
//                         <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
//                         <path d="M2 12h20" />
//                       </svg>
//                     </a>
//                   </div>
//                 </div>

//                 <div className="flex flex-wrap gap-y-2 gap-x-8 border-y border-zinc-100 py-2.5">
//                   <div>
//                     <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
//                       Project Type
//                     </span>
//                     <span className="text-sm font-bold text-zinc-900">
//                       {job.type || "Feature Film"}
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
//                       Director
//                     </span>
//                     <span className="text-sm font-bold text-zinc-900">
//                       {job.director || "Christopher Nolan"}
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
//                       Producer
//                     </span>
//                     <span className="text-sm font-bold text-zinc-900">
//                       {job.producer || "Emma Thomas"}
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
//                       Location
//                     </span>
//                     <div className="flex items-center gap-1.5">
//                       <MapPin className="w-3.5 h-3.5 text-zinc-400" />
//                       <span className="text-sm font-bold text-zinc-900">
//                         {job.location}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Synopsis */}
//               <div className="mb-4 bg-zinc-50/50 rounded-xl p-3 border border-zinc-100">
//                 <h3 className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
//                   <FileText className="w-3.5 h-3.5" /> Project Synopsis
//                 </h3>
//                 <p className="text-zinc-700 leading-relaxed whitespace-pre-line text-[14px]">
//                   {job.fullDescription}
//                 </p>
//               </div>

//               {/* Metadata Grid */}
//               <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-auto border-t border-zinc-100 pt-3">
//                 <div>
//                   <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
//                     <Clapperboard className="w-3 h-3" /> Film Industry
//                   </h4>
//                   <p className="text-sm font-bold text-zinc-900 truncate text-[14px]">
//                     {job.industry || "Sandalwood"}
//                   </p>
//                 </div>
//                 <div>
//                   <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
//                     <Mic className="w-3 h-3" /> Language
//                   </h4>
//                   <p className="font-bold text-zinc-900 leading-tight text-[14px]">
//                     {Array.isArray(job.language)
//                       ? job.language.join(", ")
//                       : job.language || "Hindi"}
//                   </p>
//                 </div>
//                 <div>
//                   <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
//                     <Film className="w-3 h-3" /> Genre
//                   </h4>
//                   <p className="font-bold text-zinc-900 leading-tight text-[14px]">
//                     {Array.isArray(job.genre)
//                       ? job.genre.join(", ")
//                       : job.genre || "Action, Comedy, Drama"}
//                   </p>
//                 </div>
//                 <div>
//                   <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
//                     <CheckCircle className="w-3 h-3" /> Status
//                   </h4>
//                   <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
//                     {job.status || "Shooting"}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Action Bar (Desktop) & Roles Header */}
//         <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 font-['Inter'] border border-zinc-200 rounded-2xl p-6 bg-white shadow-sm">
//           <div>
//             <h2 className="text-2xl font-bold text-zinc-800 tracking-tight flex items-center gap-3">
//               <Users className="w-6 h-6 text-zinc-500" />
//               Roles in this project
//               <div className="ml-1 inline-flex items-center bg-blue-50 justify-center px-2.5 rounded-full py-0.5 text-blue-500 text-sm font-semibold border border-blue-200">
//                 <p>{job.roles.length}</p>
//               </div>
//             </h2>
//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
//               <p className="text-sm text-zinc-500 font-medium">
//                 Select a role below to view full details and requirements.
//               </p>
//               <div className="hidden sm:block w-1 h-1 rounded-full bg-zinc-300" />
//               <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
//                 <Clock className="w-3.5 h-3.5" />
//                 <span>Published Oct 05, 2025</span>
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center gap-2 hidden md:flex self-start">
//             <Button
//               variant="outline"
//               className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
//             >
//               <Bookmark className="w-4 h-4 mr-2" /> Save
//             </Button>
//             <Button
//               variant="outline"
//               className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
//             >
//               <Share2 className="w-4 h-4 mr-2" /> Share
//             </Button>
//           </div>
//         </div>

//         {/* Roles List */}
//         <div className="space-y-4 font-['Inter']">
//           {job.roles.map((role: any) => {
//             const category = role.type.toUpperCase();
//             const isExpanded = expandedRoles[role.id];
//             const isBackground = role.openings !== undefined;

//             return (
//               <div
//                 key={role.id}
//                 className={`rounded-[24px] transition-all duration-300 bg-white border group overflow-hidden ${isExpanded ? "border-zinc-800 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
//               >
//                 <div className="flex flex-col md:flex-row relative overflow-hidden group">
//                   {/* Status Strip */}
//                   <div
//                     className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isExpanded ? "bg-zinc-800" : "bg-zinc-200 group-hover:bg-zinc-300"}`}
//                   />

//                   {/* Main Content */}
//                   <div className="flex-1 p-6 md:pl-8">
//                     <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
//                       <div className="space-y-1.5">
//                         <div className="flex items-center gap-3">
//                           <h4 className="text-xl font-bold text-zinc-800 tracking-tight">
//                             {role.name}
//                           </h4>
//                           <Badge
//                             variant="secondary"
//                             className="bg-blue-50 text-blue-700 border-blue-200 font-medium px-2.5 rounded-md"
//                           >
//                             {role.type}
//                           </Badge>
//                         </div>
//                         <div className="flex items-center gap-3 text-sm text-zinc-500 font-medium">
//                           {isBackground ? (
//                             <div className="flex gap-4">
//                               <span className="flex items-center gap-1.5">
//                                 <Users className="w-3.5 h-3.5 text-zinc-400" />{" "}
//                                 {role.openings.total} Openings
//                               </span>
//                               <span className="w-1 h-1 rounded-full bg-zinc-300 self-center" />
//                               <span className="flex items-center gap-1.5">
//                                 <UserPlus className="w-3.5 h-3.5 text-zinc-400" />{" "}
//                                 Bulk Casting
//                               </span>
//                             </div>
//                           ) : (
//                             <>
//                               <span>{role.gender}</span>
//                               <span className="w-1 h-1 rounded-full bg-zinc-300" />
//                               <span>{role.ageRange}</span>
//                             </>
//                           )}

//                           {role.workFromHome && (
//                             <>
//                               <span className="w-1 h-1 rounded-full bg-zinc-300" />
//                               <span className="text-emerald-600 flex items-center gap-1">
//                                 <MapPin className="w-3.5 h-3.5" /> Remote
//                               </span>
//                             </>
//                           )}
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-5 mt-4 md:mt-0">
//                         {role.rate && (
//                           <div className="text-right hidden md:block">
//                             <span className="block text-lg font-bold text-zinc-800 leading-none">
//                               {role.rate}
//                             </span>
//                             <span className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">
//                               Per Day
//                             </span>
//                           </div>
//                         )}

//                         <div className="flex items-center gap-3">
//                           <Button
//                             className="h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 shadow-sm"
//                             onClick={() => {
//                               toggleRole(role.id);
//                               if (isBackground) setApplicationStep("selection");
//                             }}
//                           >
//                             Apply Now
//                           </Button>
//                           <button
//                             onClick={() => toggleRole(role.id)}
//                             className="w-10 h-10 rounded-full flex items-center justify-center border bg-white border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 transition-all duration-300"
//                           >
//                             <ArrowRight className="w-5 h-5" />
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Expanded Details - Drawer */}
//                 {isExpanded && (
//                   <>
//                     {/* Side Drawer Overlay */}
//                     <div
//                       className="fixed inset-0 z-40 bg-zinc-900/20 backdrop-blur-sm animate-in fade-in duration-300"
//                       onClick={() => toggleRole(role.id)}
//                     />

//                     {/* Drawer Content */}
//                     <div className="fixed inset-y-0 right-0 z-50 w-full md:w-[750px] lg:w-[900px] bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col border-l border-zinc-200 font-['Inter']">
//                       {/* Drawer Header */}
//                       <div className="shrink-0 h-16 px-6 border-b border-zinc-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
//                         <div className="flex items-center gap-3">
//                           <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
//                             Role Details
//                           </h3>
//                           <div className="h-4 w-px bg-zinc-200" />
//                           <span className="text-sm font-medium text-zinc-500">
//                             {role.name}
//                           </span>
//                         </div>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           onClick={() => toggleRole(role.id)}
//                           className="h-8 w-8 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
//                         >
//                           <X className="w-5 h-5" />
//                         </Button>
//                       </div>

//                       <div className="flex-1 overflow-y-auto bg-zinc-50 p-6 md:p-8 space-y-8 font-['Inter']">
//                         {applicationStep === "success" ? (
//                           <div className="h-full flex flex-col items-center justify-center text-center p-8">
//                             <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
//                               <CheckCircle className="w-8 h-8" />
//                             </div>
//                             <h3 className="text-2xl font-bold text-zinc-900 mb-2">
//                               Application Sent!
//                             </h3>
//                             <p className="text-zinc-500 max-w-sm mb-8">
//                               Your profile and availability have been shared
//                               with the casting team. You will be notified via
//                               email for next steps.
//                             </p>
//                             <Button
//                               onClick={() => toggleRole(role.id)}
//                               className="rounded-full px-8"
//                             >
//                               Close Details
//                             </Button>
//                           </div>
//                         ) : (
//                           <>
//                             {/* Character Dossier */}
//                             <section>
//                               <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
//                                 <div className="bg-zinc-50/40 px-6 py-4 border-b border-zinc-100">
//                                   <h4 className="font-semibold text-zinc-900 text-sm uppercase tracking-wider">
//                                     Character Breakdown
//                                   </h4>
//                                 </div>

//                                 <div className="p-6 md:p-8 space-y-8">
//                                   {/* 1. Basic Information */}
//                                   <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
//                                     {/* Left Column: Identity */}
//                                     <div className="md:col-span-4 space-y-6">
//                                       <div>
//                                         <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           Role Name
//                                         </label>
//                                         <h2 className="text-2xl font-bold text-zinc-900 leading-tight">
//                                           {role.name}
//                                         </h2>
//                                       </div>

//                                       <div>
//                                         <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
//                                           Gender
//                                         </label>
//                                         <div className="inline-flex items-center gap-2.5 px-3 py-2 bg-white border border-zinc-200 rounded-lg shadow-sm">
//                                           <div className="w-2 h-2 rounded-full bg-zinc-900" />
//                                           <span className="text-sm font-bold text-zinc-900">
//                                             {role.gender}
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>

//                                     {/* Right Column: Description */}
//                                     <div className="md:col-span-8">
//                                       <div className="bg-zinc-50 h-full rounded-xl border border-zinc-100 p-5 md:p-6">
//                                         <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3 flex items-center gap-2">
//                                           <Info className="w-3 h-3" /> Role
//                                           Description
//                                         </label>
//                                         <p className="text-[rgb(0,0,0)] leading-relaxed text-sm">
//                                           {role.description}
//                                         </p>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   <Separator className="bg-zinc-100" />

//                                   {/* 2. In-Depth Role Information */}
//                                   <div>
//                                     <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-6">
//                                       In-Depth Information
//                                     </h5>

//                                     <div className="relative border-l border-zinc-200 ml-1.5 space-y-5 pl-6">
//                                       <div className="relative">
//                                         <div className="space-y-1">
//                                           <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
//                                             Character Arc / Journey
//                                           </span>
//                                           <p className="font-medium text-zinc-900 leading-normal text-sm">
//                                             {isBackground
//                                               ? "N/A - Background artist role for crowd and atmosphere."
//                                               : "Starts as a timid observer but evolves into a key decision maker by the season finale. Requires portraying gradual confidence growth."}
//                                           </p>
//                                         </div>
//                                       </div>

//                                       <div className="relative">
//                                         <div className="space-y-1">
//                                           <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
//                                             Relationship to Main Character
//                                           </span>
//                                           <p className="text-sm font-medium text-zinc-900 leading-normal">
//                                             {isBackground
//                                               ? "None direct. Atmosphere interaction only."
//                                               : "Childhood best friend turned business rival. High emotional stakes in shared scenes."}
//                                           </p>
//                                         </div>
//                                       </div>

//                                       <div className="relative">
//                                         <div className="space-y-1">
//                                           <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
//                                             Scenes & Episodes
//                                           </span>
//                                           <p className="text-sm font-medium text-zinc-900 leading-normal">
//                                             {isBackground
//                                               ? "5 Shoot Days Required"
//                                               : "15 Scenes across Episodes 1, 3, and 5."}
//                                           </p>
//                                         </div>
//                                       </div>

//                                       <div className="relative">
//                                         <div className="space-y-1">
//                                           <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
//                                             Dialogue Amount
//                                           </span>
//                                           <div className="flex items-center gap-2">
//                                             <span className="text-sm font-medium text-zinc-900 leading-normal">
//                                               {isBackground
//                                                 ? "Silent / Crowd Noise"
//                                                 : "Heavy (Monologues included)"}
//                                             </span>
//                                             {!isBackground && (
//                                               <Badge
//                                                 variant="outline"
//                                                 className="text-[10px] h-5 px-1.5 bg-zinc-50"
//                                               >
//                                                 Script Available
//                                               </Badge>
//                                             )}
//                                           </div>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   {/* Background Specific Count - Integrated Minimalist */}
//                                   {isBackground && role.openings && (
//                                     <div className="mt-8 pt-8 border-t border-zinc-100">
//                                       <div className="flex items-center justify-between mb-4">
//                                         <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
//                                           Required Artists Breakdown
//                                         </span>
//                                         <Badge
//                                           variant="secondary"
//                                           className="bg-zinc-100 text-zinc-700"
//                                         >
//                                           {role.openings.total} Total Openings
//                                         </Badge>
//                                       </div>
//                                       <div className="grid grid-cols-3 gap-4">
//                                         <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
//                                           <span className="text-2xl font-bold text-zinc-900 block">
//                                             {role.openings.male}
//                                           </span>
//                                           <span className="text-[10px] font-medium text-zinc-500 uppercase">
//                                             Male
//                                           </span>
//                                         </div>
//                                         <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
//                                           <span className="text-2xl font-bold text-zinc-900 block">
//                                             {role.openings.female}
//                                           </span>
//                                           <span className="text-[10px] font-medium text-zinc-500 uppercase">
//                                             Female
//                                           </span>
//                                         </div>
//                                         <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
//                                           <span className="text-2xl font-bold text-zinc-900 block">
//                                             {role.openings.child}
//                                           </span>
//                                           <span className="text-[10px] font-medium text-zinc-500 uppercase">
//                                             Child
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   )}
//                                 </div>
//                               </div>
//                             </section>
//                             {/* Requirements Grid (Only if not background or simplified for BG) */}
//                             <section className="space-y-6">
//                               <div className="flex items-center gap-3 mb-2">
//                                 <div className="w-1 h-6 bg-zinc-900 rounded-full" />
//                                 <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
//                                   Detailed Requirements
//                                 </h3>
//                               </div>

//                               <div className="bg-white rounded-xl border border-zinc-200 shadow-sm divide-y divide-zinc-100">
//                                 {/* 1. Physical Attributes */}
//                                 <div className="p-8">
//                                   <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
//                                     <div className="p-2 bg-zinc-100 rounded-full">
//                                       <Users className="w-4 h-4 text-zinc-900" />
//                                     </div>
//                                     <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
//                                       Physical Profile
//                                     </h3>
//                                   </div>
//                                   <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4">
//                                     {[
//                                       {
//                                         label: "Height",
//                                         val: isBackground
//                                           ? "Any"
//                                           : "5'7\" - 6'0\"",
//                                       },
//                                       {
//                                         label: "Build",
//                                         val: isBackground ? "Any" : "Athletic",
//                                       },
//                                       {
//                                         label: "Ethnicity",
//                                         val: "North Indian",
//                                       },
//                                       {
//                                         label: "Skin Tone",
//                                         val: isBackground ? "Any" : "Wheatish",
//                                       },
//                                       {
//                                         label: "Hair",
//                                         val: isBackground
//                                           ? "Natural"
//                                           : "Black/Wavy",
//                                       },
//                                       {
//                                         label: "Eyes",
//                                         val: isBackground
//                                           ? "Any"
//                                           : "Dark Brown",
//                                       },
//                                       {
//                                         label: "Facial Hair",
//                                         val: "Clean Shaven",
//                                       },
//                                       { label: "Distinctive", val: "None" },
//                                     ].map((item, i) => (
//                                       <div key={i}>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           {item.label}
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           {item.val}
//                                         </span>
//                                       </div>
//                                     ))}
//                                   </div>
//                                 </div>

//                                 {/* 2. Skills & Experience */}
//                                 <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
//                                   <div className="p-8">
//                                     <div className="flex items-center gap-3 mb-6">
//                                       <div className="p-2 bg-zinc-100 rounded-full">
//                                         <CheckCircle className="w-4 h-4 text-zinc-900" />
//                                       </div>
//                                       <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
//                                         Skills & Abilities
//                                       </h3>
//                                     </div>
//                                     <div className="space-y-6">
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
//                                           Languages
//                                         </span>
//                                         <p className="text-sm font-medium text-zinc-900 leading-relaxed">
//                                           {(
//                                             role.languages || [
//                                               "Hindi",
//                                               "English",
//                                             ]
//                                           ).join(", ")}
//                                         </p>
//                                       </div>
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
//                                           Performance Skills
//                                         </span>
//                                         <p className="text-sm font-medium text-zinc-900 leading-relaxed">
//                                           {[
//                                             "Method Acting",
//                                             "Swimming",
//                                             "Horse Riding",
//                                           ].join(", ")}
//                                         </p>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   <div className="p-8">
//                                     <div className="flex items-center gap-3 mb-6">
//                                       <div className="p-2 bg-zinc-100 rounded-full">
//                                         <Briefcase className="w-4 h-4 text-zinc-900" />
//                                       </div>
//                                       <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
//                                         Experience & Education
//                                       </h3>
//                                     </div>
//                                     <div className="space-y-4">
//                                       <div className="flex justify-between items-baseline border-b border-zinc-50 pb-2">
//                                         <span className="text-xs font-medium text-zinc-500">
//                                           Experience Level
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Intermediate
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between items-baseline border-b border-zinc-50 pb-2">
//                                         <span className="text-xs font-medium text-zinc-500">
//                                           Education
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Diploma/Workshops
//                                         </span>
//                                       </div>
//                                       <div className="flex justify-between items-baseline border-b border-zinc-50 pb-2">
//                                         <span className="text-xs font-medium text-zinc-500">
//                                           Previous Work
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Film, TVC, Theatre
//                                         </span>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </div>

//                                 {/* 3. Logistics & Content */}
//                                 <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
//                                   <div className="p-8">
//                                     <div className="flex items-center gap-3 mb-6">
//                                       <div className="p-2 bg-zinc-100 rounded-full">
//                                         <FileText className="w-4 h-4 text-zinc-900" />
//                                       </div>
//                                       <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
//                                         Union Details
//                                       </h3>
//                                     </div>
//                                     <div className="grid grid-cols-2 gap-4">
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           Affiliation
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Non-Union
//                                         </span>
//                                       </div>
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           Jurisdiction
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Mumbai
//                                         </span>
//                                       </div>
//                                     </div>
//                                     <div className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100 w-fit">
//                                       <CheckCircle className="w-3.5 h-3.5 text-zinc-400" />{" "}
//                                       Open to Non-Union members
//                                     </div>
//                                   </div>

//                                   <div className="p-8 bg-zinc-50/30">
//                                     <div className="flex items-center gap-3 mb-6">
//                                       <div className="p-2 bg-rose-50 text-rose-600 rounded-full border border-rose-100">
//                                         <Clapperboard className="w-4 h-4" />
//                                       </div>
//                                       <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
//                                         Scene Content
//                                       </h3>
//                                     </div>
//                                     <div className="grid grid-cols-2 gap-6 mb-4">
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           Intimacy
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           Moderate
//                                         </span>
//                                       </div>
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
//                                           Nudity
//                                         </span>
//                                         <span className="text-sm font-medium text-zinc-900">
//                                           None
//                                         </span>
//                                       </div>
//                                     </div>
//                                     <div className="text-xs text-zinc-500 leading-relaxed border-t border-zinc-100 pt-3">
//                                       <span className="font-bold text-zinc-700">
//                                         Note:
//                                       </span>{" "}
//                                       Includes emotional trauma scenes. An
//                                       intimacy coordinator will be present on
//                                       set during filming.
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             </section>
//                             {/* Selection Workflow for Background, Audition for Regular */}
//                             <section>
//                               {isBackground &&
//                               applicationStep === "selection" ? (
//                                 <div className="bg-white rounded-2xl border border-indigo-200 shadow-lg overflow-hidden animate-in slide-in-from-bottom duration-300">
//                                   <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
//                                     <h4 className="font-bold text-indigo-900 text-sm tracking-tight uppercase flex items-center gap-2">
//                                       <UserPlus className="w-4 h-4 text-indigo-600" />{" "}
//                                       Select Applicants
//                                     </h4>
//                                   </div>
//                                   <div className="p-6">
//                                     <p className="text-sm text-zinc-600 mb-6">
//                                       Select the number of profiles you want to
//                                       submit for this bulk casting call.
//                                     </p>
//                                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//                                       <div className="space-y-3">
//                                         <label className="text-xs font-bold text-zinc-900 uppercase">
//                                           Male Artists
//                                         </label>
//                                         <div className="flex items-center gap-3">
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 male: Math.max(0, p.male - 1),
//                                               }))
//                                             }
//                                           >
//                                             -
//                                           </Button>
//                                           <span className="font-bold text-xl w-8 text-center">
//                                             {bgSelection.male}
//                                           </span>
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 male: p.male + 1,
//                                               }))
//                                             }
//                                           >
//                                             +
//                                           </Button>
//                                         </div>
//                                       </div>
//                                       <div className="space-y-3">
//                                         <label className="text-xs font-bold text-zinc-900 uppercase">
//                                           Female Artists
//                                         </label>
//                                         <div className="flex items-center gap-3">
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 female: Math.max(
//                                                   0,
//                                                   p.female - 1,
//                                                 ),
//                                               }))
//                                             }
//                                           >
//                                             -
//                                           </Button>
//                                           <span className="font-bold text-xl w-8 text-center">
//                                             {bgSelection.female}
//                                           </span>
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 female: p.female + 1,
//                                               }))
//                                             }
//                                           >
//                                             +
//                                           </Button>
//                                         </div>
//                                       </div>
//                                       <div className="space-y-3">
//                                         <label className="text-xs font-bold text-zinc-900 uppercase">
//                                           Child Artists
//                                         </label>
//                                         <div className="flex items-center gap-3">
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 child: Math.max(0, p.child - 1),
//                                               }))
//                                             }
//                                           >
//                                             -
//                                           </Button>
//                                           <span className="font-bold text-xl w-8 text-center">
//                                             {bgSelection.child}
//                                           </span>
//                                           <Button
//                                             variant="outline"
//                                             size="icon"
//                                             onClick={() =>
//                                               setBgSelection((p) => ({
//                                                 ...p,
//                                                 child: p.child + 1,
//                                               }))
//                                             }
//                                           >
//                                             +
//                                           </Button>
//                                         </div>
//                                       </div>
//                                     </div>
//                                     <Button
//                                       className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12"
//                                       onClick={handleBgApply}
//                                     >
//                                       Submit Application for{" "}
//                                       {bgSelection.male +
//                                         bgSelection.female +
//                                         bgSelection.child}{" "}
//                                       Artists
//                                     </Button>
//                                   </div>
//                                 </div>
//                               ) : (
//                                 <div className="grid grid-cols-1 gap-6">
//                                   {/* Audition */}
//                                   <div className="bg-white rounded-xl border border-zinc-200 shadow-sm flex flex-col h-full">
//                                     {/* Header */}
//                                     <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/30">
//                                       <div className="flex items-center gap-3">
//                                         <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 shadow-sm">
//                                           <Video className="w-4 h-4" />
//                                         </div>
//                                         <div>
//                                           <h4 className="font-bold text-zinc-900 text-sm uppercase tracking-wide leading-none">
//                                             Audition
//                                           </h4>
//                                           <div className="mt-1.5">
//                                             <span className="text-[11px] font-medium text-zinc-600">
//                                               Online Self-Tape & In-Person
//                                               Studio Audition
//                                             </span>
//                                           </div>
//                                         </div>
//                                       </div>
//                                     </div>

//                                     <div className="p-6 space-y-8">
//                                       {/* Timeline Row */}
//                                       <div className="flex items-center justify-center gap-8 text-center px-4">
//                                         <div className="space-y-1.5">
//                                           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
//                                             Start Date
//                                           </span>
//                                           <div className="text-xl font-bold text-zinc-900 tracking-tight">
//                                             Oct 20
//                                           </div>
//                                         </div>
//                                         <div className="h-10 w-px bg-zinc-100" />
//                                         <div className="space-y-1.5">
//                                           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
//                                             End Date
//                                           </span>
//                                           <div className="text-xl font-bold text-zinc-900 tracking-tight">
//                                             Oct 22
//                                           </div>
//                                         </div>
//                                         <div className="h-10 w-px bg-zinc-100" />
//                                         <div className="space-y-1.5">
//                                           <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-emerald-600">
//                                             Callback
//                                           </span>
//                                           <div className="text-xl font-bold text-emerald-700 tracking-tight">
//                                             Oct 25
//                                           </div>
//                                         </div>
//                                       </div>

//                                       <Separator className="bg-zinc-100" />

//                                       {/* Location & Specs Grid */}
//                                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                                         {/* In-Person */}
//                                         <div className="space-y-4">
//                                           <div className="flex items-center gap-2 mb-2">
//                                             <div className="p-1.5 bg-zinc-100 rounded-md">
//                                               <MapPin className="w-3.5 h-3.5 text-zinc-900" />
//                                             </div>
//                                             <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
//                                               In-Person Location
//                                             </h5>
//                                           </div>

//                                           <div className="space-y-3 pl-1">
//                                             <div>
//                                               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
//                                                 Address
//                                               </span>
//                                               <p className="text-sm font-semibold text-zinc-900 leading-snug">
//                                                 Unit 401, Laxmi Industrial
//                                                 Estate
//                                               </p>
//                                               <p className="text-xs text-zinc-500 mt-0.5">
//                                                 Andheri West, Mumbai
//                                               </p>
//                                             </div>

//                                             <div className="flex flex-col gap-2">
//                                               <a
//                                                 href="https://www.google.com/maps/search/?api=1&query=Laxmi+Industrial+Estate+Andheri+West+Mumbai"
//                                                 target="_blank"
//                                                 rel="noopener noreferrer"
//                                                 className="inline-flex items-center text-[14px] font-bold text-blue-600 hover:text-blue-700 hover:underline gap-1"
//                                               >
//                                                 View on Google Maps{" "}
//                                                 <ArrowRight className="w-2.5 h-2.5" />
//                                               </a>
//                                               <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
//                                                 <Clock className="w-3.5 h-3.5 text-zinc-400" />{" "}
//                                                 10:00 AM - 5:00 PM
//                                               </div>
//                                             </div>
//                                           </div>
//                                         </div>

//                                         {/* Self-Tape */}
//                                         <div className="space-y-4">
//                                           <div className="flex items-center gap-2 mb-2">
//                                             <div className="p-1.5 bg-zinc-100 rounded-md">
//                                               <Camera className="w-3.5 h-3.5 text-zinc-900" />
//                                             </div>
//                                             <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
//                                               Self-Tape Specs
//                                             </h5>
//                                           </div>

//                                           <div className="grid grid-cols-2 gap-3">
//                                             <div>
//                                               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
//                                                 Max Length
//                                               </span>
//                                               <span className="text-sm font-bold text-zinc-900">
//                                                 3 Minutes
//                                               </span>
//                                             </div>
//                                             <div>
//                                               <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
//                                                 Background
//                                               </span>
//                                               <span className="text-sm font-bold text-zinc-900">
//                                                 Neutral/Grey
//                                               </span>
//                                             </div>
//                                           </div>
//                                           <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100 mt-2 flex gap-2 items-start">
//                                             <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
//                                             <p className="text-[12px] text-zinc-600 leading-snug">
//                                               <span className="font-bold text-zinc-900">
//                                                 Slate Req:
//                                               </span>{" "}
//                                               Name, Role, Location at start of
//                                               video.
//                                             </p>
//                                           </div>
//                                         </div>
//                                       </div>

//                                       <Separator className="bg-zinc-100" />

//                                       {/* Footer Actions */}
//                                       <div className="flex flex-col md:flex-row items-center justify-between gap-4">
//                                         <div className="flex items-start gap-2 text-xs text-zinc-600 max-w-sm">
//                                           <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
//                                           <p className="text-[12px]">
//                                             Prepare the attached monologue.
//                                             Learn provided scene. For
//                                             self-tapes, ensure clear audio.
//                                           </p>
//                                         </div>

//                                         <div className="flex items-center gap-3 w-full md:w-auto">
//                                           <Button
//                                             variant="outline"
//                                             className="flex-1 md:flex-none border-zinc-200 text-zinc-700 font-bold h-10 text-xs shadow-sm bg-white hover:bg-zinc-50"
//                                           >
//                                             <FileText className="w-3.5 h-3.5 mr-2 text-zinc-400" />{" "}
//                                             Script PDF
//                                           </Button>
//                                           <Button className="flex-1 md:flex-none bg-emerald-50 text-emerald-700 font-bold h-10 text-xs shadow-sm hover:bg-emerald-100 px-6">
//                                             Deadline: Oct 18
//                                           </Button>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </div>
//                               )}
//                             </section>
//                             {/* Production Timeline (Same for both) */}
//                             <section>
//                               <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
//                                 <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center gap-3">
//                                   <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-orange-600 shadow-sm">
//                                     <Calendar className="w-4 h-4" />
//                                   </div>
//                                   <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase">
//                                     Production Timeline
//                                   </h4>
//                                 </div>

//                                 <div className="p-6 space-y-6">
//                                   <div className="flex flex-col md:flex-row gap-8 items-start">
//                                     {/* Dates */}
//                                     <div className="flex-1 w-full grid grid-cols-3 gap-4 text-center">
//                                       <div className="space-y-1">
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase">
//                                           Start
//                                         </span>
//                                         <div className="text-lg font-bold text-zinc-900">
//                                           Nov 15
//                                         </div>
//                                         <div className="text-[10px] font-medium text-zinc-400">
//                                           2025
//                                         </div>
//                                       </div>
//                                       <div className="relative flex items-center justify-center">
//                                         <div className="w-full h-px bg-zinc-200 absolute top-1/2 left-0" />
//                                         <span className="relative z-10 bg-white px-2 text-[10px] font-bold text-zinc-400 uppercase">
//                                           45 Days
//                                         </span>
//                                       </div>
//                                       <div className="space-y-1">
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase">
//                                           End
//                                         </span>
//                                         <div className="text-lg font-bold text-zinc-900">
//                                           Jan 10
//                                         </div>
//                                         <div className="text-[10px] font-medium text-zinc-400">
//                                           2026
//                                         </div>
//                                       </div>
//                                     </div>

//                                     <div className="hidden md:block w-px h-16 bg-zinc-100" />

//                                     {/* Location Info */}
//                                     <div className="md:w-1/2 w-full space-y-4">
//                                       <div className="flex items-start gap-3">
//                                         <div className="shrink-0 mt-1">
//                                           <MapPin className="w-4 h-4 text-zinc-400" />
//                                         </div>
//                                         <div>
//                                           <span className="text-sm font-bold text-zinc-900 block">
//                                             Film City, Goregaon East
//                                           </span>
//                                           <span className="text-xs text-zinc-500 block mb-1.5">
//                                             Mumbai, Maharashtra
//                                           </span>
//                                           <a
//                                             href="https://www.google.com/maps/search/?api=1&query=Film+City+Goregaon+East+Mumbai"
//                                             target="_blank"
//                                             rel="noopener noreferrer"
//                                             className="inline-flex items-center text-[14px] font-bold text-blue-600 hover:text-blue-700 hover:underline gap-1"
//                                           >
//                                             View on Google Maps{" "}
//                                             <ArrowRight className="w-2.5 h-2.5" />
//                                           </a>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   <Separator className="bg-zinc-100" />

//                                   {/* Additional Details: Shooting Time & Wrap */}
//                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                                     <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex items-start gap-3">
//                                       <div className="shrink-0 p-1.5 bg-white rounded-md border border-zinc-200 shadow-sm text-zinc-500">
//                                         <Clock className="w-4 h-4" />
//                                       </div>
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
//                                           Call Sheet Schedule
//                                         </span>
//                                         <span className="text-sm font-bold text-zinc-900 block">
//                                           Regular Call Sheet
//                                         </span>
//                                         <span className="text-xs text-zinc-500 block">
//                                           07:00 AM to 06:00 PM
//                                         </span>
//                                       </div>
//                                     </div>
//                                     <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex items-start gap-3">
//                                       <div className="shrink-0 p-1.5 bg-white rounded-md border border-zinc-200 shadow-sm text-zinc-500">
//                                         <Clapperboard className="w-4 h-4" />
//                                       </div>
//                                       <div>
//                                         <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
//                                           Estimated Wrap
//                                         </span>
//                                         <span className="text-sm font-bold text-zinc-900 block">
//                                           January 15, 2026
//                                         </span>
//                                         <span className="text-xs text-zinc-500 block">
//                                           Includes buffer days
//                                         </span>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             </section>
//                             {/* Compensation */}
//                             <section>
//                               <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
//                                 <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
//                                   <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
//                                     <DollarSign className="w-4 h-4 text-emerald-600" />{" "}
//                                     Compensation
//                                   </h4>
//                                   <div className="flex flex-wrap gap-2">
//                                     <Badge
//                                       variant="outline"
//                                       className="text-[10px] h-5 bg-emerald-50 border-emerald-200 text-emerald-700"
//                                     >
//                                       Negotiable
//                                     </Badge>
//                                     <Badge
//                                       variant="outline"
//                                       className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
//                                     >
//                                       TDS Applicable
//                                     </Badge>
//                                     <Badge
//                                       variant="outline"
//                                       className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
//                                     >
//                                       GST Bill Req
//                                     </Badge>
//                                   </div>
//                                 </div>

//                                 <div className="p-6 space-y-6">
//                                   {/* Primary Financials */}
//                                   <div className="space-y-3">
//                                     {/* Row 1: Primary Figures */}
//                                     <div className="grid grid-cols-2 gap-3">
//                                       {/* Total Amount - Highlighted */}
//                                       <div className="bg-emerald-50/50 rounded-lg p-4 border border-emerald-100 flex flex-col justify-between h-24">
//                                         <div className="flex items-center gap-1.5">
//                                           <DollarSign className="w-4 h-4 text-emerald-600" />
//                                           <span className="text-[12px] font-bold text-emerald-700 uppercase tracking-wider">
//                                             Total Pay
//                                           </span>
//                                         </div>
//                                         <div>
//                                           <span className="text-2xl font-bold text-emerald-900 tracking-tight block">
//                                             {role.rate || "₹20,000"}
//                                           </span>
//                                           <span className="text-[12px] text-emerald-600 font-medium">
//                                             Per Call Sheet
//                                           </span>
//                                         </div>
//                                       </div>

//                                       {/* Travel */}
//                                       <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex flex-col justify-between h-24">
//                                         <div className="flex items-center gap-1.5">
//                                           <Car className="w-4 h-4 text-zinc-400" />
//                                           <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
//                                             Allowance
//                                           </span>
//                                         </div>
//                                         <div>
//                                           <span className="text-2xl font-bold text-zinc-700 block tracking-tight">
//                                             ₹500
//                                           </span>
//                                           <span className="text-[12px] text-zinc-500 font-medium">
//                                             Per Day (Travel)
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>

//                                     {/* Row 2: Breakdown */}
//                                     <div className="grid grid-cols-2 gap-3">
//                                       {/* Advance */}
//                                       <div className="bg-white rounded-lg p-3 border border-zinc-200 border-dashed flex items-center justify-between shadow-sm">
//                                         <div className="flex flex-col">
//                                           <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
//                                             Advance (25%)
//                                           </span>
//                                           <span className="text-[10px] text-zinc-400">
//                                             Upon Signing
//                                           </span>
//                                         </div>
//                                         <span className="text-sm font-bold text-zinc-700">
//                                           ₹5,000
//                                         </span>
//                                       </div>

//                                       {/* Balance */}
//                                       <div className="bg-white rounded-lg p-3 border border-zinc-200 border-dashed flex items-center justify-between shadow-sm">
//                                         <div className="flex flex-col">
//                                           <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
//                                             Balance (75%)
//                                           </span>
//                                           <span className="text-[10px] text-zinc-400">
//                                             On Wrap
//                                           </span>
//                                         </div>
//                                         <span className="text-sm font-bold text-zinc-700">
//                                           ₹15,000
//                                         </span>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   <Separator className="bg-zinc-100" />

//                                   {/* Rates & Additional */}
//                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                                     <div className="space-y-3">
//                                       <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide flex items-center gap-1.5">
//                                         <Clock className="w-3 h-3 text-zinc-400" />{" "}
//                                         Rate Cards
//                                       </h5>
//                                       <div className="space-y-2">
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Overtime Rate
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             ₹2,000 / hr
//                                           </span>
//                                         </div>
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Holiday / Weekend
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             1.5x Rate
//                                           </span>
//                                         </div>
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Night Shoot Premium
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             +15% Base
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>

//                                     <div className="space-y-3">
//                                       <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide flex items-center gap-1.5">
//                                         <Plus className="w-3 h-3 text-zinc-400" />{" "}
//                                         Additional Comp
//                                       </h5>
//                                       <div className="space-y-2">
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Rehearsal Pay
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             ₹1,000 / day
//                                           </span>
//                                         </div>
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Fitting Fee
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             ₹500 / session
//                                           </span>
//                                         </div>
//                                         <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
//                                           <span className="text-zinc-500">
//                                             Outstation Travel
//                                           </span>
//                                           <span className="font-medium text-zinc-900">
//                                             Expenses Covered
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>
//                                   </div>

//                                   <Separator className="bg-zinc-100" />

//                                   {/* Benefits & Notes */}
//                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                                     <div className="space-y-3">
//                                       <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
//                                         Essential Benefits
//                                       </h5>
//                                       <div className="flex flex-col gap-2">
//                                         <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
//                                           <Utensils className="w-3.5 h-3.5 text-emerald-600" />
//                                           <span className="text-[14px]">
//                                             <span className="font-semibold text-zinc-900">
//                                               Food:
//                                             </span>{" "}
//                                             Meals Provided (Standard)
//                                           </span>
//                                         </div>
//                                         <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
//                                           <Car className="w-3.5 h-3.5 text-emerald-600" />
//                                           <span className="text-[14px]">
//                                             <span className="font-semibold text-zinc-900">
//                                               Transport:
//                                             </span>{" "}
//                                             Pick-Up / Drop
//                                           </span>
//                                         </div>
//                                         <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
//                                           <Home className="w-3.5 h-3.5 text-emerald-600" />
//                                           <span className="text-[14px]">
//                                             <span className="font-semibold text-zinc-900">
//                                               Accommodation:
//                                             </span>{" "}
//                                             Hotel Arranged
//                                           </span>
//                                         </div>
//                                       </div>
//                                     </div>
//                                     <div className="space-y-3">
//                                       <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
//                                         Payment Terms & Notes
//                                       </h5>
//                                       <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100">
//                                         <p className="text-zinc-500 leading-relaxed text-[14px]">
//                                           Payment will be processed via bank
//                                           transfer within 15 days of shoot
//                                           completion. Invoice must include GST
//                                           number. 20% advance payment will be
//                                           made upon contract signing.
//                                         </p>
//                                       </div>
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             </section>
//                           </>
//                         )}
//                       </div>

//                       {applicationStep !== "success" && (
//                         <div className="shrink-0 p-4 border-t border-zinc-100/50 bg-white/80 backdrop-blur-sm shadow-sm z-10">
//                           <div className="flex items-center gap-3">
//                             {/* Save Button - Gentle outline */}
//                             <div className="flex items-center w-[30%] justify-between gap-3">
//                               <Button
//                                 variant="ghost"
//                                 className="flex-1 h-11 rounded-md border border-zinc-200/50 bg-zinc-50/50 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-600 font-medium text-sm px-6 transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5"
//                               >
//                                 <Bookmark className="w-4 h-4 mr-2 opacity-70" />
//                                 Save
//                               </Button>
//                               {/* Share Button - Clean secondary */}
//                               <Button
//                                 variant="ghost"
//                                 className="flex-1 h-11 rounded-md border border-zinc-200/50 bg-zinc-50/50 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-700 font-medium text-sm px-6 transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5"
//                                 onClick={handleShare}
//                               >
//                                 <Share2 className="w-4 h-4 mr-2 opacity-70" />
//                                 Share
//                               </Button>
//                             </div>

//                             {/* Apply Button - Soft gradient */}
//                             <Button
//                               className="flex-1 h-11 rounded-md bg-gradient-to-r from-blue-500/90 to-blue-600/90 text-white font-medium text-sm px-8 shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-[0.98] transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-sm border border-blue-500/20"
//                               onClick={() =>
//                                 isBackground
//                                   ? setApplicationStep("selection")
//                                   : handleBgApply()
//                               }
//                             >
//                               {applicationStep === "selection"
//                                 ? "Complete Application"
//                                 : "Apply for Role"}
//                             </Button>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Separator } from "../ui/seperator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "../ui/dialog";
import {
  Heart,
  Share2,
  Clock,
  Calendar,
  Users,
  Briefcase,
  CheckCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Mic,
  Video,
  Camera,
  DollarSign,
  MapPin,
  Building,
  FileText,
  CreditCard,
  X,
  Bookmark,
  Utensils,
  Car,
  Home,
  ArrowRight,
  Clapperboard,
  Film,
  UserPlus,
  Baby,
  Plus,
} from "lucide-react";
import RoleDetailsDrawer from "./RoleDetailsDrawer";
import Image from "next/image";
import { getLocation } from "@/features/castCrew/lib/hooks";

interface Payment {
  id: string;
  rate_per: string | null;
  total_amount: string | null;
  over_time_rate: string | null;
  holiday_rate: string | null;
  additional_compensation: string[];
  travel_allowances_amount: string | null;
  daily_allowances: string | null;
}

interface AuditionRole {
  id: string;
  subdepartment: {
    id: string;
    name: string;
  };
  role_category: any;
  type: string;
  title: string;
  num_of_opening: number;
  description: string;
  audition_format: string;
  audition_start_date: string;
  audition_end_date: string;
  callback_date: string;
  shooting_city: string;
  shooting_country: string;
  location_info: string;
  payment: Payment;
}

interface Production {
  id: string;
  production_house: {
    id: string;
    name: string;
    profile_picture: string | null;
  };
  project_name: string;
  movie: {
    id: string;
    title: string;
  };
  image: string;
  project_type: {
    id: string;
    name: string;
    code: string;
  };
  category: Array<{
    id: string;
    name: string;
    code: string;
  }>;
  description: string | null;
  film_industry: any[];
  language: Array<{
    id: string;
    name: string;
  }>;
  status: string;
  no_of_roles: number;
  audition_role: AuditionRole[];
  saved?: boolean;
}

interface JobDetailsPageProps {
  job: Production;
  onBack: () => void;
  selectedRoleId?: string | null;
}

export function JobDetailsPage({
  job,
  onBack,
  selectedRoleId,
}: JobDetailsPageProps) {
  const [expandedRoles, setExpandedRoles] = useState<{
    [key: string]: boolean;
  }>({});
  const [saved, setSaved] = useState(job.saved || false);
  const [applicationStep, setApplicationStep] = useState<
    "details" | "selection" | "success"
  >("details");
  const [bgSelection, setBgSelection] = useState<{
    male: number;
    female: number;
    child: number;
  }>({ male: 0, female: 0, child: 0 });

  console.log("JOBS", job);

  // Auto-expand selected role if provided
  useEffect(() => {
    if (selectedRoleId) {
      setExpandedRoles((prev) => ({
        ...prev,
        [selectedRoleId]: true,
      }));
    }
  }, [selectedRoleId]);

  const toggleRole = (roleId: string) => {
    setExpandedRoles((prev) => {
      const newState = { ...prev, [roleId]: !prev[roleId] };
      // Reset application step when closing/opening
      if (newState[roleId]) {
        setApplicationStep("details");
        setBgSelection({ male: 0, female: 0, child: 0 });
      }
      return newState;
    });
  };

  const toggleSave = () => {
    setSaved(!saved);
  };

  const handleShare = async () => {
    const shareData = {
      title: "Job Application",
      text: `Check out this role I'm applying for!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {}
    }

    // Fallback: copy URL
    try {
      await navigator.clipboard.writeText(window.location.href);
      // Optional: toast notification "Link copied!"
    } catch {
      // Legacy fallback if needed
      const textArea = document.createElement("textarea");
      textArea.value = window.location.href;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
  };

  const handleBgApply = () => {
    setApplicationStep("success");
  };

  // Helper to format pay range
  // const getPayRange = () => {
  //   const amounts = job.audition_role
  //     .map((r) => r.payment?.total_amount)
  //     .filter(Boolean)
  //     .map((a) => parseFloat(a!));

  //   if (amounts.length === 0) return "Pay: Negotiable";

  //   const min = Math.min(...amounts);
  //   const max = Math.max(...amounts);

  //   if (min === max) return `₹${min.toLocaleString()}`;
  //   return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`;
  // };

  // Helper to format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div
      className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900"
      style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
    >
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-40 transition-all duration-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                onClick={toggleSave}
                variant="outline"
                className={`rounded-full h-9 px-4 text-xs font-semibold border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors ${saved ? "text-rose-500 border-rose-100 bg-rose-50 hover:bg-rose-100" : "text-zinc-600"}`}
              >
                <Heart
                  className={`w-3.5 h-3.5 mr-2 ${saved ? "fill-current" : ""}`}
                />
                {saved ? "Saved" : "Save Job"}
              </Button>
              <Button
                onClick={handleShare}
                variant="outline"
                className="rounded-full h-9 px-4 text-xs font-semibold text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 mr-2" />
                Share
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider hidden sm:block">
                {job?.audition_role?.[0]?.audition_end_date && (
                  <>
                    Expires{" "}
                    <span className="text-zinc-900 ml-1 font-semibold">
                      {formatDate(job.audition_role[0].audition_end_date)}
                    </span>
                  </>
                )}
              </div>
              <Button
                onClick={onBack}
                variant="ghost"
                className="w-9 h-9 p-0 hover:bg-zinc-100 rounded-full text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Project Header Card */}
        <div className="bg-white rounded-[24px] border border-zinc-200 p-6 md:p-8 shadow-sm mb-12 relative overflow-hidden font-['Inter']">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            {/* Poster */}
            <div className="w-full md:w-[240px] shrink-0">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-200 relative group">
                <Image
                  src={job.image}
                  alt="Project Poster"
                  fill
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Mobile: Apply Button below poster */}
              <div className="mt-4 md:hidden">
                <Button className="w-full rounded-full bg-zinc-900 text-white font-bold h-11">
                  Apply Now
                </Button>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 flex flex-col h-full">
              <div className="mb-3">
                <h1 className="md:text-4xl lg:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.1] mb-1.5 text-[36px]">
                  {job.movie?.title}
                </h1>

                <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium mb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-zinc-400" />
                    <span>{job.production_house?.name}</span>
                  </div>
                  {/* <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-zinc-400" />
                    <span>{job.production_house.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-zinc-400" />
                    <span>{job.production_house.name}</span>
                  </div> */}
                </div>

                <div className="flex flex-wrap gap-y-2 gap-x-8 border-y border-zinc-100 py-2.5">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Project Type
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job.project_type?.name || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Director
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job?.director?.title}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Producer
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job?.producer?.title}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Location
                    </span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-sm font-bold text-zinc-900">
                        {getLocation(job)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Synopsis */}
              <div className="mb-4 bg-zinc-50/50 rounded-xl p-3 border border-zinc-100">
                <h3 className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Project Synopsis
                </h3>
                <p className="text-zinc-700 leading-relaxed whitespace-pre-line text-[14px]">
                  {job.description
                    ? job.description
                    : "No description available."}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-auto border-t border-zinc-100 pt-3">
                {/* {job.film_industry && job.film_industry.length > 0 && ( */}
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Clapperboard className="w-3 h-3" /> Film Industry
                  </h4>
                  <p className="text-sm font-bold text-zinc-900 truncate text-[14px]">
                    {Array.isArray(job.film_industry)
                      ? job.film_industry.map((i) => i.name || i).join(", ")
                      : job.film_industry}
                  </p>
                </div>
                {/* )} */}
                {job.language && job.language.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Mic className="w-3 h-3" /> Language
                    </h4>
                    <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                      {job.language.map((l) => l.name).join(", ")}
                    </p>
                  </div>
                )}
                {/* {job.category && job.category.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Film className="w-3 h-3" /> Category
                    </h4>
                    <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                      {job.category.map((c) => c.name).join(", ")}
                    </p>
                  </div>
                )} */}
                {job.project_type && (
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Film className="w-3 h-3" /> Category
                    </h4>
                    <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                      {job.project_type?.name}
                    </p>
                  </div>
                )}
                {job.status && (
                  <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <CheckCircle className="w-3 h-3" /> Status
                    </h4>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 capitalize">
                      {job.status}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar (Desktop) & Roles Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 font-['Inter'] border border-zinc-200 rounded-2xl p-6 bg-white shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-zinc-800 tracking-tight flex items-center gap-3">
              <Users className="w-6 h-6 text-zinc-500" />
              Roles in this project
              <div className="ml-1 inline-flex items-center bg-blue-50 justify-center px-2.5 rounded-full py-0.5 text-blue-500 text-sm font-semibold border border-blue-200">
                <p>{job?.audition_role?.length}</p>
              </div>
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
              <p className="text-sm text-zinc-500 font-mediu?m">
                Select a role below to view full details and requirements.
              </p>
            </div>
          </div>

          <div className="items-center gap-2 hidden md:flex self-start">
            <Button
              onClick={toggleSave}
              variant="outline"
              className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
            >
              <Bookmark className="w-4 h-4 mr-2" /> Save
            </Button>
            <Button
              onClick={handleShare}
              variant="outline"
              className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
            >
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
          </div>
        </div>

        {/* Roles List */}
        <div className="space-y-4 font-['Inter']">
          {job.audition_role?.map((role) => {
            const isExpanded = expandedRoles[role.id];

            return (
              <div
                key={role.id}
                className={`rounded-[24px] transition-all duration-300 bg-white border group overflow-hidden ${isExpanded ? "border-zinc-800 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
              >
                <div className="flex flex-col md:flex-row relative overflow-hidden group">
                  {/* Status Strip */}
                  <div
                    className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isExpanded ? "bg-zinc-800" : "bg-zinc-200 group-hover:bg-zinc-300"}`}
                  />

                  {/* Main Content */}
                  <div className="flex-1 p-6 md:pl-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <h4 className="text-xl font-bold text-zinc-800 tracking-tight">
                            {role.title}
                          </h4>
                          <Badge
                            variant="secondary"
                            className="bg-blue-50 text-blue-700 border-blue-200 font-medium px-2.5 rounded-md"
                          >
                            {role.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-500 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-zinc-400" />{" "}
                            {role.num_of_opening} Opening
                            {role.num_of_opening !== 1 ? "s" : ""}
                          </span>
                          {role.subdepartment && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-zinc-300" />
                              <span>{role.subdepartment.name}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 mt-4 md:mt-0">
                        {role.payment?.total_amount && (
                          <div className="text-right hidden md:block">
                            <span className="block text-lg font-bold text-zinc-800 leading-none">
                              ₹
                              {parseFloat(
                                role.payment.total_amount,
                              ).toLocaleString()}
                            </span>
                            <span className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">
                              {role.payment.rate_per || "Total Pay"}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <Button
                            className="h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 shadow-sm"
                            onClick={() => toggleRole(role.id)}
                          >
                            Apply Now
                          </Button>
                          <button
                            onClick={() => toggleRole(role.id)}
                            className="w-10 h-10 rounded-full flex items-center justify-center border bg-white border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 transition-all duration-300"
                          >
                            <ArrowRight className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details - Drawer */}
                {isExpanded && (
                  <>
                    {/* Side Drawer Overlay */}
                    <div
                      className="fixed inset-0 z-40 bg-zinc-900/20 backdrop-blur-sm animate-in fade-in duration-300"
                      onClick={() => toggleRole(role.id)}
                    />

                    {/* Drawer Content */}
                    <RoleDetailsDrawer
                      role={role}
                      job={job}
                      toggleRole={toggleRole}
                      applicationStep={applicationStep}
                      setApplicationStep={setApplicationStep}
                      bgSelection={bgSelection}
                      setBgSelection={setBgSelection}
                      handleBgApply={handleBgApply}
                      handleShare={handleShare}
                      // isBackground={isBackground}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
