"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CrewBasicInfoSection } from "./profile/CrewBasicInfoSection";
import { CrewLocationAvailabilitySection } from "./profile/CrewLocationAvailabilitySection";
import { CrewDepartmentRoleSection } from "./profile/CrewDepartmentRoleSection";
import { CrewProfessionalExperienceSection } from "./profile/CrewProfessionalExperienceSection";
import { CrewEducationTrainingSection } from "./profile/CrewEducationTrainingSection";
import { ProfileAccordionSection } from "@/features/cast-crew/custom-ui/ProfileAccordionSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import CrewProfilePhotoCard from "./profile/CrewProfilePhotoCard";
import ProfileStrengthCard from "./profile/ProfileStrengthCard";
import ProfileVisibilityCard from "./profile/ProfileVisibilityCard";

// Crew-specific sections
import { CrewTechnicalSkillsSection } from "./profile/CrewTechnicalSkillsSection";
import { CrewEquipmentSection } from "./profile/CrewEquipmentSection";
import { CrewCertificationsSection } from "./profile/CrewCertificationsSection";

import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { initializeEmptyCrewFormData } from "@/features/cast-crew/types/crewProfile";
import { handleSubmitProfile } from "@/features/cast-crew/utils/SaveProfileData";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import { mapBackendToCrewForm } from "@/features/cast-crew/types/mapBackendToForm";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import {
  Loader2,
  Scroll,
} from "lucide-react";
import { getChangedFields } from "@/features/cast-crew/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import toast from "react-hot-toast";
import { DocumentsSection } from "./profile/DocumentSection";
import { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { ManagerDetailsSection } from "./profile/ManagerDetailsSection";

export function CrewProfile({
  // `projects` is still passed by the Settings parent but the Crew
  // profile right column no longer uses it (CrewProfilePhotoCard doesn't
  // surface a project count like the cast variant does). Underscore
  // prefix marks it intentionally unread to silence the lint hint
  // without changing the public prop contract.
  projects: _projects,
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

  // Type widened to the same union shared sections (BasicInfoSection,
  // SkillsSection, etc.) expect. Function-parameter contravariance
  // requires the parent's handler to accept *at least* whatever the
  // child might pass — a narrower `Partial<CrewProfileFormData>` here
  // would reject calls dispatching a cast-only key.
  const handleFormDataChange = (
    updates:
      | Partial<CastProfileFormData>
      | Partial<CrewProfileFormData>,
  ) => {
    setFormData((prev: any) => ({ ...prev, ...updates }));
  };

  const handleSubmit = async () => {
    if (isSaving || !initialFormData) return;

    const changedFields = getChangedFields(initialFormData, formData);
    if (Object.keys(changedFields).length === 0) {
      toast("No changes to save");
      return;
    }

    try {
      setIsSaving(true);
      const res = await handleSubmitProfile(changedFields, "crew");
      const data = res?.data;
      setProfile(data);
      setInitialProfile(data);
      toast.success(res?.message || "Profile updated");
    } catch (error: any) {
      console.error("Profile update failed", error);
      toast.error(error?.message || "Failed to save changes. Please try again.");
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
    // Backend ships `user_type` uppercase ("CAST"/"CREW") — normalise
    // so initialFormData actually gets set (the save handler early-returns
    // when initialFormData is null, which silently swallows the save).
    if (
      initialProfile &&
      String((initialProfile as any).user_type ?? "").toLowerCase() === "crew"
    ) {
      const mapped = mapBackendToCrewForm(initialProfile);
      setFormData(mapped);
      setInitialFormData(mapped);
    }
  }, [initialProfile]);

  useEffect(() => {
    onRegisterSave({ fn: handleSubmit, isLoading: isSaving });
  }, [formData, initialFormData, isSaving]);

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
          <CrewBasicInfoSection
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
          <CrewLocationAvailabilitySection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          <CrewDepartmentRoleSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          <CrewProfessionalExperienceSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          <CrewTechnicalSkillsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Equipment & Gear Owned — self-contained collapsible card. */}
          <CrewEquipmentSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Education & Training — self-contained collapsible card. */}
          <CrewEducationTrainingSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Certifications & Licenses — self-contained collapsible card. */}
          <CrewCertificationsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <LanguagesSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <UnionMembershipSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <SocialLinksSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <ManagerDetailsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <DocumentsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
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

      {/* Right Column - Profile Photo & Quick Info.
          Top card sticky-pins to the viewport while user scrolls the
          long left form; the cards below scroll normally. */}
      <div className="lg:col-span-1 flex flex-col gap-5">
        <div className="lg:sticky lg:top-20">
          <CrewProfilePhotoCard
            initialProfile={initialProfile}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        </div>
        <ProfileStrengthCard
          formData={formData}
          initialProfile={initialProfile}
          userType="crew"
        />
        <ProfileVisibilityCard userType="crew" />
      </div>
    </div>
  );
}

