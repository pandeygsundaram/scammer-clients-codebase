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

  // Skills chip selections (the "Acting Techniques & Skills" picker —
  // technical/camera skills for crew). Sent as a single JSON-stringified
  // blob since the BE deserialises this field with `json.loads(...)`,
  // matching the cast transform. The Level picker is hidden here, so the
  // empty `experience` key is stripped before stringifying.
  if (
    formData.experience?.acting_level &&
    formData.experience.acting_level.length > 0
  ) {
    const sanitised = formData.experience.acting_level
      .filter((item: any) => !!item?.name)
      .map((item: any) => {
        const exp = (item?.experience ?? "").toString().trim();
        return exp ? { name: item.name, experience: exp } : { name: item.name };
      });
    data.append("experience_level[acting_level]", JSON.stringify(sanitised));
  }

  // Software experience (UUIDs picked from the software-requirements
  // master list).
  if (formData.software_experience?.length) {
    formData.software_experience.forEach((id: any, i: number) => {
      if (id) {
        data.append(`other_skills[software_experience][${i}]`, String(id));
      }
    });
  }

  // Free-text "other software" the talent typed that isn't in the list.
  if (formData.other_software !== undefined) {
    data.append("other_skills[other_software]", formData.other_software ?? "");
  }

  // Equipments (UUIDs picked from the equipment-list master list).
  if (formData.equipments?.length) {
    formData.equipments.forEach((id: any, i: number) => {
      if (id) {
        data.append(`equipments[equipments][${i}]`, String(id));
      }
    });
  }

  // Free-text "other equipment" the talent typed that isn't in the list.
  if (formData.other_equipments !== undefined) {
    data.append("equipments[other_equipments]", formData.other_equipments ?? "");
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
