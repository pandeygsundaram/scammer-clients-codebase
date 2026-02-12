import { createApi } from "@reduxjs/toolkit/query/react";
import { apiClientBaseQuery } from "@/shared/lib/api/baseQuery";

export type ApplicationStatusValue =
  | "pending"
  | "shortlisted_1"
  | "shortlisted_2"
  | "audition_scheduled"
  | "negotiation_callback"
  | "selected"
  | "contracted"
  | "rejected"
  | "withdrawn";

export interface ApplicationListingItem {
  id: string;
  applicantName?: string;
  applicant_email?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  applicant_phone?: string;
  applicantPhoto?: string;
  applicant_photo?: string;
  age?: number;
  ageMin?: number;
  ageMax?: number;
  gender?: string;
  location?: string;
  experience?: string;
  status: ApplicationStatusValue | string;
  rating?: number;
  roleName?: string;
  role_name?: string;
  projectTitle?: string;
  project_title?: string;
  appliedDate?: string;
  applied_date?: string;
  lastUpdated?: string;
  last_updated?: string;
  coverLetter?: string;
  cover_letter?: string;
  portfolioLink?: string;
  portfolio_link?: string;
  videoLink?: string;
  video_link?: string;
  resume?: string;
  auditionRoleId?: string;
  audition_role_id?: string;
  agreement_status?: string;
  [key: string]: unknown;
}

export interface ApplicationListingResponse {
  results?: ApplicationListingItem[];
  count?: number;
  next?: string | null;
}

export interface ApplicationListingQueryArgs {
  status: ApplicationStatusValue | string;
  role: string | undefined;
  page?: number;
  // page_size?: number;
}

export interface ProjectRoleOption {
  id: string;
  title: string;
}

export interface ProjectRoleResponse {
  results: ProjectRoleOption[];
  count?: number;
  next?: string | null;
  previous?: string | null;
}

export interface UpdateStatusPayload {
  status: ApplicationStatusValue | string;
}

const APPLICATION_LISTING_BASE = "/audition-projects/application-listing";

export const applicationListingApi = createApi({
  reducerPath: "applicationListingApi",
  baseQuery: apiClientBaseQuery(),
  tagTypes: ["ApplicationListing"],
  endpoints: (build) => ({

    getApplicationListing: build.query<
      ApplicationListingResponse,
      ApplicationListingQueryArgs
    >({
      query: ({ status, page = 1, role }) => {
        const params: Record<string, string | number> = { status, page };

        if (role) {
          params.role = role;
        }

        return {
          url: `${APPLICATION_LISTING_BASE}/`,
          method: "GET",
          params,
        };
      },
      transformResponse: (
        response: ApplicationListingResponse | ApplicationListingItem[],
      ) => {
        if (Array.isArray(response)) {
          return { results: response, count: response.length, next: null };
        }
        return response;
      },
      providesTags: (_result, _err, { status, role }) => [
        { type: "ApplicationListing", id: `${status}-${role ?? "all"}` },
      ],
    }),

    getProjectRoles: build.query<ProjectRoleResponse, string>({
      query: (projectId) => ({
        url: `/audition-projects/role-dropdown/`,
        method: "GET",
        params: { project: projectId },
      }),
    }),

    updateApplicationStatus: build.mutation<
      ApplicationListingItem,
      { id: string; audition_status: ApplicationStatusValue | string }
    >({
      query: ({ id, audition_status }) => ({
        url: `${APPLICATION_LISTING_BASE}/${id}/status/`,
        method: "PATCH",
        body: { audition_status },
      }),
      invalidatesTags: () => [{ type: "ApplicationListing" }],
    }),
  }),
});

export const {
  useGetApplicationListingQuery,
  useGetProjectRolesQuery,
  useUpdateApplicationStatusMutation,
} = applicationListingApi;