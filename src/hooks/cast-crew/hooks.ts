import { api, apiClient } from "@/lib/api/client";
import { useEffect, useRef } from "react";

export const getLocation = (job: any) => {
  const role = job?.audition_role?.[0];
  if (!role) return "No location details";
  const parts = [];
  if (role.shooting_city) parts.push(role.shooting_city);
  if (role.shooting_country) parts.push(role.shooting_country);
  return parts.join(", ") || "No location details";
};

// api calls
export const saveProfile = async (profileData: FormData) => {
  // Use the `api` wrapper here, not the raw `apiClient` — the wrapper's
  // `uploadPatch` strips the JSON content-type so axios can compute the
  // correct multipart boundary. `apiClient.uploadPatch` doesn't exist
  // on the raw instance.
  return api.uploadPatch(`/accounts/user-account/`, profileData);
};

export const savePayments = async (paymentData: FormData) => {
  return api.uploadPatch(`/accounts/payment-details/`, paymentData);
};

export const saveVisibility = async (visibility: FormData) => {
  return api.uploadPatch(`/accounts/payment-details/`, visibility);
};

export const fetchJobDetails = async (jobId: string) => {
  return api.getWithParams("/audition-projects/audition-listing/", {
    production: jobId,
  });
};

export function useIntersection(callback: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && callback(),
      { threshold: 0.7 },
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [callback]);

  return ref;
}

