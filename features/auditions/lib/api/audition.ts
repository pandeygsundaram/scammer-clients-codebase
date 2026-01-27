import { api } from "@/shared/lib/api/client";

export interface CreateAuditionPayload {
  title: string;
  project_id: string;
  role: string;
  location: string;
  budget: number;
  deadline: string;
  status: "active" | "draft" | "paused" | "closed";
  description?: string;
  requirements?: string;
}

export interface AuditionResponse {
  id: string;
  title: string;
  project_id: string;
  role: string;
  location: string;
  budget: number;
  deadline: string;
  status: "active" | "draft" | "paused" | "closed";
  priority: "high" | "medium" | "low";
  applications: number;
  views: number;
  created_at: string;
  updated_at: string;
  description?: string;
  requirements?: string;
  casting_director?: string;
}

export interface AuditionFilters {
  status?: string;
  search?: string;
  sort?: string;
}

export interface StatisticsResponse {
  total: number;
  active: number;
  draft: number;
  paused: number;
  closed: number;
  total_applications: number;
  avg_conversion: number;
}

// Project-related interfaces
export interface CreateProjectPayload {
  title: string;
  description?: string;
  producer_name?: string;
  budget?: number;
  production_status?: string;
}

export interface ProjectResponse extends CreateProjectPayload {
  id: string;
  created_at: string;
  updated_at: string;
}

// Application-related interfaces
export interface ApplicationResponse {
  id: string;
  audition_id: string;
  applicant_name: string;
  applicant_email: string;
  status: string;
  submitted_at: string;
  resume_url?: string;
  portfolio_url?: string;
  notes?: string;
}

export interface UpdateApplicationStatusPayload {
  status: string;
}

export interface InterviewPayload {
  application_id: string;
  interview_date: string;
  interview_time: string;
  interview_type: string;
  notes?: string;
}

export interface InterviewResponse extends InterviewPayload {
  id: string;
  created_at: string;
}

// Metrics and Statistics interfaces
export interface ProjectMetricsResponse {
  total_auditions: number;
  active_auditions: number;
  total_applications: number;
  shortlisted: number;
}

export interface RoleMetricsResponse {
  role_name: string;
  total_applications: number;
  shortlisted: number;
  rejected: number;
  interviews_scheduled: number;
}

// Comments interface
export interface CommentPayload {
  content: string;
}

export interface CommentResponse extends CommentPayload {
  id: string;
  audition_id: string;
  created_by: string;
  created_at: string;
}

// ============ PROJECT SETUP API FUNCTIONS ============

export interface ProjectSetupPayload {
  movie: string;
  project_name: string;
  project_type: string;
  description: string;
  status: string;
  category?: string[];
  film_industry?: string[];
  language?: string[];
  image?: File;
}

export const projectSetupService = {
  // Load project types
  loadProjectTypes: async () => {
    return api.get("/audition-projects/project-type/");
  },

  // Load genres/categories based on project type
  loadGenres: async (projectType: string, paginate: boolean = false) => {
    return api.getWithParams("/audition-projects/audition-category/", {
      project_type: projectType,
      paginate,
    });
  },

  // Load industries
  loadIndustries: async (paginate: boolean = false) => {
    return api.getWithParams("/audition-projects/film-industry/", {
      paginate,
    });
  },

  // Load languages
  loadLanguages: async (paginate: boolean = false) => {
    return api.getWithParams("/hoarding/language-list/", {
      paginate,
    });
  },

  // Save project setup
  saveProject: async (formData: FormData) => {
    return api.uploadFile("/audition-projects/project-setup/", formData);
  },
};

// ============ AUDITION SERVICE ============

