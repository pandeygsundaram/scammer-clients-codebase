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
    console.log("Transformed form data for submission:", submitData);
    const response: any = await saveProfile(submitData);
    console.log("response:", response);

    if (response.ok) {
      console.log("Profile submitted successfully");
      return response;
    } else {
      return { error: "Try again" };
    }
  } catch (error) {
    console.error("Error submitting profile:", error);
  }
};
