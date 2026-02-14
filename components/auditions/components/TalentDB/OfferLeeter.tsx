// "use client"

// import React from 'react'
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
// import { Label } from '../ui/label'
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

// export default function OfferLeeter() {
//   return (
//     {/* Contact Dialog */}
//       <Dialog open={isContactOpen} onOpenChange={setIsContactOpen}>
//         <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
//           <DialogHeader className="relative pb-4">
//             <DialogTitle>Contact {selectedTalent?.name}</DialogTitle>
//             <DialogDescription>
//               Send a formal offer or inquiry. Copies will be sent to their agent
//               if applicable.
//             </DialogDescription>
//             <div className="absolute bottom-0 left-0 right-0 h-px bg-zinc-200"></div>
//           </DialogHeader>
//           <div className="grid grid-cols-2 gap-4 py-4">
//             {/* Project/Film Name */}
//             <div className="col-span-2 grid gap-2">
//               <Label
//                 htmlFor="projectName"
//                 className="text-sm font-medium text-zinc-900"
//               >
//                 Project / Film Name <span className="text-red-500">*</span>
//               </Label>
//               <Input
//                 id="projectName"
//                 placeholder="e.g., The Midnight Chronicles"
//                 value={(contactForm as any).projectName || ""}
//                 onChange={(e) =>
//                   handleContactChange("projectName", e.target.value)
//                 }
//                 className="h-10"
//               />
//             </div>

//             {/* Category */}
//             <div className="col-span-2 sm:col-span-1 grid gap-2">
//               <Label
//                 htmlFor="category"
//                 className="text-sm font-medium text-zinc-900"
//               >
//                 Category
//               </Label>
//               <Select
//                 value={contactForm.category}
//                 onValueChange={(val) => handleContactChange("category", val)}
//               >
//                 <SelectTrigger id="category" className="h-10">
//                   <SelectValue placeholder="Select Category" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Cast">Cast</SelectItem>
//                   <SelectItem value="Crew">Crew</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {contactForm.category === "Cast" ? (
//               <>
//                 {/* Role Category (Cast) */}
//                 <div className="col-span-2 sm:col-span-1 grid gap-2">
//                   <Label
//                     htmlFor="roleCategory"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Role Category <span className="text-red-500">*</span>
//                   </Label>
//                   <Select
//                     value={contactForm.subCategory}
//                     onValueChange={(val) =>
//                       handleContactChange("subCategory", val)
//                     }
//                   >
//                     <SelectTrigger id="roleCategory" className="h-10">
//                       <SelectValue placeholder="Select Role Category" />
//                     </SelectTrigger>
//                     <SelectContent className="max-h-[200px]">
//                       <SelectItem value="Lead / Protagonist">
//                         Lead / Protagonist
//                       </SelectItem>
//                       <SelectItem value="Supporting Lead">
//                         Supporting Lead
//                       </SelectItem>
//                       <SelectItem value="Supporting Role">
//                         Supporting Role
//                       </SelectItem>
//                       <SelectItem value="Recurring Character">
//                         Recurring Character
//                       </SelectItem>
//                       <SelectItem value="Guest Star">Guest Star</SelectItem>
//                       <SelectItem value="Character Role">
//                         Character Role
//                       </SelectItem>
//                       <SelectItem value="Day Player">Day Player</SelectItem>
//                       <SelectItem value="Featured Extra">
//                         Featured Extra
//                       </SelectItem>
//                       <SelectItem value="Background / Atmosphere">
//                         Background / Atmosphere
//                       </SelectItem>
//                       <SelectItem value="Model">Model</SelectItem>
//                       <SelectItem value="Child Artist">Child Artist</SelectItem>
//                       <SelectItem value="Body Double / Stand-In">
//                         Body Double / Stand-In
//                       </SelectItem>
//                       <SelectItem value="Voice Over Only">
//                         Voice Over Only
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 {/* Role Name (Cast) */}
//                 <div className="col-span-2 grid gap-2">
//                   <Label
//                     htmlFor="roleName"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Role Name
//                   </Label>
//                   <Input
//                     id="roleName"
//                     placeholder="e.g. Character Name"
//                     value={contactForm.role}
//                     onChange={(e) =>
//                       handleContactChange("role", e.target.value)
//                     }
//                     className="h-10"
//                   />
//                 </div>

