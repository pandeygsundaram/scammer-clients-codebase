// // utils/formDataTransform.cast.ts
// import type { CastProfileFormData } from "../types/castProfile";
// import { transformBaseProfileToFormData } from "./formDataTransform.base";

// export function transformCastProfileToFormData(
//     formData: CastProfileFormData
// ): FormData {
//     const data = transformBaseProfileToFormData(formData);

//     // User
//     data.append("user_type", "cast");
//     data.append("playing_age_min", formData.playing_age_min.toString());
//     data.append("playing_age_max", formData.playing_age_max.toString());
//     data.append("ethnicity", formData.ethnicity);

//     Object.entries(formData.physical_attribute).forEach(([key, value]) => {
//         if (value !== undefined && value !== null) {
//             data.append(`physical_attribute[${key}]`, String(value));
//         }
//     });

//     // Images
//     formData.images.forEach((img, i) => {
//         data.append(`images[${i}]`, img);
//     });

//     data.append(
//         "experience_level[acting_level]",
//         JSON.stringify(formData.experience_level.acting_level)
//     );

//     return data;
// }

// utils/formDataTransform.cast.ts
import type { CastProfileFormData } from "../types/castProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

export function transformCastProfileToFormData(
  formData: CastProfileFormData,
): FormData {
  const data = transformBaseProfileToFormData(formData);

  // User type
  data.append("user_type", "cast"); // always required

  // Playing age & ethnicity
  if (
    formData.playing_age_min !== null &&
    formData.playing_age_min !== undefined
  ) {
    data.append("playing_age_min", String(formData.playing_age_min));
  }

  if (
    formData.playing_age_max !== null &&
    formData.playing_age_max !== undefined
  ) {
    data.append("playing_age_max", String(formData.playing_age_max));
  }

  if (formData.ethnicity) {
    data.append("ethnicity", formData.ethnicity);
  }

  // Physical attributes (skip empty strings / null / undefined)
  Object.entries(formData.physical_attribute || {}).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null
      // &&
      // !(typeof value === "string" && value.trim() === "")
    ) {
      data.append(`physical_attribute[${key}]`, String(value));
    }
  });

  // Experience level (acting_level array)
  if (
    formData.experience?.acting_level &&
    formData.experience.acting_level.length > 0
  ) {
    data.append(
      "experience_level[acting_level]",
      JSON.stringify(formData.experience.acting_level),
    );
  }

  if (formData.experience?.experience_level)
    data.append(
      "experience_level[experience_level]",
      formData.experience.experience_level,
    );

  if (formData.experience?.total_experience)
    data.append(
      "experience_level[total_experience]",
      String(formData.experience.total_experience),
    );

  return data;
}
