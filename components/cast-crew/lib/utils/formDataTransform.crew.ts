// utils/formDataTransform.crew.ts
import type { CrewProfileFormData } from "../types/crewProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

export function transformCrewProfileToFormData(
    formData: CrewProfileFormData
): FormData {
    const data = transformBaseProfileToFormData(formData, "crew");

    data.append(
        "experience_level[experience_level]",
        formData.experience_level.experience_level
    );
    data.append(
        "experience_level[total_experience]",
        String(formData.experience_level.total_experience)
    );

    formData.software_experience.forEach((id: any, i: unknown) => {
        data.append(`other_skills[software_experience][${i}]`, id);
    });

    formData.equipments.forEach((id: any, i: any) => {
        data.append(`equipments[equipments][${i}]`, id);
    });

    data.append(
        "certification[certification]",
        JSON.stringify(formData.certification.certification)
    );

    // Documents
    formData.documents.forEach((img, i) => {
        data.append(`documents[${i}]`, img);
    });

    data.append("certification[passport]", formData.certification.passport);
    data.append("certification[license]", formData.certification.license);

    return data;
}
