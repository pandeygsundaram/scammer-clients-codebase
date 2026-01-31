// utils/formDataTransform.cast.ts
import type { CastProfileFormData } from "../types/castProfile";
import { transformBaseProfileToFormData } from "./formDataTransform.base";

export function transformCastProfileToFormData(
    formData: CastProfileFormData
): FormData {
    const data = transformBaseProfileToFormData(formData);


    // User
    data.append("user_type", "cast");
    data.append("playing_age_min", formData.playing_age_min.toString());
    data.append("playing_age_max", formData.playing_age_max.toString());
    data.append("ethnicity", formData.ethnicity);

    Object.entries(formData.physical_attribute).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            data.append(`physical_attribute[${key}]`, String(value));
        }
    });

    // Images
    formData.images.forEach((img, i) => {
        data.append(`images[${i}]`, img);
    });

    data.append(
        "experience_level[acting_level]",
        JSON.stringify(formData.experience_level.acting_level)
    );

    return data;
}