export const auditionService = {
  // Get all auditions with filters
  getAuditions: async (filters?: AuditionFilters) => {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== "all") {
      params.append("status", filters.status);
    }
    if (filters?.search) {
      params.append("search", filters.search);
    }
    if (filters?.sort) {
      params.append("ordering", filters.sort);
    }

    const url = `/auditions/${params.toString() ? "?" + params.toString() : ""}`;
    return api.get<{ results: AuditionResponse[]; count: number }>(url);
  },

  // Get single audition
  getAuditionById: async (id: string) => {
    return api.get<AuditionResponse>(`/auditions/${id}/`);
  },

  // Create audition
  createAudition: async (data: CreateAuditionPayload) => {
    return api.post<AuditionResponse>("/auditions/", data);
  },

  // Update audition
  updateAudition: async (id: string, data: Partial<CreateAuditionPayload>) => {
    return api.put<AuditionResponse>(`/auditions/${id}/`, data);
  },

  // Delete audition
  deleteAudition: async (id: string) => {
    return api.delete<void>(`/auditions/${id}/`);
  },

  // Update audition status
  updateAuditionStatus: async (id: string, status: string) => {
    return api.patch<AuditionResponse>(`/auditions/${id}/`, {
      status,
    });
  },

  // Duplicate audition
  duplicateAudition: async (id: string) => {
    return api.post<AuditionResponse>(`/auditions/${id}/duplicate/`, {});
  },

  // Get statistics
  getStatistics: async () => {
    return api.get<StatisticsResponse>("/auditions/statistics/");
  },

  // Create project
  createProject: async (data: CreateProjectPayload) => {
    return api.post<ProjectResponse>("/projects/", data);
  },

  // Get project by ID
  getProjectById: async (id: string) => {
    return api.get<ProjectResponse>(`/projects/${id}/`);
  },

  // Get all projects
  getProjects: async (pagination?: { limit?: number; offset?: number }) => {
    const params = new URLSearchParams();
    if (pagination?.limit) params.append("limit", pagination.limit.toString());
    if (pagination?.offset)
      params.append("offset", pagination.offset.toString());

    const url = `/projects/${params.toString() ? "?" + params.toString() : ""}`;
    return api.get<{ results: ProjectResponse[]; count: number }>(url);
  },

  // Update project
  updateProject: async (id: string, data: Partial<CreateProjectPayload>) => {
    return api.put<ProjectResponse>(`/projects/${id}/`, data);
  },

  // Delete project
  deleteProject: async (id: string) => {
    return api.delete<void>(`/projects/${id}/`);
  },

  // Get applications for audition
  getApplications: async (
    auditionId: string,
    pagination?: { limit?: number; offset?: number },
  ) => {
    const params = new URLSearchParams();
    if (pagination?.limit) params.append("limit", pagination.limit.toString());
    if (pagination?.offset)
      params.append("offset", pagination.offset.toString());

    const url = `/auditions/${auditionId}/applications/${params.toString() ? "?" + params.toString() : ""}`;
    return api.get<{ results: ApplicationResponse[]; count: number }>(url);
  },

  // Get application by ID
  getApplicationById: async (applicationId: string) => {
    return api.get<ApplicationResponse>(`/applications/${applicationId}/`);
  },

  // Update application status
  updateApplicationStatus: async (applicationId: string, status: string) => {
    return api.patch<ApplicationResponse>(`/applications/${applicationId}/`, {
      status,
    });
  },

  // Shortlist application
  shortlistApplication: async (applicationId: string) => {
    return api.patch<ApplicationResponse>(`/applications/${applicationId}/`, {
      status: "shortlisted",
    });
  },

  // Reject application
  rejectApplication: async (applicationId: string) => {
    return api.patch<ApplicationResponse>(`/applications/${applicationId}/`, {
      status: "rejected",
    });
  },

  // Bulk update applications
  bulkUpdateApplications: async (applicationIds: string[], status: string) => {
    return api.post<{ updated_count: number }>("/applications/bulk-update/", {
      ids: applicationIds,
      status,
    });
  },

  // Schedule interview
  scheduleInterview: async (data: InterviewPayload) => {
    return api.post<InterviewResponse>("/interviews/", data);
  },

  // Get project metrics
  getProjectMetrics: async (projectId: string) => {
    return api.get<ProjectMetricsResponse>(`/projects/${projectId}/metrics/`);
  },

  // Get role metrics
  getRoleMetrics: async (roleId: string) => {
    return api.get<RoleMetricsResponse>(`/roles/${roleId}/metrics/`);
  },

  // Add comment to audition
  addComment: async (auditionId: string, content: string) => {
    return api.post<CommentResponse>(`/auditions/${auditionId}/comments/`, {
      content,
    });
  },

  // Get comments for audition
  getComments: async (auditionId: string) => {
    return api.get<CommentResponse[]>(`/auditions/${auditionId}/comments/`);
  },

  // Share audition
  shareAudition: async (auditionId: string, email: string) => {
    return api.post<{ status: string }>(`/auditions/${auditionId}/share/`, {
      email,
    });
  },

  // Export audition data
  exportAuditionData: async (
    auditionId: string,
    format: "csv" | "pdf" = "csv",
  ) => {
    return api.get<Blob>(`/auditions/${auditionId}/export/?format=${format}`, {
      responseType: "blob",
    });
  },
};
