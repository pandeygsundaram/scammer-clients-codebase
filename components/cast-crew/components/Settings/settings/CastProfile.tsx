"use client";

import { useState } from "react";
import { Button } from "../../../ui/button";
import { Camera, Plus, Star, X, Briefcase, Globe, Award } from "lucide-react";
import { BasicInfoSection } from "./profile/BasicInfoSection";
import { PhysicalAttributesSection } from "./profile/PhysicalAttributesSection";
import { SkillsSection } from "./profile/SkillsSection";
import { LanguagesSection } from "./profile/LanguagesSection";
import { UnionMembershipSection } from "./profile/UnionMembership";
import { SocialLinksSection } from "./profile/SocialLinksSection";
import { DocumentsSection } from "./profile/DocumentSection";
import ProfilePhotoCard from "./profile/ProfilePhotoCard";
import ProfileStrengthCard from "./profile/ProfileStrengthCard";
import ProfileVisibilityCard from "./profile/ProfileVisibilityCard";
import type { CastProfileFormData } from "../../../lib/types/castProfile";

import {
  initializeEmptyFormData,
} from "../../../lib/utils/formDataTransform.base";
import SpecialSkills from "./profile/SpecialSkills";
import { api } from "@/shared/lib/api/client";
import { saveProfile } from "@/components/cast-crew/lib/hooks/hooks";
import { handleSubmitProfile } from "../../../lib/utils/SaveProfileData";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

export function CastProfile() {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [formData, setFormData] = useState<CastProfileFormData | CrewProfileFormData>(
    initializeEmptyFormData(),
  );

  const handleFormDataChange = (updates: Partial<CastProfileFormData> | Partial<CrewProfileFormData> | any) => {
    setFormData((prev) => ({ ...prev, ...updates } as CastProfileFormData));
  };

  function handleSubmit(): any {
    return handleSubmitProfile(formData, "cast");
  }

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        <BasicInfoSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />
        <PhysicalAttributesSection
          formData={formData as CastProfileFormData}
          onFormDataChange={handleFormDataChange}
        />
        <SkillsSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />
        <SpecialSkills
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
        <DocumentsSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

        {/* Submit Button */}
        <div className="flex gap-4 pt-6 border-t border-zinc-200">
          <Button
            onClick={handleSubmit}
            className="flex-1 h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm"
          >
            Save Profile
          </Button>
        </div>
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="col-span-1 space-y-6">
        <ProfilePhotoCard
          profileMode={profileMode}
          setProfileMode={setProfileMode}
        />
        {/* <ProfileStrengthCard profileMode={profileMode} /> */}
        <ProfileVisibilityCard />
      </div>
    </div>
  );
}
