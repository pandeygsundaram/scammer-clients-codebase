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
  body: Record<string, any>;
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
      async queryFn({ page = 1 }) {
        try {
          const url = "/audition-projects/offer-listing/";

          const res = await api.getWithParams(url, { page });

          return { data: res };
        } catch (error: any) {
          return { error };
        }
      },
    }),
    updateOfferStatus: builder.mutation<any, any>({
      async queryFn({ id, formData }) {
        try {
          const res: any = await api.uploadPatch(
            `/audition-projects/offer-listing/${id}/status`,
            formData,
          );
          return { data: res };
        } catch (error: any) {
          return { error };
        }
      },
    }),
  }),
});

export const {
  useGetAuditionsQuery,
  useGetOfferListingsQuery,
  useUpdateOfferStatusMutation,
} = auditionApiCastCrew;
