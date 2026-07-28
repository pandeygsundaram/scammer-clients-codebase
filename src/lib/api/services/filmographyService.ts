// lib/api/services/filmographyService.ts
import apiClient from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type FilmographyStatus = 
  | 'development' 
  | 'pre_production' 
  | 'production' 
  | 'post_production' 
  | 'released';

export interface ProjectType {
  id: string;
  name: string;
  code: string;
}

export interface RoleCategory {
  id: string;
  name: string;
}

export interface Filmography {
  id?: string;
  category: string | null;           // UUID of project type
  month: string | null;
  year: number | null;
  project_title: string | null;
  role_category: string | null;      // UUID of role category
  character_name: string | null;
  production: string | null;
  project_link: string | null;
  service_type: string | null;
  image?: string | null;             // Read-only from API
  status: FilmographyStatus | null;
  awards: string | null;
}

export interface FilmographyDetail extends Filmography {
  id: string;
  category: ProjectType | null;
  role_category: RoleCategory | null;
  image: string | null;
}

export interface FilmographyListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: FilmographyDetail[];
}

export interface FilmographyFilters {
  search?: string;
  status?: FilmographyStatus | 'all';
  year?: number | 'all';
  ordering?: string;
  page?: number;
  limit?: number;
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * GET /api/accounts/filmography/
 * Fetch filmography list with optional filters
 */
export async function getFilmography(filters?: FilmographyFilters): Promise<FilmographyListResponse> {
  const params: Record<string, string | number> = {};
  
  // Only add search if it's a non-empty string with at least 1 character
  if (filters?.search && filters.search.trim().length > 0) {
    params.search = filters.search.trim();
  }
  
  if (filters?.status && filters.status !== 'all') {
    params.status = filters.status;
  }
  
  if (filters?.year && filters.year !== 'all') {
    params.year = filters.year;
  }
  
  if (filters?.ordering) {
    params.ordering = filters.ordering;
  }
  
  if (filters?.page) {
    params.page = filters.page;
  }
  
  if (filters?.limit) {
    params.limit = filters.limit;
  }

  try {
    const res = await apiClient.get('/api/accounts/filmography/', { params }) as any;
    const json = res.data || res;
    
    return {
      count: json.count ?? 0,
      next: json.next ?? null,
      previous: json.previous ?? null,
      results: json.results ?? [],
    };
  } catch (error: any) {
    // Better error handling
    console.error('[getFilmography] Error:', error);
    
    // If it's a server error, throw a more descriptive message
    if (error?.response?.data) {
      throw new Error(error.response.data.message || 'Failed to fetch filmography');
    }
    
    throw error;
  }
}

/**
 * POST /api/accounts/filmography/
 * Create new filmography entry
 */
export async function createFilmography(data: FormData): Promise<FilmographyDetail> {
  const res = await apiClient.post('/api/accounts/filmography/', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }) as any;
  
  const json = res.data || res;
  
  if (json.status === false) {
    throw new Error(json.message ?? 'Failed to create filmography');
  }
  
  return json.data as FilmographyDetail;
}

/**
 * PATCH /api/accounts/filmography/{id}/
 * Update filmography entry
 */
export async function updateFilmography(id: string, data: FormData): Promise<FilmographyDetail> {
  const res = await apiClient.patch(`/api/accounts/filmography/${id}/`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }) as any;
  
  const json = res.data || res;
  
  console.log('[updateFilmography] Response:', json);
  
  if (json.status === false) {
    throw new Error(json.message ?? 'Failed to update filmography');
  }
  
  // Handle different response structures
  // Case 1: { data: { id, ... } }
  if (json.data && typeof json.data === 'object') {
    return json.data as FilmographyDetail;
  }
  
  // Case 2: Direct response { id, ... }
  if (json.id) {
    return json as FilmographyDetail;
  }
  
  // Case 3: Fallback - return whatever we got
  console.warn('[updateFilmography] Unexpected response structure:', json);
  return json as FilmographyDetail;
}