//                 {/* In Depth Role Info (Cast) */}
//                 {/* Role (Character) Description */}
//                 <div className="col-span-2 grid gap-2">
//                   <Label
//                     htmlFor="roleDescription"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Role (Character) Description{" "}
//                     <span className="text-red-500">*</span>
//                   </Label>
//                   <Textarea
//                     id="roleDescription"
//                     placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
//                     className="min-h-[100px]"
//                     value={(contactForm as any).roleDescription || ""}
//                     onChange={(e) =>
//                       handleContactChange("roleDescription", e.target.value)
//                     }
//                   />
//                   <p className="text-xs text-zinc-500">
//                     Be specific and detailed to attract the right talent
//                   </p>
//                 </div>

//                 <div className="col-span-2">
//                   <div className="border border-zinc-200 rounded-lg bg-white overflow-hidden">
//                     <Accordion type="single" collapsible>
//                       <AccordionItem value="indepth-info" className="border-0">
//                         <AccordionTrigger className="px-4 py-3 hover:no-underline border-b border-zinc-200">
//                           <div className="flex items-center gap-3 text-left">
//                             <div className="text-[#007FFF]">
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 width="20"
//                                 height="20"
//                                 viewBox="0 0 24 24"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 strokeWidth="2"
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                               >
//                                 <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
//                                 <polyline points="14 2 14 8 20 8" />
//                               </svg>
//                             </div>
//                             <div>
//                               <div className="font-semibold text-sm text-zinc-900">
//                                 In-depth Role (Character) Info
//                               </div>
//                               <div className="text-xs text-zinc-500 font-normal">
//                                 Optional details about character arc,
//                                 relationships, and type
//                               </div>
//                             </div>
//                           </div>
//                         </AccordionTrigger>
//                         <AccordionContent className="px-4 pb-4 pt-4">
//                           <div className="grid grid-cols-2 gap-4">
//                             {/* Character Arc */}
//                             <div className="col-span-2 grid gap-2">
//                               <Label
//                                 htmlFor="characterArc"
//                                 className="text-sm font-medium text-zinc-900"
//                               >
//                                 Character Arc / Journey
//                               </Label>
//                               <Textarea
//                                 id="characterArc"
//                                 placeholder="How does this character change throughout the story? What transformation do they undergo?"
//                                 className="min-h-[80px]"
//                                 value={(contactForm as any).characterArc || ""}
//                                 onChange={(e) =>
//                                   handleContactChange(
//                                     "characterArc",
//                                     e.target.value,
//                                   )
//                                 }
//                               />
//                             </div>

//                             {/* Scenes / Episodes */}
//                             <div className="col-span-2 sm:col-span-1 grid gap-2">
//                               <Label
//                                 htmlFor="scenesEpisodes"
//                                 className="text-sm font-medium text-zinc-900"
//                               >
//                                 Scenes / Episodes
//                               </Label>
//                               <Input
//                                 id="scenesEpisodes"
//                                 placeholder="e.g., 5 scenes, All episodes"
//                                 className="h-10"
//                                 value={
//                                   (contactForm as any).scenesEpisodes || ""
//                                 }
//                                 onChange={(e) =>
//                                   handleContactChange(
//                                     "scenesEpisodes",
//                                     e.target.value,
//                                   )
//                                 }
//                               />
//                             </div>

//                             {/* Relationship */}
//                             <div className="col-span-2 sm:col-span-1 grid gap-2">
//                               <Label
//                                 htmlFor="relationship"
//                                 className="text-sm font-medium text-zinc-900"
//                               >
//                                 Relationship to Main Character
//                               </Label>
//                               <Input
//                                 id="relationship"
//                                 placeholder="e.g., Best friend, Mentor"
//                                 className="h-10"
//                                 value={(contactForm as any).relationship || ""}
//                                 onChange={(e) =>
//                                   handleContactChange(
//                                     "relationship",
//                                     e.target.value,
//                                   )
//                                 }
//                               />
//                             </div>

