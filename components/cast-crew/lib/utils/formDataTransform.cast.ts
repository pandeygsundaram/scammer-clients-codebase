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

  // Images (only append if files exist)
  if (formData.images && formData.images.length > 0) {
    formData.images.forEach((img, i) => {
      if (img) {
        data.append(`images[${i}]`, img);
      }
    });
  }

  // Experience level (acting_level array)
  if (
    formData.experience_level?.acting_level &&
    formData.experience_level.acting_level.length > 0
  ) {
    data.append(
      "experience_level[acting_level]",
      JSON.stringify(formData.experience_level.acting_level),
    );
  }

  return data;
}
