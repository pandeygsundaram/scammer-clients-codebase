import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { apiClient } from "@/shared/lib/api/client";

export const auditionApi = createApi({
    reducerPath: "auditionApi",
    baseQuery: fakeBaseQuery(),
    tagTypes: ["Auditions"],
    endpoints: (builder) => ({
        updateDeadline: builder.mutation<any, { auditionId?: string; date: string }>({
            async queryFn({ auditionId, date }) {
                try {
                    const formData = new FormData();
                    formData.append("audition_end_date", date);

                    const res = await apiClient.uploadPatch(
                        `/audition-projects/audition/${auditionId ?? ""}`,
                        formData
                    );

                    return { data: res };
                } catch (error: any) {
                    return { error };
                }
            },
        }),

        deleteAudition: builder.mutation<any, { auditionId: string }>({
            async queryFn({ auditionId }) {
                try {
                    const res = await apiClient.delete(
                        `/audition-projects/all-auditions/${auditionId}/`
                    );
                    return { data: res };
                } catch (error: any) {
                    return { error };
                }
            },
            invalidatesTags: ["Auditions"],
        }),
    }),
});

export const { useUpdateDeadlineMutation, useDeleteAuditionMutation } = auditionApi;