/**
 * DELETE /api/accounts/filmography/{id}/
 * Delete filmography entry
 */
export async function deleteFilmography(id: string): Promise<void> {
  await apiClient.delete(`/api/accounts/filmography/${id}/`);
}

/**
 * Build FormData for filmography submission
 */
export function buildFilmographyFormData(data: {
  category: string | null;
  month: string | null;
  year: number | null;
  project_title: string | null;
  role_category: string | null;
  // Crew Department FK. Separate table from the cast `role_category`.
  department?: string | null;
  character_name: string | null;
  production: string | null;
  project_link: string | null;
  service_type: string | null;
  status: FilmographyStatus | null;
  awards: string | null;
  image?: File | null;
}): FormData {
  const fd = new FormData();

  // Only append category if it's a valid UUID (36 chars with dashes)
  if (data.category && isValidUUID(data.category)) {
    fd.append('category', data.category);
  }

  if (data.month) fd.append('month', data.month);
  if (data.year !== null) fd.append('year', String(data.year));
  if (data.project_title) fd.append('project_title', data.project_title);

  // Only append role_category if it's a valid UUID
  if (data.role_category && isValidUUID(data.role_category)) {
    fd.append('role_category', data.role_category);
  }

  // Only append department if it's a valid UUID (crew accounts)
  if (data.department && isValidUUID(data.department)) {
    fd.append('department', data.department);
  }

  if (data.character_name) fd.append('character_name', data.character_name);
  if (data.production) fd.append('production', data.production);
  if (data.project_link) fd.append('project_link', data.project_link);
  if (data.service_type) fd.append('service_type', data.service_type);
  if (data.status) fd.append('status', data.status);
  if (data.awards) fd.append('awards', data.awards);
  if (data.image) fd.append('image', data.image);

  return fd;
}

/**
 * Validate UUID format
 */
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Get unique years from filmography list (for filter dropdown)
 */
export function extractUniqueYears(filmography: FilmographyDetail[]): number[] {
  const years = filmography
    .map(f => f.year)
    .filter((year): year is number => year !== null && year !== undefined);
  
  return Array.from(new Set(years)).sort((a, b) => b - a); // Descending order
}

/**
 * Format status for display
 */
export function formatStatus(status: FilmographyStatus | null): string {
  if (!status) return 'Unknown';
  
  const statusMap: Record<FilmographyStatus, string> = {
    development: 'Development',
    pre_production: 'Pre-Production',
    production: 'Production',
    post_production: 'Post-Production',
    released: 'Released',
  };
  
  return statusMap[status] || status;
}

/**
 * Get all status options
 */
export function getStatusOptions(): { value: FilmographyStatus; label: string }[] {
  return [
    { value: 'development', label: 'Development' },
    { value: 'pre_production', label: 'Pre-Production' },
    { value: 'production', label: 'Production' },
    { value: 'post_production', label: 'Post-Production' },
    { value: 'released', label: 'Released' },
  ];
}

/**
 * Get month options
 */
export function getMonthOptions(): { value: string; label: string }[] {
  return [
    { value: 'January', label: 'January' },
    { value: 'February', label: 'February' },
    { value: 'March', label: 'March' },
    { value: 'April', label: 'April' },
    { value: 'May', label: 'May' },
    { value: 'June', label: 'June' },
    { value: 'July', label: 'July' },
    { value: 'August', label: 'August' },
    { value: 'September', label: 'September' },
    { value: 'October', label: 'October' },
    { value: 'November', label: 'November' },
    { value: 'December', label: 'December' },
  ];
}

/**
 * GET /api/audition-projects/project-type/?paginate=False
 * Fetch all project types for the category dropdown
 */
export async function getProjectTypes(): Promise<ProjectType[]> {
  const res = await apiClient.get('/api/audition-projects/project-type/', {
    params: { paginate: 'False' },
  }) as any;
  const json = res.data || res;
  return (json.data?.results ?? json.results ?? []) as ProjectType[];
}
