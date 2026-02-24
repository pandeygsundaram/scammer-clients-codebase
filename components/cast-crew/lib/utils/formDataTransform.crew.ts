// // utils/formDataTransform.crew.ts
// import type { CrewProfileFormData } from "../types/crewProfile";
// import { transformBaseProfileToFormData } from "./formDataTransform.base";

// export function transformCrewProfileToFormData(
//     formData: CrewProfileFormData
// ): FormData {
//     const data = transformBaseProfileToFormData(formData);

//     // User
//     data.append("user_type", "crew");
//     data.append(
//         "experience_level[experience_level]",
//         formData.experience_level.experience_level
//     );
//     data.append(
//         "experience_level[total_experience]",
//         String(formData.experience_level.total_experience)
//     );

//     formData.software_experience.forEach((id: any, i: unknown) => {
//         data.append(`other_skills[software_experience][${i}]`, id);
//     });

//     formData.equipments.forEach((id: any, i: any) => {
//         data.append(`equipments[equipments][${i}]`, id);
//     });

//     data.append(
//         "certification[certification]",
//         JSON.stringify(formData.certification.certification)
//     );

//     // Documents: backend expects each item as { name, file }
//     formData.documents.forEach((doc, i) => {
//         data.append(`documents[${i}][name]`, doc.name);
//         if (doc.file instanceof File) {
//             data.append(`documents[${i}][file]`, doc.file);
//         }
//     });

//     data.append("certification[passport]", formData.certification.passport);
//     data.append("certification[license]", formData.certification.license);

//     return data;
// }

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
  if (formData.experience_level?.experience_level) {
    data.append(
      "experience_level[experience_level]",
      formData.experience_level.experience_level,
    );
  }

  if (
    formData.experience_level?.total_experience !== null &&
    formData.experience_level?.total_experience !== undefined
  ) {
    data.append(
      "experience_level[total_experience]",
      String(formData.experience_level.total_experience),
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

  // Documents: backend expects each item as { name, file }
  if (formData.documents?.length) {
    formData.documents.forEach((doc, i) => {
      if (doc?.name) {
        data.append(`documents[${i}][name]`, doc.name);
      }
      if (doc?.file instanceof File) {
        data.append(`documents[${i}][file]`, doc.file);
      }
    });
  }

  // Passport / License
  if (formData.certification?.passport) {
    data.append("certification[passport]", formData.certification.passport);
  }

  if (formData.certification?.license) {
    data.append("certification[license]", formData.certification.license);
  }

  return data;
}
