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
import {
  Drone,
  Globe,
  Handshake,
  Link,
  Loader2,
  Scroll,
  ScrollText,
  Shapes,
  Tally4,
  TextSearch,
} from "lucide-react";
import { getChangedFields } from "@/components/cast-crew/lib/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";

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
  const [initialFormData, setInitialFormData] =
    useState<CrewProfileFormData | null>(null);

  const dispatch = useAppDispatch();

  const handleFormDataChange = (updates: Partial<CrewProfileFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  // const handleSubmit = async () => {
  //   if (isSaving) return;

  //   try {
  //     setIsSaving(true);
  //     const res = await handleSubmitProfile(formData, "crew");
  //     dispatch(setProfile(res));
  //   } catch (error) {
  //     console.error("Profile update failed", error);
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  const handleSubmit = async () => {
    if (isSaving || !initialFormData) return;

    try {
      setIsSaving(true);
      const changedFields = getChangedFields(initialFormData, formData);
      // const merged = { ...initialFormData, ...changedFields };
      // if (Object.keys(changedFields).length === 0) {
      //   console.log("No changes detected");
      //   return;
      // }
      console.log("Changed fields:", changedFields);
      const res = await handleSubmitProfile(changedFields, "crew");
      const data = res?.data || res;
      dispatch(setProfile(data));
      setInitialFormData(formData);
    } catch (error) {
      console.error("Profile update failed", error);
    } finally {
      setIsSaving(false);
    }
  };

  // useEffect(() => {
  //   if (initialProfile && initialProfile.user_type === "crew") {
  //     setFormData(mapBackendToCrewForm(initialProfile));
  //   }
  // }, [initialProfile]);

  useEffect(() => {
    if (initialProfile && initialProfile.user_type === "crew") {
      const mapped = mapBackendToCrewForm(initialProfile);
      setFormData(mapped);
      setInitialFormData(mapped);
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Tally4 className="mr-2 p-1 text-blue-500" />
                Core Skills
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Drone className="mr-2 p-1 text-blue-500" />
                Technical Skills & Software
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Shapes className="mr-2 p-1 text-blue-500" />
                Equipment
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <ScrollText className="mr-2 p-1 text-blue-500" />
                Certifications
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Globe className="mr-2 p-1 text-blue-500" />
                Languages
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Handshake className="mr-2 p-1 text-blue-500" />
                Union Membership
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Link className="mr-2 p-1 text-blue-500" />
                Social Links
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <Separator />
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
            <AccordionTrigger className="px-5 py-4 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <TextSearch className="mr-2 p-1 text-blue-500" />
                Documents
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <Separator />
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