//                             {/* Character Type */}
//                             <div className="col-span-2 sm:col-span-1 grid gap-2">
//                               <Label
//                                 htmlFor="characterType"
//                                 className="text-sm font-medium text-zinc-900"
//                               >
//                                 Character Type
//                               </Label>
//                               <Select
//                                 value={(contactForm as any).characterType}
//                                 onValueChange={(val) =>
//                                   handleContactChange("characterType", val)
//                                 }
//                               >
//                                 <SelectTrigger
//                                   id="characterType"
//                                   className="h-10"
//                                 >
//                                   <SelectValue placeholder="Select type" />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Realistic / Naturalistic">
//                                     Realistic / Naturalistic
//                                   </SelectItem>
//                                   <SelectItem value="Stylized">
//                                     Stylized
//                                   </SelectItem>
//                                   <SelectItem value="Comedic">
//                                     Comedic
//                                   </SelectItem>
//                                   <SelectItem value="Dramatic">
//                                     Dramatic
//                                   </SelectItem>
//                                   <SelectItem value="Action-Oriented">
//                                     Action-Oriented
//                                   </SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>

//                             {/* Dialogue Amount */}
//                             <div className="col-span-2 sm:col-span-1 grid gap-2">
//                               <Label
//                                 htmlFor="dialogueAmount"
//                                 className="text-sm font-medium text-zinc-900"
//                               >
//                                 Dialogue Amount
//                               </Label>
//                               <Select
//                                 value={(contactForm as any).dialogueAmount}
//                                 onValueChange={(val) =>
//                                   handleContactChange("dialogueAmount", val)
//                                 }
//                               >
//                                 <SelectTrigger
//                                   id="dialogueAmount"
//                                   className="h-10"
//                                 >
//                                   <SelectValue placeholder="Select dialogue type" />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Heavy">Heavy</SelectItem>
//                                   <SelectItem value="Moderate">
//                                     Moderate
//                                   </SelectItem>
//                                   <SelectItem value="Light">Light</SelectItem>
//                                   <SelectItem value="None (Silent)">
//                                     None (Silent)
//                                   </SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                           </div>
//                         </AccordionContent>
//                       </AccordionItem>
//                     </Accordion>
//                   </div>
//                 </div>
//               </>
//             ) : (
//               <>
//                 {/* Department (Crew) */}
//                 <div className="col-span-2 grid gap-2">
//                   <Label
//                     htmlFor="crewDepartment"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Department <span className="text-red-500">*</span>
//                   </Label>
//                   <Select
//                     value={contactForm.subCategory}
//                     onValueChange={(val) =>
//                       handleContactChange("subCategory", val)
//                     }
//                   >
//                     <SelectTrigger id="crewDepartment" className="h-10">
//                       <SelectValue placeholder="Select Department" />
//                     </SelectTrigger>
//                     <SelectContent className="max-h-[200px]">
//                       <SelectItem value="Direction Department">
//                         Direction Department
//                       </SelectItem>
//                       <SelectItem value="Camera Department">
//                         Camera Department
//                       </SelectItem>
//                       <SelectItem value="Writer Department">
//                         Writer Department
//                       </SelectItem>
//                       <SelectItem value="Stunt or Fighter Department">
//                         Stunt or Fighter Department
//                       </SelectItem>
//                       <SelectItem value="Choreographer Department">
//                         Choreographer Department
//                       </SelectItem>
//                       <SelectItem value="MakeUp, Hair Stylist & Costume Department">
//                         MakeUp, Hair Stylist & Costume Department
//                       </SelectItem>
//                       <SelectItem value="Production Department">
//                         Production Department
//                       </SelectItem>
//                       <SelectItem value="Art Department">
//                         Art Department
//                       </SelectItem>
//                       <SelectItem value="Editor Department">
//                         Editor Department
//                       </SelectItem>
//                       <SelectItem value="Music and Singer Department">
//                         Music and Singer Department
//                       </SelectItem>
//                       <SelectItem value="Sound Department">
//                         Sound Department
//                       </SelectItem>
//                       <SelectItem value="Poster Department">
//                         Poster Department
//                       </SelectItem>
//                       <SelectItem value="Colorist (DI) Department">
//                         Colorist (DI) Department
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 {/* Position/Title (Crew) */}
//                 <div className="col-span-2 grid gap-2">
//                   <Label
//                     htmlFor="positionTitle"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Position / Job Title <span className="text-red-500">*</span>
//                   </Label>
//                   <Select
//                     value={contactForm.role}
//                     onValueChange={(val) => handleContactChange("role", val)}
//                   >
//                     <SelectTrigger id="positionTitle" className="h-10">
//                       <SelectValue placeholder="Select position" />
//                     </SelectTrigger>
//                     <SelectContent className="max-h-[200px]">
//                       <SelectItem value="Director">Director</SelectItem>
//                       <SelectItem value="Co-Director">Co-Director</SelectItem>
//                       <SelectItem value="Associate Director">
//                         Associate Director
//                       </SelectItem>
//                       <SelectItem value="Assistant Director">
//                         Assistant Director
//                       </SelectItem>
//                       <SelectItem value="Creative Director">
//                         Creative Director
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 {/* Job Description (Crew) */}
//                 <div className="col-span-2 grid gap-2">
//                   <div className="flex justify-between items-center">
//                     <Label
//                       htmlFor="jobDescription"
//                       className="text-sm font-medium text-zinc-900"
//                     >
//                       Job Description & Responsibilities{" "}
//                       <span className="text-red-500">*</span>
//                     </Label>
//                     <span className="text-xs text-orange-600 font-medium">
//                       {((contactForm as any).jobDescription || "").length} / 800
//                     </span>
//                   </div>
//                   <Textarea
//                     id="jobDescription"
//                     placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
//                     className="min-h-[100px]"
//                     value={(contactForm as any).jobDescription || ""}
//                     onChange={(e) => {
//                       if (e.target.value.length <= 800) {
//                         handleContactChange("jobDescription", e.target.value);
//                       }
//                     }}
//                   />
//                   <p className="text-xs text-zinc-500">
//                     Under 300 characters attracts better applications
//                   </p>
//                 </div>
//               </>
//             )}

