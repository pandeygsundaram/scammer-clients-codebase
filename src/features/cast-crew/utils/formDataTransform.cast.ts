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

  // Certifications & Awards — BE wraps this in the structured
  // `certification` object. The inner `certification` field is typed
  // `Certification{x-nullable: true}` (arbitrary JSON Object), so the
  // deserializer does `json.loads(value)` on it — same as
  // `experience_level[acting_level]`. Raw text like "IIT Awards, IISc"
  // 500s with "Expecting value: line 1 column 1 (char 0)" because
  // "IIT" isn't a valid JSON token. We JSON-encode the value so it
  // arrives as a parseable JSON string literal.
  //
  // Also skip empty/undefined entirely — sending `""` would trigger
  // the same json.loads("") error.
  if (formData.certification) {
    data.append(
      "certification[certification]",
      JSON.stringify(formData.certification),
    );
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

  // Experience level (acting_level array). The backend deserialises
  // this field with `json.loads(...)`, so we send the whole array as a
  // single JSON-stringified blob — NOT indexed bracket fields (those
  // would parse as a Python list on arrival and the `json.loads(list)`
  // call would 500 with "the JSON object must be str, bytes or
  // bytearray, not list").
  //
  // Items whose `experience` is an empty string come from sections with
  // the Level picker hidden (Acting Techniques & Skills) — we strip
  // that key before stringifying so the API only receives what the
  // section actually captured.
  if (
    formData.experience?.acting_level &&
    formData.experience.acting_level.length > 0
  ) {
    const sanitised = formData.experience.acting_level
      .filter((item: any) => !!item?.name)
      .map((item: any) => {
        const exp = (item?.experience ?? "").toString().trim();
        return exp
          ? { name: item.name, experience: exp }
          : { name: item.name };
      });
    data.append(
      "experience_level[acting_level]",
      JSON.stringify(sanitised),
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
