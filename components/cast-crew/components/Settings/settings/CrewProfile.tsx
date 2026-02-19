"use client";

import { useEffect, useState } from "react";
import { Button } from "../../../ui/button";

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

export function CrewProfile({
  initialProfile,
}: {
  initialProfile: ApiUserAccountResponse | null;
}) {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");

  const [formData, setFormData] = useState<CrewProfileFormData>(
    initializeEmptyCrewFormData(),
  );

  const dispatch = useAppDispatch();

  const handleFormDataChange = (updates: Partial<CrewProfileFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  console.log("FORMDATA", formData);
  console.log("INIT", initialProfile);

  const handleSubmit = async () => {
    try {
      const res = await handleSubmitProfile(formData, "crew");
      dispatch(setProfile(res));
    } catch (error) {
      console.error("Profile update failed", error);
    }
  };

  useEffect(() => {
    if (initialProfile && initialProfile.user_type === "crew") {
      setFormData(mapBackendToCrewForm(initialProfile));
    }
  }, [initialProfile]);

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns */}
      <div className="col-span-2 space-y-6">
        {/* Shared */}
        <BasicInfoSection
          userType="crew"
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

        <SkillsSection
          userType="crew"
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

        <CrewTechnicalSkillsSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

        <CrewEquipmentSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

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

        <CrewDocumentsSection
          formData={formData}
          onFormDataChange={handleFormDataChange}
        />

        {/* Submit */}
        <div className="flex gap-4 pt-6 border-t border-zinc-200">
          <Button
            onClick={handleSubmit}
            className="flex-1 h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm"
          >
            Save Profile
          </Button>
        </div>
      </div>

      {/* Right Column */}
      <div className="col-span-1 space-y-6">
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
