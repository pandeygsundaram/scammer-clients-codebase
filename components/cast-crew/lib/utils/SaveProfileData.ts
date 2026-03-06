import { saveProfile } from "@/components/cast-crew/lib/hooks/hooks";
import { transformCastProfileToFormData } from "./formDataTransform.cast";
import { transformCrewProfileToFormData } from "./formDataTransform.crew";

type UserType = "cast" | "crew";

export const handleSubmitProfile = async (
  formData: any,
  userType: UserType,
) => {
  try {
    const submitData =
      userType === "cast"
        ? transformCastProfileToFormData(formData)
        : transformCrewProfileToFormData(formData);
    const response: any = await saveProfile(submitData);
    console.log("API response:", response);

    if (response.status_code === 200) {
      console.log("Profile updated successfully");
      return response;
    } else {
      return { error: "Try again" };
    }
  } catch (error) {
    console.error("Error submitting profile:", error);
  }
};
