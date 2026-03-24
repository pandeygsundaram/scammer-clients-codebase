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
import { getChangedFields } from "@/components/cast-crew/lib/utils/getChangedFields";
import { Separator } from "@/components/ui/separator";
import { SelectSeparator } from "@/components/ui/select";
import { StatusBadge } from "@/components/cast-crew/lib/custom-ui/StatusBadge";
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
  const dispatch = useAppDispatch();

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
      dispatch(setProfile(data));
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
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
              <div className="flex items-center">
                <PersonStanding className="mr-2 p-1 text-blue-500" />
                Physical Attributes
                <StatusBadge
                  completed={
                    "physical_attribute" in formData &&
                    !!formData.physical_attribute
                  }
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
              <PhysicalAttributesSection
                formData={formData as CastProfileFormData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="education"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
              <div className="flex items-center">
                <GraduationCap className="mr-2 p-1 text-blue-500" />
                Experience & Education
                <StatusBadge completed={formData.qualification.length > 0} />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
              <SkillsSection
                formData={formData}
                onFormDataChange={handleFormDataChange}
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="skills"
            className="bg-white border border-zinc-200 rounded-2xl shadow-sm"
          >
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
              <div className="flex items-center">
                <ShieldPlus className="mr-2 p-1 text-blue-500" />
                Skills
                <StatusBadge
                  completed={
                    !!formData?.other_skills?.other_skills?.trim() ||
                    (formData?.other_skills?.language_skill?.length ?? 0) > 0 ||
                    Object.keys(formData?.other_skills?.special_skills || {})
                      .length > 0
                  }
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Separator />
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
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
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
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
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
            <AccordionTrigger className="px-5 py-6 text-xl font-semibold text-zinc-900">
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
            <AccordionTrigger className="px-5 hover-bg-red-500 py-6 text-xl font-semibold text-zinc-900">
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
