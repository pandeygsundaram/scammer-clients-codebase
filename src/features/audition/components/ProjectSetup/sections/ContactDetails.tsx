"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ContacData {
  projectData: any;
  updateField: any;
  isSectionExpanded: any;
  toggleSection: any;
  isSectionComplete: any;
  isLoading: any;
  error: any;
}

export default function ContactDetails({
  projectData,
  updateField,
  isSectionExpanded,
  toggleSection,
  isSectionComplete,
  isLoading,
  error,
}: ContacData) {
  return (
    <div
      className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
        isSectionExpanded("production")
          ? "shadow-lg shadow-blue-100/50 border-blue-300"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <button
        onClick={() => toggleSection("production")}
        className="w-full flex items-center gap-4 p-5 hover:bg-slate-50/70 transition-colors text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] font-semibold text-slate-900 leading-snug">
              Production & contact details
            </span>
            {isSectionComplete("production") &&
              !isSectionExpanded("production") && (
                <Badge
                  variant="outline"
                  className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                >
                  Complete
                </Badge>
              )}
            {isSectionExpanded("production") && (
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
              >
                Active
              </Badge>
            )}
            {!isSectionComplete("production") &&
              !isSectionExpanded("production") && (
                <Badge
                  variant="outline"
                  className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                >
                  Incomplete
                </Badge>
              )}
          </div>
          {/* {projectData.productionHouse && !isSectionExpanded("production") && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {projectData.productionHouse}
            </div>
          )} */}
          {projectData.producerName && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              Prod: {projectData.producerName}{" "}
              {projectData.directorName && `| Dir: ${projectData.directorName}`}
            </div>
          )}
        </div>
        <div
          className={`transition-transform duration-200 ${isSectionExpanded("production") ? "rotate-180" : ""}`}
        >
          <ChevronDown className="w-6 h-6 text-slate-400" />
        </div>
      </button>

      {isSectionExpanded("production") && (
        <div className="px-6 pb-6 border-t-2 border-slate-100 bg-linear-to-b from-slate-50/40 to-transparent">
          <div className="pt-3 space-y-4">
            <div className="grid font-semibold grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="producerName"
                  className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
                  // className="text-sm font-medium text-slate-700 mb-1.5 block"
                >
                  {projectData.projectType === "Commercial Ad" ||
                  projectData.projectType === "Brand Content"
                    ? "Account Manager/Producer"
                    : "Producer Name"}
                </Label>
                <Input
                  id="producerName"
                  placeholder="Enter producer name"
                  value={projectData.producerName}
                  onChange={(e) => updateField("producerName", e.target.value)}
                  className="h-10 text-[14px]  font-normal"
                />
              </div>
              <div>
                <Label
                  htmlFor="directorName"
                  className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
                  // className="text-sm font-medium text-slate-700 mb-1.5 block"
                >
                  {projectData.projectType === "Commercial Ad"
                    ? "Creative Director"
                    : projectData.projectType === "Photography & Stills"
                      ? "Lead Photographer"
                      : "Director Name"}
                </Label>
                <Input
                  id="directorName"
                  placeholder="Enter director name"
                  value={projectData.directorName}
                  onChange={(e) => updateField("directorName", e.target.value)}
                  className="h-10 text-[14px]  font-normal"
                />
              </div>
            </div>
            {/* <div className="grid grid-cols-2 gap-4">
              
              <div>
                <Label
                  htmlFor="contactPerson"
                  className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                >
                  Contact Person
                </Label>
                <Input
                  id="contactPerson"
                  placeholder="Enter contact person name"
                  value={projectData.contactPerson}
                  onChange={(e) => updateField("contactPerson", e.target.value)}
                  className="h-10 text-[14px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="contactEmail"
                  className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                >
                  Contact Email
                </Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="email@example.com"
                  value={projectData.contactEmail}
                  onChange={(e) => updateField("contactEmail", e.target.value)}
                  className="h-10 text-[14px]"
                />
              </div>
              <div>
                <Label
                  htmlFor="contactPhone"
                  className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                >
                  Contact Phone
                </Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  placeholder="+1-555-0123"
                  value={projectData.contactPhone}
                  onChange={(e) => updateField("contactPhone", e.target.value)}
                  className="h-10 text-[14px]"
                />
              </div>
            </div> */}
          </div>
        </div>
      )}
    </div>
  );
}
