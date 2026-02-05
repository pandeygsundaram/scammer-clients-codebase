import { api } from "@/shared/lib/api/client";

export const getLocation = (job: any) => {
  const role = job?.audition_role?.[0];
  if (!role) return "Location TBD";
  const parts = [];
  if (role.shooting_city) parts.push(role.shooting_city);
  if (role.shooting_country) parts.push(role.shooting_country);
  return parts.join(", ") || "Location TBD";
};


// api calls
export const saveProfile = async (profileData: FormData) => {
  return api.uploadPatch(`/accounts/user-account/`, profileData);
};

export const savePayments = async (paymentData: FormData) => {
  return api.uploadPatch(`/accounts/payment-details/`, paymentData);
};

export const saveVisibility = async (visibility: FormData) => {
  return api.uploadPatch(`/accounts/payment-details/`, visibility)
}

export const fetchJobDetails = async (jobId: string) => {
  return api.getWithParams(
    "/audition-projects/audition-listing/",
    {
      production: jobId,
    },
  );
}
