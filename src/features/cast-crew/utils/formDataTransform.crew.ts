// utils/formDataTransform.crew.ts
import type { CrewProfileFormData } from "../types/crewProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

// Per-item proficiency the BE now expects on each software / equipment
// entry. There's no per-item level control in the UI yet, so every entry
// is sent at this baseline. Change here once the picker captures a level.
const DEFAULT_EXPERTISE_LEVEL = "Basic";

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

  // Skills chip selections (the "Acting Techniques & Skills" picker -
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

  // Software experience - sent as a single JSON array of
  // { id, expertise_level } objects (the BE json.loads this field). We emit
  // the key whenever it's part of the payload, even when empty, so clearing
  // every selection sends `[]` and the BE wipes them. (The old indexed
  // bracket form couldn't express the per-item level or an explicit clear.)
  const softwareExperience = (formData as any).software_experience;
  if (softwareExperience !== undefined && softwareExperience !== null) {
    const softwarePayload = (softwareExperience as any[])
      .filter((item: any) => !!item?.id)
      .map((item: any) => ({
        id: String(item.id),
        expertise_level: item.expertise_level || DEFAULT_EXPERTISE_LEVEL,
      }));
    data.append(
      "other_skills[software_experience]",
      JSON.stringify(softwarePayload),
    );
  }

  // Free-text "other software" the talent typed that isn't in the list.
  if (formData.other_software !== undefined) {
    data.append("other_skills[other_software]", formData.other_software ?? "");
  }

  // Leveled lists for the Special Technical Skills & Talents card. Sent as
  // JSON blobs (BE json.loads them), emitted even when empty so clearing all
  // sends `[]`. Key Skills & Competencies rides on experience.acting_level
  // above; these two are their own fields on the skills record.
  const certifications = (formData as any).certifications;
  if (certifications !== undefined && certifications !== null) {
    data.append(
      "other_skills[certifications]",
      JSON.stringify(
        (certifications as any[]).filter((c: any) => !!c?.name),
      ),
    );
  }
  const otherTechnical = (formData as any).other_technical_skills;
  if (otherTechnical !== undefined && otherTechnical !== null) {
    data.append(
      "other_skills[other_technical_skills]",
      JSON.stringify((otherTechnical as any[]).filter((c: any) => !!c?.name)),
    );
  }

  // Equipments - same JSON `[{ id, expertise_level }]` shape as software
  // above, emitted even when empty so a full clear sends `[]`.
  const equipments = (formData as any).equipments;
  if (equipments !== undefined && equipments !== null) {
    const equipmentPayload = (equipments as any[])
      .filter((item: any) => !!item?.id)
      .map((item: any) => ({
        id: String(item.id),
        expertise_level: item.expertise_level || DEFAULT_EXPERTISE_LEVEL,
      }));
    data.append("equipments[equipments]", JSON.stringify(equipmentPayload));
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
