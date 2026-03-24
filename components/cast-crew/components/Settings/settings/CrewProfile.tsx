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

// Crew-specific sections
import { CrewTechnicalSkillsSection } from "./profile/CrewTechnicalSkillsSection";
import { CrewEquipmentSection } from "./profile/CrewEquipmentSection";
import { CrewCertificationsSection } from "./profile/CrewCertificationsSection";

import type { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { initializeEmptyCrewFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { handleSubmitProfile } from "../../../lib/utils/SaveProfileData";
import { SkillsSection } from "./profile/SkillsSection";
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
  UserRound,
} from "lucide-react";
import { getChangedFields } from "@/components/cast-crew/lib/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/cast-crew/lib/custom-ui/StatusBadge";
import toast from "react-hot-toast";
import { DocumentsSection } from "./profile/DocumentSection";
import { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { ManagerDetailsSection } from "./profile/ManagerDetailsSection";

export function CrewProfile({
  projects,
  initialProfile,
  setInitialProfile,
  onRegisterSave,
}: {
  initialProfile: ApiUserAccountResponse | null;
  onRegisterSave: (config: { fn: () => void; isLoading: boolean }) => void;
  setInitialProfile: any;
  projects?: any;
}) {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<
    CastProfileFormData | CrewProfileFormData | any
  >(initializeEmptyCrewFormData());
  const [initialFormData, setInitialFormData] =
    useState<CrewProfileFormData | null>(null);

  const dispatch = useAppDispatch();

  const handleFormDataChange = (updates: Partial<CrewProfileFormData>) => {
    setFormData((prev: any) => ({ ...prev, ...updates }));
  };

  const handleSubmit = async () => {
    if (isSaving || !initialFormData) return;

    try {
      setIsSaving(true);
      const changedFields = getChangedFields(initialFormData, formData);
      console.log("CHANGED FIELS", changedFields);
      const res = await handleSubmitProfile(changedFields, "crew");
      console.log("Response is", res);
      const data = res?.data;
      dispatch(setProfile(data));
      setInitialProfile(data);
      toast.success(res.message);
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

  useEffect(() => {
    onRegisterSave({ fn: handleSubmit, isLoading: isSaving });
  }, [formData, initialFormData, isSaving]);

  console.log("FORMDATA CREW", formData);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left & Middle Columns - Collapsible Sections */}
      <div className="lg:col-span-2 space-y-6">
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
          className="space-y-6"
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Tally4 className="mr-2 p-1 text-blue-500" />
                Core Skills
                <StatusBadge
                  completed={formData?.experience?.total_experience > 0}
                />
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Drone className="mr-2 p-1 text-blue-500" />
                Technical Skills & Software
                <StatusBadge
                  completed={formData?.software_experience?.length > 0}
                />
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Shapes className="mr-2 p-1 text-blue-500" />
                Equipment
                <StatusBadge completed={formData?.equipments?.length > 0} />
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <ScrollText className="mr-2 p-1 text-blue-500" />
                Certifications
                <StatusBadge
                  completed={formData?.certification?.certification?.length > 0}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Globe className="mr-2 p-1 text-blue-500" />
                Languages
                <StatusBadge
                  completed={formData?.other_skills?.language_skill?.length > 0}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Handshake className="mr-2 p-1 text-blue-500" />
                Union Membership
                <StatusBadge
                  completed={
                    formData?.union_membership?.primary_membership?.length > 0
                  }
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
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
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <Link className="mr-2 p-1 text-blue-500" />
                Social Links
                <StatusBadge completed={!!formData?.linkedin_page} />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
              <SocialLinksSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="manager"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <UserRound className="mr-2 p-1 text-blue-500" />
                Manager & Agent
                <StatusBadge completed={!!formData?.contact_person} />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
              <ManagerDetailsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="documents"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-6 text-lg font-semibold text-zinc-900">
              <div className="flex items-center">
                <TextSearch className="mr-2 p-1 text-blue-500" />
                Gallery
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
              <DocumentsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Save Button */}
        {/* <div className="flex gap-4 pt-6 border-t border-zinc-200">
          <Button
            onClick={handleSubmit}
            disabled={isSaving}
            className="flex-1 h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSaving ? "Saving..." : "Save Profile"}
          </Button>
        </div> */}
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="lg:col-span-1 flex flex-col gap-5">
        <ProfilePhotoCard
          initialProfile={initialProfile}
          projects={projects.length}
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />
      </div>
    </div>
  );
}