//             {/* Production Type & Payment - Single Row */}
//             <div className="col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
//               {/* Production Type */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="productionType"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Production Type
//                 </Label>
//                 <Select
//                   value={contactForm.productionType}
//                   onValueChange={(val) =>
//                     handleContactChange("productionType", val)
//                   }
//                 >
//                   <SelectTrigger id="productionType" className="h-10">
//                     <SelectValue placeholder="Select Type" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="feature_film">Feature Film</SelectItem>
//                     <SelectItem value="short_film">Short Film</SelectItem>
//                     <SelectItem value="tv_series">TV Series</SelectItem>
//                     <SelectItem value="commercial">Commercial</SelectItem>
//                     <SelectItem value="music_video">Music Video</SelectItem>
//                     <SelectItem value="documentary">Documentary</SelectItem>
//                     <SelectItem value="corporate">Corporate</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               {/* Payment Basis */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="paymentBasis"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Payment Basis
//                 </Label>
//                 <Select
//                   value={(contactForm as any).paymentBasis}
//                   onValueChange={(val) =>
//                     handleContactChange("paymentBasis", val)
//                   }
//                 >
//                   <SelectTrigger id="paymentBasis" className="h-10">
//                     <SelectValue placeholder="Select" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="Per Call Sheet">
//                       Per Call Sheet
//                     </SelectItem>
//                     <SelectItem value="Per Day">Per Day</SelectItem>
//                     <SelectItem value="Monthly">Monthly</SelectItem>
//                     <SelectItem value="Complete Movie / Project">
//                       Complete Movie / Project
//                     </SelectItem>
//                     <SelectItem value="One Time Payment">
//                       One Time Payment
//                     </SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               {/* Total Amount */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="paymentAmount"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Total Amount
//                 </Label>
//                 <Input
//                   id="paymentAmount"
//                   placeholder="e.g., ₹5,000"
//                   value={(contactForm as any).paymentAmount || ""}
//                   onChange={(e) =>
//                     handleContactChange("paymentAmount", e.target.value)
//                   }
//                   className="h-10"
//                 />
//               </div>
//             </div>

