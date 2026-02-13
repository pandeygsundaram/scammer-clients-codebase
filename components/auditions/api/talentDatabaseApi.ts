// shared/store/services/talentApi.ts
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { api, apiClient } from "@/shared/lib/api/client";

export interface TalentQueryParams {
    page: number;
    search?: string;
    user_type?: string;
    department?: string;
    subdepartment?: string;
}

export const talentApi = createApi({
    reducerPath: "talentApi",
    baseQuery: fakeBaseQuery(),
    endpoints: (builder) => ({
        getTalents: builder.query<any, TalentQueryParams>({
            async queryFn(params) {
                try {
                    const res = await apiClient.getWithParams(
                        "/audition-projects/talent-database/",
                        params,
                    );

                    return { data: res };
                } catch (error: any) {
                    return {
                        error: {
                            status: error.status || 500,
                            data: error.data || error.message,
                        },
                    };
                }
            },
        }),
        getTalentByUserId: builder.query<any, { user: string }>({
            async queryFn({ user }) {
                try {
                    const res = await api.getWithParams(
                        "/audition-projects/talent-database/",
                        { user },
                    );
                    return { data: res };
                } catch (error: any) {
                    return {
                        error: {
                            status: error.status || 500,
                            data: error.data || error.message,
                        },
                    };
                }
            },
        }),
    }),
});

export const { useGetTalentsQuery, useGetTalentByUserIdQuery } = talentApi;
