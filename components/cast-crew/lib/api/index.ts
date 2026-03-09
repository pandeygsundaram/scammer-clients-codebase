import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { api, apiClient } from "@/shared/lib/api/client";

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
  formData: FormData; // for file upload support
};

export const auditionApiCastCrew = createApi({
  reducerPath: "auditionApiCastCrew",
  baseQuery: fakeBaseQuery(),
  endpoints: (builder) => ({
    getAuditions: builder.query<any, AuditionParams>({
      keepUnusedDataFor: 0,
      async queryFn({ page = 1, viewMode }) {
        try {
          const url =
            viewMode === "roles"
              ? "/audition-projects/audition-role-listing/"
              : "/audition-projects/audition-listing/";

          const res = await api.getWithParams(url, { page });

          return { data: res };
        } catch (error: any) {
          return { error };
        }
      },
    }),
    getOfferListings: builder.query<any, any>({
      keepUnusedDataFor: 0,
      async queryFn({ page = 1, status = "all" }) {
        try {
          const url =
            status === "roles"
              ? "/audition-projects/audition-role-listing/"
              : "/audition-projects/audition-listing/";

          const res = await api.getWithParams(url, { page });

          return { data: res };
        } catch (error: any) {
          return { error };
        }
      },
    }),
  }),
});

export const { useGetAuditionsQuery, useGetOfferListingsQuery } =
  auditionApiCastCrew;