//             {/* Location Section */}
//             <div className="col-span-2 grid gap-4 p-4 bg-white border border-zinc-200 rounded-lg">
//               <div className="flex items-center gap-2 pb-2 border-b border-zinc-200">
//                 <MapPin className="w-4 h-4 text-[#007FFF]" />
//                 <h3 className="text-sm font-semibold text-zinc-900">
//                   Location Details
//                 </h3>
//               </div>

//               {/* Address */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="address"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Address
//                 </Label>
//                 <Input
//                   id="address"
//                   placeholder="Enter full address"
//                   className="h-10"
//                   value={(contactForm as any).address}
//                   onChange={(e) =>
//                     handleContactChange("address", e.target.value)
//                   }
//                 />
//               </div>

//               {/* City, Pin Code, State */}
//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                 <div className="grid gap-2">
//                   <Label
//                     htmlFor="city"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     City
//                   </Label>
//                   <Input
//                     id="city"
//                     placeholder="e.g., Mumbai"
//                     className="h-10"
//                     value={(contactForm as any).city}
//                     onChange={(e) =>
//                       handleContactChange("city", e.target.value)
//                     }
//                   />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label
//                     htmlFor="pinCode"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     Pin Code
//                   </Label>
//                   <Input
//                     id="pinCode"
//                     placeholder="e.g., 400001"
//                     className="h-10"
//                     value={(contactForm as any).pinCode}
//                     onChange={(e) =>
//                       handleContactChange("pinCode", e.target.value)
//                     }
//                   />
//                 </div>
//                 <div className="grid gap-2">
//                   <Label
//                     htmlFor="state"
//                     className="text-sm font-medium text-zinc-900"
//                   >
//                     State
//                   </Label>
//                   <Input
//                     id="state"
//                     placeholder="e.g., Maharashtra"
//                     className="h-10"
//                     value={(contactForm as any).state}
//                     onChange={(e) =>
//                       handleContactChange("state", e.target.value)
//                     }
//                   />
//                 </div>
//               </div>

//               {/* Google Map Link */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="googleMapLink"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Google Map Location Link
//                 </Label>
//                 <Input
//                   id="googleMapLink"
//                   placeholder="Paste Google Maps link here"
//                   className="h-10"
//                   value={(contactForm as any).googleMapLink}
//                   onChange={(e) =>
//                     handleContactChange("googleMapLink", e.target.value)
//                   }
//                 />
//               </div>
//             </div>

//             {/* Audition Data (Optional) */}
//             <div className="col-span-2">
//               <div className="border border-zinc-200 rounded-lg bg-white overflow-hidden">
//                 <Accordion type="single" collapsible>
//                   <AccordionItem value="audition-data" className="border-0">
//                     <AccordionTrigger className="px-4 py-3 hover:no-underline border-b border-zinc-200">
//                       <div className="flex items-center gap-3 text-left">
//                         <div className="text-[#007FFF]">
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             width="20"
//                             height="20"
//                             viewBox="0 0 24 24"
//                             fill="none"
//                             stroke="currentColor"
//                             strokeWidth="2"
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                           >
//                             <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
//                             <polyline points="14 2 14 8 20 8" />
//                             <line x1="16" y1="13" x2="8" y2="13" />
//                             <line x1="16" y1="17" x2="8" y2="17" />
//                             <line x1="10" y1="9" x2="8" y2="9" />
//                           </svg>
//                         </div>
//                         <div>
//                           <div className="font-semibold text-sm text-zinc-900">
//                             Audition Data
//                           </div>
//                           <div className="text-xs text-zinc-500 font-normal">
//                             Optional: Request specific audition materials
//                           </div>
//                         </div>
//                       </div>
//                     </AccordionTrigger>
//                     <AccordionContent className="px-4 pb-4 pt-4">
//                       <div className="grid grid-cols-2 gap-4">
//                         <div className="col-span-2 sm:col-span-1 grid gap-2">
//                           <Label
//                             htmlFor="auditionType"
//                             className="text-sm font-medium text-zinc-900"
//                           >
//                             Audition Type
//                           </Label>
//                           <Select
//                             value={(contactForm as any).auditionType}
//                             onValueChange={(val) =>
//                               handleContactChange("auditionType", val)
//                             }
//                           >
//                             <SelectTrigger id="auditionType" className="h-10">
//                               <SelectValue placeholder="Select Type" />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="Self Tape">
//                                 Self Tape
//                               </SelectItem>
//                               <SelectItem value="In Person">
//                                 In Person
//                               </SelectItem>
//                               <SelectItem value="Live Video Call">
//                                 Live Video Call
//                               </SelectItem>
//                               <SelectItem value="Submission Only">
//                                 Submission Only (Reel)
//                               </SelectItem>
//                             </SelectContent>
//                           </Select>
//                         </div>

