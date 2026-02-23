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
import { PhysicalAttributesSection } from "./profile/PhysicalAttributesSection";
import { SkillsSection } from "./profile/SkillsSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import { DocumentsSection } from "./profile/DocumentSection";
import { Loader2 } from "lucide-react";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";
import ProfileVisibilityCard from "./profile/ProfileVisibilityCard";
import type { CastProfileFormData } from "../../../lib/types/castProfile";

import { initializeEmptyFormData } from "../../../lib/utils/formDataTransform.base";
import SpecialSkills from "./profile/SpecialSkills";
import { handleSubmitProfile } from "../../../lib/utils/SaveProfileData";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { ApiUserAccountResponse } from "@/components/cast-crew/lib/types/apiProfile";
import { mapBackendToCastForm } from "@/components/cast-crew/lib/types/mapBackendToForm";
import { BaseProfileFormData } from "@/components/cast-crew/lib/types/baseProfile";
import { setProfile } from "@/components/cast-crew/redux/castCrewSlice";
import { useAppDispatch } from "@/shared/store/hooks";

export function CastProfile({
  initialProfile,
}: {
  initialProfile: ApiUserAccountResponse | null;
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [formData, setFormData] = useState<
    CastProfileFormData | CrewProfileFormData | any
  >(initializeEmptyFormData());
  const dispatch = useAppDispatch();

  const handleFormDataChange = (
    updates:
      | Partial<CastProfileFormData>
      | Partial<CrewProfileFormData>
      | Partial<BaseProfileFormData>,
  ) => {
    setFormData((prev: any) => ({ ...prev, ...updates }));
  };

  // const handleSubmit = async () => {
  //   try {
  //     const res = await handleSubmitProfile(formData, "cast");
  //     dispatch(setProfile(res));
  //   } catch (error) {
  //     console.error("Profile update failed", error);
  //   }
  // };

  const handleSubmit = async () => {
    if (isSaving) return; // prevent double clicks

    try {
      setIsSaving(true);

      const res = await handleSubmitProfile(formData, "cast");
      dispatch(setProfile(res));

      // optional: success feedback
      // toast.success("Profile saved successfully");
    } catch (error) {
      console.error("Profile update failed", error);

      // optional: user-facing error
      // toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (initialProfile && initialProfile.user_type === "cast") {
      setFormData(mapBackendToCastForm(initialProfile));
    }
  }, [initialProfile]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left & Middle Columns - Collapsible Form Sections */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
          <BasicInfoSection
            initialProfile={initialProfile}
            formData={formData}
            onFormDataChange={handleFormDataChange}
          />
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
                initialProfile={initialProfile}
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem> */}

          <AccordionItem
            value="physical"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Physical Attributes
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <PhysicalAttributesSection
                formData={formData as CastProfileFormData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="skills"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-zinc-900">
              Skills
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 pt-2">
              <SkillsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
              <SpecialSkills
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
              <DocumentsSection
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
