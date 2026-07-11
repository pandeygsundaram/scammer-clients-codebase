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
import { SkillsSection } from "./profile/SkillsSection";
import { ProfileAccordionSection } from "@/features/cast-crew/custom-ui/ProfileAccordionSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import CrewProfilePhotoCard from "./profile/CrewProfilePhotoCard";
import ProfileStrengthCard from "./profile/ProfileStrengthCard";

// Crew-specific sections
import { CrewTechnicalSkillsSection } from "./profile/CrewTechnicalSkillsSection";
import { CrewEquipmentSection } from "./profile/CrewEquipmentSection";
import SpecialTechnicalSkills from "./profile/SpecialTechnicalSkills";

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
  // child might pass - a narrower `Partial<CrewProfileFormData>` here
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

    // `other_skills.special_skills` is serialized + stored as a single JSON
    // blob the BE replaces wholesale. A partial nested diff (which
    // getChangedFields produces) would only contain the category the user
    // just touched and silently drop the rest - so send the COMPLETE
    // other_skills object whenever any part of it changed.
    if ((changedFields as any).other_skills) {
      (changedFields as any).other_skills = formData.other_skills;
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
    // Backend ships `user_type` uppercase ("CAST"/"CREW") - normalise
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
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-6">
      {/* Left & Middle Columns - Collapsible Sections. On desktop the right
          sidebar is a fixed 400px column pinned to the right edge; this column
          (1fr) fills the remaining space. */}
      <div className="min-w-0 space-y-6">
        {/* Basic Information - Always Visible */}
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
          {/* <div className="px-5 py-4 text-sm font-semibold text-zinc-900 border-b border-zinc-100">
            Basic Information
          </div> */}

          {/* <div className="px-5 pb-5 pt-2"> */}
          {/* Reuse the Cast Basic Information section for crew. Passing
              userType="crew" hides the cast-only Playing Age Range and
              Ethnicity fields; Department & Primary Role Type stay
              read-only (prefilled from the onboarding step). */}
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
          {/* Professional Experience & Training - reuses the Cast section
              (Years of Experience, Experience Level, Academic Background &
              Workshops). Replaces the former crew-specific Professional
              Experience + Education & Training cards. */}
          <SkillsSection
            userType="crew"
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          {/* Technical Skills & Software Proficiency - sits directly after
              Professional Experience & Training. */}
          <CrewTechnicalSkillsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Equipment & Gear Operation - sits directly below Technical
              Skills & Software Proficiency. */}
          <CrewEquipmentSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Special Technical Skills & Talents - Key Skills & Competencies
              (moved out of Professional Experience), Certifications & Licenses
              (leveled, replaces the old plain-text certifications section),
              and Other Technical Skills. */}
          <SpecialTechnicalSkills
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Languages, Union, Social, Manager & Documents - all reuse the
              shared Cast sections so the UI/UX stays identical. */}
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
          Both the photo card and the Profile Strength card are frozen
          together in a single sticky container while the user scrolls
          the long left form. */}
      <div className="min-w-0">
        <div className="lg:sticky lg:top-20 flex flex-col gap-5">
          <CrewProfilePhotoCard
            initialProfile={initialProfile}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          <ProfileStrengthCard
            formData={formData}
            initialProfile={initialProfile}
            userType="crew"
          />
        </div>
      </div>
    </div>
  );
}