//                         <div className="col-span-2 sm:col-span-1 grid gap-2">
//                           <Label
//                             htmlFor="auditionDeadline"
//                             className="text-sm font-medium text-zinc-900"
//                           >
//                             Submission Deadline
//                           </Label>
//                           <Input
//                             id="auditionDeadline"
//                             type="date"
//                             className="h-10"
//                             value={(contactForm as any).auditionDeadline || ""}
//                             onChange={(e) =>
//                               handleContactChange(
//                                 "auditionDeadline",
//                                 e.target.value,
//                               )
//                             }
//                           />
//                         </div>

//                         <div className="col-span-2 grid gap-2">
//                           <div className="flex justify-between items-center">
//                             <Label
//                               htmlFor="auditionScript"
//                               className="text-sm font-medium text-zinc-900"
//                             >
//                               Audition Script / Sides / Instructions
//                             </Label>
//                             <div className="flex items-center gap-2">
//                               <Label
//                                 htmlFor="file-upload"
//                                 className="cursor-pointer flex items-center gap-1.5 text-xs font-medium text-[#007FFF] hover:text-[#0066cc] bg-blue-50 px-2.5 py-1.5 rounded-md border border-blue-100 transition-colors"
//                               >
//                                 <Paperclip className="w-3.5 h-3.5" />
//                                 {(contactForm as any).auditionFileName
//                                   ? "Change File"
//                                   : "Attach PDF/Doc"}
//                               </Label>
//                               <Input
//                                 id="file-upload"
//                                 type="file"
//                                 className="hidden"
//                                 accept=".pdf,.doc,.docx"
//                                 onChange={(e) => {
//                                   const file = e.target.files?.[0];
//                                   if (file) {
//                                     handleContactChange(
//                                       "auditionFileName",
//                                       file.name,
//                                     );
//                                     toast.success(`Attached: ${file.name}`);
//                                   }
//                                 }}
//                               />
//                             </div>
//                           </div>

//                           {(contactForm as any).auditionFileName && (
//                             <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-md px-3 py-2 mb-1">
//                               <div className="flex items-center gap-2 overflow-hidden">
//                                 <div className="bg-white p-1 rounded-md border border-blue-100">
//                                   <svg
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     width="16"
//                                     height="16"
//                                     viewBox="0 0 24 24"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     strokeWidth="2"
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     className="text-[#007FFF]"
//                                   >
//                                     <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
//                                     <polyline points="14 2 14 8 20 8" />
//                                   </svg>
//                                 </div>
//                                 <span className="text-sm font-medium text-blue-900 truncate max-w-[200px]">
//                                   {(contactForm as any).auditionFileName}
//                                 </span>
//                               </div>
//                               <button
//                                 onClick={() =>
//                                   handleContactChange("auditionFileName", "")
//                                 }
//                                 className="text-blue-500 hover:text-blue-700 p-1 hover:bg-blue-100 rounded-full transition-colors"
//                               >
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   width="14"
//                                   height="14"
//                                   viewBox="0 0 24 24"
//                                   fill="none"
//                                   stroke="currentColor"
//                                   strokeWidth="2"
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                 >
//                                   <line x1="18" y1="6" x2="6" y2="18"></line>
//                                   <line x1="6" y1="6" x2="18" y2="18"></line>
//                                 </svg>
//                               </button>
//                             </div>
//                           )}

