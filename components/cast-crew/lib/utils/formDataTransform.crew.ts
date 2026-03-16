// utils/formDataTransform.crew.ts
import type { CrewProfileFormData } from "../types/crewProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

export function transformCrewProfileToFormData(
  formData: CrewProfileFormData,
): FormData {
  const data = transformBaseProfileToFormData(formData);

  // User type (required)
  data.append("user_type", "crew");

  // Experience level
  if (formData.crew_experiences?.experience_level) {
    data.append(
      "experience_level[experience_level]",
      formData.crew_experiences.experience_level,
    );
  }

  if (
    formData.crew_experiences?.total_experience !== null &&
    formData.crew_experiences?.total_experience !== undefined
  ) {
    data.append(
      "experience_level[total_experience]",
      String(formData.crew_experiences.total_experience),
    );
  }

  // Software experience
  if (formData.software_experience?.length) {
    formData.software_experience.forEach((id: any, i: number) => {
      if (id) {
        data.append(`other_skills[software_experience][${i}]`, String(id));
      }
    });
  }

  // Equipments
  if (formData.equipments?.length) {
    formData.equipments.forEach((id: any, i: number) => {
      if (id) {
        data.append(`equipments[equipments][${i}]`, String(id));
      }
    });
  }

  // Certification list
  if (
    formData.certification?.certification &&
    formData.certification.certification.length > 0
  ) {
    data.append(
      "certification[certification]",
      JSON.stringify(formData.certification.certification),
    );
  }

  // Images (only append if files exist)
  // const newImages = formData.gallery?.filter((img) => img.raw instanceof File);

  // newImages?.forEach((img, index) => {
  //   data.append(`images[${index}]`, img.raw);
  // });

  // Passport / License
  if (formData.certification?.passport) {
    data.append("certification[passport]", formData.certification.passport);
  }

  if (formData.certification?.license) {
    data.append("certification[license]", formData.certification.license);
  }

  return data;
}
