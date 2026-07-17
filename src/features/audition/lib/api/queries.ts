import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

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

export interface TalentQueryParams {
  page: number;
  search?: string;
  user_type?: string;
  department?: string;
  subdepartment?: string;
}

// --- Talent Database Queries ---

export const useGetTalentsQuery = (params: TalentQueryParams) => {
  return useQuery({
    queryKey: ["talents", params],
    queryFn: async () => {
      const res = await api.getWithParams("/audition-projects/talent-database/", params);
      return res as any;
    },
  });
};

// --- Accounts / Department Queries ---

export interface UserListItem {
  id: string;
  email?: string | null;
  full_name?: string | null;
  name?: string | null;
  image?: string | null;
  sub_department?: string | null;
}

export interface DepartmentSubDepartment {
  id: string;
  name: string;
  description?: string;
  is_other?: boolean;
}

export interface DepartmentListItem {
  id: string;
  name: string;
  description?: string;
  is_active?: boolean;
  order?: number;
  sub_departments: DepartmentSubDepartment[];
}

export const useGetUserListQuery = (params?: { department?: string }) => {
  return useQuery({
    queryKey: ["user-list", params],
    queryFn: async () => {
      const res = await api.getWithParams("/accounts/user-list/", params?.department ? { department: params.department } : {});
      return res as any;
    },
  });
};

export const useGetDepartmentListQuery = () => {
  return useQuery({
    queryKey: ["department-list"],
    queryFn: async () => {
      const res = await api.getWithParams("/department-list", { paginate: false });
      return res as any;
    },
  });
};

export const useGetTalentByUserIdQuery = (userId: string) => {
  return useQuery({
    queryKey: ["talent", userId],
    queryFn: async () => {
      const res = await api.getWithParams("/audition-projects/talent-database/", { user: userId });
      return res as any;
    },
    enabled: !!userId,
  });
};

// --- Application Listing Queries ---

const APPLICATION_LISTING_BASE = "/audition-projects/application-listing";

export const useGetApplicationListingQuery = (params: { status: string; page?: number; role?: string }) => {
  return useQuery({
    queryKey: ["application-listing", params],
    queryFn: async () => {
      const { status, page = 1, role } = params;
      const queryParams: any = { status, page };
      if (role) queryParams.role = role;
      
      const res: any = await api.getWithParams(`${APPLICATION_LISTING_BASE}/`, queryParams);
      
      if (Array.isArray(res)) {
        return { results: res, count: res.length, next: null };
      }
      return res as any;
    },
  });
};

export const useGetProjectRolesQuery = (projectId: string) => {
  return useQuery({
    queryKey: ["project-roles", projectId],
    queryFn: async () => {
      const res = await api.getWithParams(`/audition-projects/role-dropdown/`, { project: projectId });
      return res as any;
    },
    enabled: !!projectId,
  });
};

export const useUpdateApplicationStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, application_status }: { id: string; application_status: ApplicationStatusValue | string }) => {
      const res = await api.patch(`${APPLICATION_LISTING_BASE}/${id}/status/`, { application_status });
      return res as any;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["application-listing"] });
    },
  });
};

// --- Audition Actions ---

export const useUpdateDeadlineMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ auditionId, date }: { auditionId?: string; date: string }) => {
      const formData = new FormData();
      formData.append("audition_end_date", date);
      const res = await api.uploadPatch(`/audition-projects/audition/${auditionId ?? ""}/`, formData);
      return res as any;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditions"] });
    },
  });
};

export const useDeleteAuditionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ auditionId }: { auditionId: string }) => {
      const res = await api.delete(`/audition-projects/all-auditions/${auditionId}/`);
      return res as any;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditions"] });
    },
  });
};
