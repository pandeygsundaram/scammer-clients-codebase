import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

type AuditionParams = {
  page?: number;
  viewMode: "productions" | "roles";
};

type OfferListingParams = {
  page?: number;
  status?: string;
};

type UpdateOfferStatusPayload = {
  id: string;
  formData: FormData;
};

// Replace useGetAuditionsQuery
export const useGetAuditionsQuery = (params: AuditionParams) => {
  return useQuery({
    queryKey: ["auditions", params],
    queryFn: async () => {
      const url =
        params.viewMode === "roles"
          ? "/audition-projects/audition-role-listing/"
          : "/audition-projects/audition-listing/";
      const res = await api.getWithParams(url, { page: params.page || 1 });
      return res.data;
    },
  });
};

// Replace useGetOfferListingsQuery
export const useGetOfferListingsQuery = (params: any) => {
  return useQuery({
    queryKey: ["offerListings", params],
    queryFn: async () => {
      const url =
        params?.status === "roles"
          ? "/audition-projects/audition-role-listing/"
          : "/audition-projects/audition-listing/";
      const res = await api.getWithParams(url, { page: params?.page || 1 });
      return res.data;
    },
  });
};

