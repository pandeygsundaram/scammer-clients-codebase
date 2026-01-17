import { apiClient } from '@/lib/api/client';

export interface CreateAuditionPayload {
  title: string;
  project_id: string;
  role: string;
  location: string;
  budget: number;
  deadline: string;
  status: 'active' | 'draft' | 'paused' | 'closed';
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
  status: 'active' | 'draft' | 'paused' | 'closed';
  priority: 'high' | 'medium' | 'low';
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

export const auditionService = {
  // Get all auditions
  getAuditions: async (filters?: AuditionFilters) => {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'all') {
      params.append('status', filters.status);
    }
    if (filters?.search) {
      params.append('search', filters.search);
    }
    if (filters?.sort) {
      params.append('ordering', filters.sort);
    }

    const url = `/api/auditions/${params.toString() ? '?' + params.toString() : ''}`;
    return apiClient.get<{ results: AuditionResponse[]; count: number }>(url);
  },

  // Get single audition
  getAuditionById: async (id: string) => {
    return apiClient.get<AuditionResponse>(`/api/auditions/${id}/`);
  },

  // Create audition
  createAudition: async (data: CreateAuditionPayload) => {
    return apiClient.post<AuditionResponse>('/api/auditions/', data);
  },

  // Update audition
  updateAudition: async (id: string, data: Partial<CreateAuditionPayload>) => {
    return apiClient.put<AuditionResponse>(`/api/auditions/${id}/`, data);
  },

  // Delete audition
  deleteAudition: async (id: string) => {
    return apiClient.delete<void>(`/api/auditions/${id}/`);
  },

  // Get statistics
  getStatistics: async () => {
    return apiClient.get<StatisticsResponse>('/api/auditions/statistics/');
  },

  // Get applications for audition
  getApplications: async (auditionId: string) => {
    return apiClient.get<any[]>(`/api/auditions/${auditionId}/applications/`);
  },

  // Update audition status
  updateStatus: async (id: string, status: string) => {
    return apiClient.patch<AuditionResponse>(`/api/auditions/${id}/`, {
      status,
    });
  },
};