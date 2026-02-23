"use client";

import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../ui/accordion";
import { BasicInfoSection } from "./profile/BasicInfoSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";
import ProfileVisibilityCard from "./profile/ProfileVisibilityCard";

// Crew-specific sections
import { CrewTechnicalSkillsSection } from "./profile/CrewTechnicalSkillsSection";
import { CrewEquipmentSection } from "./profile/CrewEquipmentSection";
import { CrewCertificationsSection } from "./profile/CrewCertificationsSection";

import type { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { initializeEmptyCrewFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { handleSubmitProfile } from "../../../lib/utils/SaveProfileData";
import { SkillsSection } from "./profile/SkillsSection";
import CrewDocumentsSection from "./profile/CrewDocumentsSection";
import { ApiUserAccountResponse } from "@/components/cast-crew/lib/types/apiProfile";
import { mapBackendToCrewForm } from "@/components/cast-crew/lib/types/mapBackendToForm";
import { setProfile } from "@/components/cast-crew/redux/castCrewSlice";
import { useAppDispatch } from "@/shared/store/hooks";
import { Loader2 } from "lucide-react";

export function CrewProfile({
  initialProfile,
}: {
  initialProfile: ApiUserAccountResponse | null;
}) {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<CrewProfileFormData>(
    initializeEmptyCrewFormData(),
  );

  const dispatch = useAppDispatch();

  const handleFormDataChange = (updates: Partial<CrewProfileFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleSubmit = async () => {
    if (isSaving) return;

    try {
      setIsSaving(true);
      const res = await handleSubmitProfile(formData, "crew");
      dispatch(setProfile(res));
    } catch (error) {
      console.error("Profile update failed", error);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (initialProfile && initialProfile.user_type === "crew") {
      setFormData(mapBackendToCrewForm(initialProfile));
    }
  }, [initialProfile]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left & Middle Columns - Collapsible Sections */}
      <div className="lg:col-span-2 space-y-4">
        {/* Basic Information - Always Visible */}
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
          {/* <div className="px-5 py-4 text-sm font-semibold text-zinc-900 border-b border-zinc-100">
            Basic Information
          </div> */}

          {/* <div className="px-5 pb-5 pt-2"> */}
          <BasicInfoSection
            userType="crew"
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          {/* </div> */}
        </div>
        <Accordion
          type="multiple" // change to "single" if you want only one open at a time
          defaultValue={["basic-info"]}
          className="space-y-4"
        >
          {/* <AccordionItem
            value="basic-info"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Basic Information
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <BasicInfoSection
                userType="crew"
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem> */}

          <AccordionItem
            value="skills"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Core Skills
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <SkillsSection
                userType="crew"
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="technical"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Technical Skills
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <CrewTechnicalSkillsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="equipment"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Equipment
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <CrewEquipmentSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="certifications"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Certifications
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <CrewCertificationsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="languages"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Languages
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <LanguagesSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="union"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Union Membership
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <UnionMembershipSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="social"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Social Links
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <SocialLinksSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="documents"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Documents
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <CrewDocumentsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Save Button */}
        <div className="flex gap-4 pt-6 border-t border-zinc-200">
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
            className="flex-1 h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSaving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="lg:col-span-1 flex flex-col gap-5">
        <ProfilePhotoCard
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />
        <ProfileVisibilityCard
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />
      </div>
    </div>
  );
}
