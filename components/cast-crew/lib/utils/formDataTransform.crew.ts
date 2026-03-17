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
  if (formData.experience?.experience_level) {
    data.append(
      "experience_level[experience_level]",
      formData.experience.experience_level,
    );
  }

  if (
    formData.experience?.total_experience !== null &&
    formData.experience?.total_experience !== undefined
  ) {
    data.append(
      "experience_level[total_experience]",
      String(formData.experience.total_experience),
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

  // License
  if (formData.certification?.license) {
    data.append("certification[license]", formData.certification.license);
  }

  return data;
}
