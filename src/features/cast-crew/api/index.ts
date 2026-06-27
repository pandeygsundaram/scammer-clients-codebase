import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

type AuditionParams = {
  page?: number;
  viewMode: "productions" | "roles";
  search?: string;
  gender?: string;
  age?: string;
  ordering?: string;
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
      const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

      const queryParams: any = { page: params.page || 1 };
      if (params.search) queryParams.search = params.search;
      // Only send gender if it's a valid UUID (not a plain string like "male"/"female")
      if (params.gender && params.gender !== "any" && isUuid(params.gender)) queryParams.gender = params.gender;
      if (params.age && params.age !== "any") queryParams.age = params.age;
      if (params.ordering) queryParams.ordering = params.ordering;

      const res = await api.getWithParams(url, queryParams);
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

