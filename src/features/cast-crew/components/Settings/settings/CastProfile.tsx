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
  Globe,
  GraduationCap,
  Handshake,
  Link,
  Loader2,
  PersonStanding,
  ShieldPlus,
  TextSearch,
  UserRound,
} from "lucide-react";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";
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

  console.log("FORMDATA", formData);

  // const handleSubmit = async () => {
  //   try {
  //     const res = await handleSubmitProfile(formData, "cast");
  //     dispatch(setProfile(res));
  //   } catch (error) {
  //     console.error("Profile update failed", error);
  //   }
  // };

  const handleSubmit = async () => {
    try {
      setIsSaving(true);

      const changedFields = getChangedFields(initialFormData, formData);
      console.log("CHANGED", changedFields);
      const res = await handleSubmitProfile(changedFields, "cast");
      console.log("Response is", res);
      const data = res?.data || res;
      setProfile(data);
      setInitialProfile(data);
      toast.success(res.message);
    } catch (error) {
      // toast.error();
      console.log("Profile update failed", error);
    } finally {
      setIsSaving(false);
    }
  };

  // console.log("formdata", formData);
  // console.log("initial profile", initialProfile);

  // useEffect(() => {
  //   if (initialProfile && initialProfile.user_type === "cast") {
  //     setFormData(mapBackendToCastForm(initialProfile));
  //   }
  // }, [initialProfile]);

  useEffect(() => {
    if (initialProfile && initialProfile.user_type === "cast") {
      const mapped = mapBackendToCastForm(initialProfile);
      setFormData(mapped);
      setInitialFormData(mapped);
    }
  }, [initialProfile]);

  useEffect(() => {
    onRegisterSave({ fn: handleSubmit, isLoading: isSaving });
  }, [formData, initialFormData, isSaving]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left & Middle Columns - Collapsible Form Sections */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
          <BasicInfoSection
            initialProfile={initialProfile}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
        </div>

        <Accordion
          type="multiple"
          defaultValue={["basic-info"]}
          className="space-y-6"
        >
          <ProfileAccordionSection
            value="physical"
            title="Physical Attributes"
            icon={PersonStanding}
            completed={"physical_attribute" in formData && !!formData.physical_attribute}
          >
            <PhysicalAttributesSection
              formData={formData as CastProfileFormData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="education"
            title="Experience & Education"
            icon={GraduationCap}
            completed={formData.qualification.length > 0}
          >
            <SkillsSection
              formData={formData}
              onFormDataChange={handleFormDataChange}
            />
          </ProfileAccordionSection>

          <ProfileAccordionSection
            value="skills"
            title="Skills"
            icon={ShieldPlus}
            completed={
              !!formData?.other_skills?.other_skills?.trim() ||
              (formData?.other_skills?.language_skill?.length ?? 0) > 0 ||
              Object.keys(formData?.other_skills?.special_skills || {}).length > 0
            }
          >
            <SpecialSkills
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