//                           <Textarea
//                             id="auditionScript"
//                             placeholder="Paste script, scenes, or specific instructions for the audition..."
//                             className="min-h-[100px]"
//                             value={(contactForm as any).auditionScript || ""}
//                             onChange={(e) =>
//                               handleContactChange(
//                                 "auditionScript",
//                                 e.target.value,
//                               )
//                             }
//                           />
//                         </div>
//                       </div>
//                     </AccordionContent>
//                   </AccordionItem>
//                 </Accordion>
//               </div>
//             </div>

//             {/* Shoot Dates and Respond By - Single Row */}
//             <div className="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
//               {/* Shoot Dates */}
//               <div className="grid gap-2">
//                 <Label className="text-sm font-medium text-zinc-900">
//                   Shoot Dates
//                 </Label>
//                 <div className="grid grid-cols-2 gap-2">
//                   <div className="grid gap-1.5">
//                     <Label
//                       htmlFor="shootDateFrom"
//                       className="text-xs text-zinc-600 font-normal"
//                     >
//                       From
//                     </Label>
//                     <Input
//                       id="shootDateFrom"
//                       type="date"
//                       value={contactForm.shootDateFrom}
//                       onChange={(e) =>
//                         handleContactChange("shootDateFrom", e.target.value)
//                       }
//                       className="h-10"
//                     />
//                   </div>
//                   <div className="grid gap-1.5">
//                     <Label
//                       htmlFor="shootDateTo"
//                       className="text-xs text-zinc-600 font-normal"
//                     >
//                       To
//                     </Label>
//                     <Input
//                       id="shootDateTo"
//                       type="date"
//                       value={contactForm.shootDateTo}
//                       onChange={(e) =>
//                         handleContactChange("shootDateTo", e.target.value)
//                       }
//                       className="h-10"
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Respond By */}
//               <div className="grid gap-2">
//                 <Label
//                   htmlFor="respondBy"
//                   className="text-sm font-medium text-zinc-900"
//                 >
//                   Respond By
//                 </Label>
//                 <div className="grid gap-1.5">
//                   <Label
//                     htmlFor="respondBy"
//                     className="text-xs text-zinc-600 font-normal invisible"
//                   >
//                     Date
//                   </Label>
//                   <Input
//                     id="respondBy"
//                     type="date"
//                     value={contactForm.respondBy}
//                     onChange={(e) =>
//                       handleContactChange("respondBy", e.target.value)
//                     }
//                     className="h-10"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Subject */}
//             <div className="col-span-2 grid gap-2">
//               <Label
//                 htmlFor="subject"
//                 className="text-sm font-medium text-zinc-900"
//               >
//                 Subject
//               </Label>
//               <Input
//                 id="subject"
//                 placeholder="e.g. Casting Inquiry: [Project Name]"
//                 value={contactForm.subject}
//                 onChange={(e) => handleContactChange("subject", e.target.value)}
//                 className="h-10"
//               />
//             </div>

//             {/* Message */}
//             <div className="col-span-2 grid gap-2">
//               <Label
//                 htmlFor="message"
//                 className="text-sm font-medium text-zinc-900"
//               >
//                 Message
//               </Label>
//               <Textarea
//                 id="message"
//                 placeholder="Additional details about the project..."
//                 className="min-h-[120px]"
//                 value={contactForm.message}
//                 onChange={(e) => handleContactChange("message", e.target.value)}
//               />
//             </div>
//           </div>
//           <DialogFooter className="sm:justify-between sticky bottom-0 bg-background pt-4 border-t">
//             <Button variant="ghost" onClick={() => setIsContactOpen(false)}>
//               Cancel
//             </Button>
//             <Button onClick={handleContactSubmit}>
//               <Send className="w-4 h-4 mr-2" />
//               Send Offer
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
// )
// }
