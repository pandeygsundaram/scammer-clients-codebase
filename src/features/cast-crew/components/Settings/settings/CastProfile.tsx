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
import { PhysicalAttributesSection } from "./profile/PhysicalAttributesSection";
import { ProfileAccordionSection } from "@/features/cast-crew/custom-ui/ProfileAccordionSection";
import { SkillsSection } from "./profile/SkillsSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import { DocumentsSection } from "./profile/DocumentSection";
import {
  Loader2,
  PersonStanding,
} from "lucide-react";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";
import ProfileStrengthCard from "./profile/ProfileStrengthCard";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";

import { initializeEmptyFormData } from "@/features/cast-crew/utils/formDataTransform.base";
import SpecialSkills from "./profile/SpecialSkills";
import { handleSubmitProfile } from "@/features/cast-crew/utils/SaveProfileData";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import { mapBackendToCastForm } from "@/features/cast-crew/types/mapBackendToForm";
import { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { getChangedFields } from "@/features/cast-crew/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";
import { SelectSeparator } from "@/components/ui/select";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import toast from "react-hot-toast";
import { ManagerDetailsSection } from "./profile/ManagerDetailsSection";

export function CastProfile({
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
  const [isSaving, setIsSaving] = useState(false);
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [formData, setFormData] = useState<
    CastProfileFormData | CrewProfileFormData
  >(initializeEmptyFormData());
  const [initialFormData, setInitialFormData] = useState<
    CastProfileFormData | any
  >(null);
  const setProfile = useCastCrewStore((state: any) => state.setProfile);

  const handleFormDataChange = (
    updates:
      | Partial<CastProfileFormData>
      | Partial<CrewProfileFormData>
      | Partial<BaseProfileFormData>,
  ) => {
    setFormData((prev: any) => ({ ...prev, ...updates }));
  };

  const handleSubmit = async () => {
    if (!initialFormData) return;
    const changedFields = getChangedFields(initialFormData, formData);

    if (Object.keys(changedFields).length === 0) {
      toast("No changes to save");
      return;
    }

    // `other_skills.special_skills` is serialized + stored as a single JSON
    // blob the BE replaces wholesale. A partial nested diff (which
    // getChangedFields produces) would only contain the category the user
    // just touched and silently drop the rest — so send the COMPLETE
    // other_skills object whenever any part of it changed.
    if ((changedFields as any).other_skills) {
      (changedFields as any).other_skills = formData.other_skills;
    }

    try {
      setIsSaving(true);
      const res = await handleSubmitProfile(changedFields, "cast");
      const data = res?.data || res;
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
  //   if (initialProfile && initialProfile.user_type === "cast") {
  //     setFormData(mapBackendToCastForm(initialProfile));
  //   }
  // }, [initialProfile]);

  useEffect(() => {
    const userType = String(
      (initialProfile as any)?.user_type ?? "",
    ).toLowerCase();
    if (initialProfile && userType === "cast") {
      const mapped = mapBackendToCastForm(initialProfile);
      setFormData(mapped);
      setInitialFormData(mapped);
    }
  }, [initialProfile]);

  useEffect(() => {
    onRegisterSave({ fn: handleSubmit, isLoading: isSaving });
  }, [formData, initialFormData, isSaving]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
      {/* Left & Middle Columns - Collapsible Form Sections. On desktop the
          right sidebar is a fixed 400px column pinned to the right edge; this
          column (1fr) fills the remaining space. */}
      <div className="min-w-0 space-y-6">
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
          <BasicInfoSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        </div>

        <PhysicalAttributesSection
          formData={formData as CastProfileFormData}
          onFormDataChange={handleFormDataChange}
        />

        <Accordion
          type="multiple"
          defaultValue={["basic-info"]}
          className="space-y-6"
        >
          <SkillsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          <SpecialSkills
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Languages & Accents — self-contained collapsible card with
              its own header + status badge, so it renders directly. */}
          <LanguagesSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Union & Industry Memberships — self-contained collapsible
              card with its own header, *Required indicator, and
              completion badge. */}
          <UnionMembershipSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Social Media & Online Presence — self-contained collapsible card. */}
          <SocialLinksSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Manager & Agent — self-contained collapsible card. */}
          <ManagerDetailsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />

          {/* Documents & Media — self-contained collapsible card. */}
          <DocumentsSection
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        </Accordion>
      </div>

      {/* Right Column - Profile Photo & Quick Info.
          Both the photo card and the Profile Strength card are frozen
          together in a single sticky container, so the whole sidebar
          stays in view while the user scrolls the long-form left column. */}
      <div className="min-w-0">
        <div className="lg:sticky lg:top-20 flex flex-col gap-5">
          <ProfilePhotoCard
            initialProfile={initialProfile}
            projects={projects.length}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
          <ProfileStrengthCard
            formData={formData}
            initialProfile={initialProfile}
          />
        </div>
      </div>
    </div>
  );
}

