import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiClient } from "@/shared/lib/api/client";

type AuditionParams = {
    page?: number;
    viewMode: "productions" | "roles";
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

    }),
});

export const { useGetAuditionsQuery } = auditionApiCastCrew;