import { saveProfile } from "@/hooks/cast-crew/hooks";
import { transformCastProfileToFormData } from "./formDataTransform.cast";
import { transformCrewProfileToFormData } from "./formDataTransform.crew";

type UserType = "cast" | "crew";

export const handleSubmitProfile = async (
  formData: any,
  userType: UserType,
) => {
  // No silent catch here — caller needs to know if the save failed so
  // it can show a toast. We let the original error propagate.
  const submitData =
    userType === "cast"
      ? transformCastProfileToFormData(formData)
      : transformCrewProfileToFormData(formData);
  const response: any = await saveProfile(submitData);

  // apiClient's interceptor unwraps to response.data, so this is the
  // backend envelope: { status_code, status, message, data }.
  if (response?.status_code && response.status_code !== 200) {
    throw new Error(response.message || "Profile update failed");
  }
  return response;
};
