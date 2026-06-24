"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";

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
  const parts = [];
  if (projectData.producerName) parts.push(`Producer: ${projectData.producerName}`);
  if (projectData.directorName) parts.push(`Director: ${projectData.directorName}`);
  const description = parts.length > 0 ? parts.join(" | ") : undefined;

  return (
    <FormAccordionSection
      title="Production & contact details"
      description={description}
      isExpanded={isSectionExpanded("production")}
      isComplete={isSectionComplete("production")}
      onToggle={() => toggleSection("production")}
    >
      <div className="pt-0 space-y-4">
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
              maxLength={250}
              onChange={(e) => updateField("producerName", e.target.value)}
              className="h-10 text-[14px]  font-normal"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-tight">
              {projectData.producerName?.length || 0} / 250 characters
            </p>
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
              maxLength={250}
              onChange={(e) => updateField("directorName", e.target.value)}
              className="h-10 text-[14px]  font-normal"
            />
            <p className="text-[11px] text-slate-500 mt-1.5 leading-tight">
              {projectData.directorName?.length || 0} / 250 characters
            </p>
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
    </FormAccordionSection>
  );
}
