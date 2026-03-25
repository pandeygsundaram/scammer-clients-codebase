import { getAuthToken } from "@/lib/api/config";

// No hardcoded fallback URL — config.ts validates and exports API_BASE_URL
// If NEXT_PUBLIC_DJANGO_BASE_URL is not set, config.ts throws at startup
import { API_BASE_URL } from "@/lib/api/config";

export interface SubDepartment {
  id: string;
  name: string;
  description: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  sub_departments: SubDepartment[];
}

export interface DepartmentResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: { next: string; previous: string };
    count: number;
    total_count: number;
    results: Department[];
  };
}

export interface DepartmentResponseLegacy {
  status_code: number;
  data: Department[];
  message: string;
  pagination_data: {
    total_count: number;
    current_page_number: number;
    next_page: string | null;
    previous_page: string | null;
  };
}

export const departmentAPI = {
  // Uses getAuthToken() from config.ts which fetches from NextAuth session
  // Falls back to the passed token for Redux thunk callers that already have it
  getDepartments: async (token?: string): Promise<DepartmentResponse> => {
    try {
      // Prefer explicitly passed token, otherwise fetch from NextAuth session
      const authToken = token || (await getAuthToken());

      if (!authToken) {
        throw new Error("Not authenticated. Please login first.");
      }

      const response = await fetch(
        `${API_BASE_URL}/api/department-list?paginate=false`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error("Error fetching departments:", error);
      throw error;
    }
  },

  getActiveDepartments: async (token?: string): Promise<Department[]> => {
    try {
      const response = await departmentAPI.getDepartments(token);

      if (response.status_code === 200 && response.data?.results) {
        return response.data.results.filter((dept) => dept.is_active);
      }

      throw new Error(response.message || "Failed to fetch departments");
    } catch (error) {
      console.error("Error fetching active departments:", error);
      throw error;
    }
  },

  getDepartmentById: async (
    departmentId: string,
    token?: string,
  ): Promise<Department | null> => {
    try {
      const departments = await departmentAPI.getActiveDepartments(token);
      return departments.find((dept) => dept.id === departmentId) || null;
    } catch (error) {
      console.error("Error fetching department by ID:", error);
      throw error;
    }
  },

  getSubDepartments: async (
    departmentId: string,
    token?: string,
  ): Promise<SubDepartment[]> => {
    try {
      const department = await departmentAPI.getDepartmentById(
        departmentId,
        token,
      );
      return department?.sub_departments || [];
    } catch (error) {
      console.error("Error fetching sub-departments:", error);
      throw error;
    }
  },
};