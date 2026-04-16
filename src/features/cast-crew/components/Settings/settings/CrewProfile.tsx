"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BasicInfoSection } from "./profile/BasicInfoSection";
import { ProfileAccordionSection } from "@/features/cast-crew/custom-ui/ProfileAccordionSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";

// Crew-specific sections
import { CrewTechnicalSkillsSection } from "./profile/CrewTechnicalSkillsSection";
import { CrewEquipmentSection } from "./profile/CrewEquipmentSection";
import { CrewCertificationsSection } from "./profile/CrewCertificationsSection";

import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { initializeEmptyCrewFormData } from "@/features/cast-crew/types/crewProfile";
import { handleSubmitProfile } from "@/features/cast-crew/utils/SaveProfileData";
import { SkillsSection } from "./profile/SkillsSection";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import { mapBackendToCrewForm } from "@/features/cast-crew/types/mapBackendToForm";
import { useCastCrewStore } from "@/store/useCastCrewStore";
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
import { getChangedFields } from "@/features/cast-crew/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import toast from "react-hot-toast";
import { DocumentsSection } from "./profile/DocumentSection";
import { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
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

  const setProfile = useCastCrewStore((state: any) => state.setProfile);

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
      setProfile(data);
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
          type="multiple"
          defaultValue={["basic-info"]}
          className="space-y-6"
        >
          <ProfileAccordionSection
            value="skills"
            title="Core Skills"
            icon={Tally4}
            completed={formData?.experience?.total_experience > 0}
          >
            <SkillsSection
              userType="crew"
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="technical"
            title="Technical Skills & Software"
            icon={Drone}
            completed={formData?.software_experience?.length > 0}
          >
            <CrewTechnicalSkillsSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="equipment"
            title="Equipment"
            icon={Shapes}
            completed={formData?.equipments?.length > 0}
          >
            <CrewEquipmentSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="certifications"
            title="Certifications"
            icon={ScrollText}
            completed={formData?.certification?.certification?.length > 0}
          >
            <CrewCertificationsSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="languages"
            title="Languages"
            icon={Globe}
            completed={formData?.other_skills?.language_skill?.length > 0}
          >
            <LanguagesSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="union"
            title="Union Membership"
            icon={Handshake}
            completed={formData?.union_membership?.primary_membership?.length > 0}
          >
            <UnionMembershipSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="social"
            title="Social Links"
            icon={Link}
            completed={!!formData?.linkedin_page}
          >
            <SocialLinksSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="manager"
            title="Manager & Agent"
            icon={UserRound}
            completed={!!formData?.contact_person}
          >
            <ManagerDetailsSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="documents"
            title="Gallery"
            icon={TextSearch}
          >
            <DocumentsSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>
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

