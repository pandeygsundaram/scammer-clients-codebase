import apiClient from "../api-client";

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
  getDepartments: async (): Promise<DepartmentResponse> => {
    try {
      return await apiClient.get('/api/department-list/', {
        params: { paginate: false }
      });
    } catch (error) {
      console.error("Error fetching departments:", error);
      throw error;
    }
  },

  getActiveDepartments: async (): Promise<Department[]> => {
    try {
      const response = await departmentAPI.getDepartments();

      if (response.status_code === 200 && response.data?.results) {
        return response.data.results.filter((dept) => dept.is_active);
      }

      throw new Error(response.message || "Failed to fetch departments");
    } catch (error) {
      console.error("Error fetching active departments:", error);
      throw error;
    }
  },

  getDepartmentById: async (departmentId: string): Promise<Department | null> => {
    try {
      const departments = await departmentAPI.getActiveDepartments();
      return departments.find((dept) => dept.id === departmentId) || null;
    } catch (error) {
      console.error("Error fetching department by ID:", error);
      throw error;
    }
  },

  getSubDepartments: async (departmentId: string): Promise<SubDepartment[]> => {
    try {
      const department = await departmentAPI.getDepartmentById(departmentId);
      return department?.sub_departments || [];
    } catch (error) {
      console.error("Error fetching sub-departments:", error);
      throw error;
    }
  },
};
