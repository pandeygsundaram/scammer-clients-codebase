import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiClient } from "@/shared/lib/api/client";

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

                    const res = await apiClient.getWithParams(url, { page });

                    return { data: res };
                } catch (error: any) {
                    return { error };
                }
            },
        }),

        // 🔥 GET: Interested In You
        getOfferListings: builder.query<any, OfferListingParams>({
            keepUnusedDataFor: 0,
            async queryFn({ page = 1, status }) {
                try {
                    const res = await apiClient.getWithParams(
                        "/audition-projects/offer-listing/",
                        { page, status },
                    );
                    return { data: res };
                } catch (error: any) {
                    return { error };
                }
            },
        }),

        // 🔥 PATCH: Update Offer Status (counter offer / accept / reject)
        updateOfferStatus: builder.mutation<any, UpdateOfferStatusPayload>({
            async queryFn({ id, formData }) {
                try {
                    const res = await apiClient.patch(
                        `/audition-projects/offer-listing/${id}/status/`,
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

export const { useGetAuditionsQuery,
    useGetOfferListingsQuery,
    useUpdateOfferStatusMutation, } = auditionApiCastCrew;
