import { createApi } from "@reduxjs/toolkit/query/react";
import { apiClientBaseQuery } from "@/shared/lib/api/baseQuery";

/* -------------------- TYPES -------------------- */

export interface TalentItem {
    id: string;
    full_name?: string;
    email?: string | null;
    mobile?: string | null;
    gender?: string;
    dob?: string;
    department?: {
        id: string;
        name: string;
    };
    sub_department?: {
        id: string;
        name: string;
    };
    profile_photo?: string | null;
    skills?: string[];
    experience?: string;
    location?: string;
    is_contacted?: boolean;
    [key: string]: unknown;
}

export interface TalentDatabaseResponse {
    results?: TalentItem[];
    count?: number;
    next?: string | null;
    previous?: string | null;
}

export interface TalentDatabaseQueryArgs {
    user_type?: "cast" | "crew";
    user?: string;
    department?: string;
    subdepartment?: string;
    search?: string;
    page?: number;
    page_size?: number;
}

/* -------------------- API -------------------- */

const TALENT_DATABASE_BASE = "/audition-projects/talent-database";

export const talentDatabaseApi = createApi({
    reducerPath: "talentDatabaseApi",
    baseQuery: apiClientBaseQuery(),
    tagTypes: ["TalentDatabase"],
    endpoints: (build) => ({

        getTalentDatabase: build.query<
            TalentDatabaseResponse,
            TalentDatabaseQueryArgs
        >({
            query: ({
                user_type,
                user,
                department,
                subdepartment,
                search,
                page = 1,
                page_size = 20,
            }) => {
                const params: Record<string, string | number> = {
                    page,
                    page_size,
                };

                if (user_type) params.user_type = user_type;
                if (user) params.user = user;
                if (department) params.department = department;
                if (subdepartment) params.subdepartment = subdepartment;
                if (search) params.search = search;

                return {
                    url: `${TALENT_DATABASE_BASE}/`,
                    method: "GET",
                    params,
                };
            },

            transformResponse: (response: TalentDatabaseResponse | TalentItem[]) => {
                if (Array.isArray(response)) {
                    return { results: response, count: response.length, next: null };
                }
                return response;
            },

            // 🔥 Infinite scroll support
            serializeQueryArgs: ({ endpointName, queryArgs }) => {
                const { page, ...rest } = queryArgs;
                return endpointName + JSON.stringify(rest);
            },

            merge: (currentCache, newItems, { arg }) => {
                if (arg?.page === 1 || !currentCache?.results) {
                    return newItems;
                }

                currentCache.results!.push(...(newItems.results ?? []));
                currentCache.count = newItems.count;
                currentCache.next = newItems.next;
            },

            forceRefetch({ currentArg, previousArg }) {
                return JSON.stringify(currentArg) !== JSON.stringify(previousArg);
            },

            providesTags: (_res, _err, args) => [
                {
                    type: "TalentDatabase",
                    id: `${args.user_type}-${args.department}-${args.subdepartment}-${args.search ?? "all"}`,
                },
            ],
        }),
    }),
});

export const { useGetTalentDatabaseQuery } = talentDatabaseApi;
