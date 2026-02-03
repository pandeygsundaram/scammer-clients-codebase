// utils/formDataTransform.crew.ts
import type { CrewProfileFormData } from "../types/crewProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

export function transformCrewProfileToFormData(
    formData: CrewProfileFormData
): FormData {
    const data = transformBaseProfileToFormData(formData);

    // User
    data.append("user_type", "cast");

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

    // Documents: backend expects each item as { name, file }
    formData.documents.forEach((doc, i) => {
        data.append(`documents[${i}][name]`, doc.name);
        if (doc.file instanceof File) {
            data.append(`documents[${i}][file]`, doc.file);
        }
    });

    data.append("certification[passport]", formData.certification.passport);
    data.append("certification[license]", formData.certification.license);

    return data;
}
