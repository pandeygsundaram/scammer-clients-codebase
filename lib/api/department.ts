// lib/api/department.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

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
  /**
   * Get all departments from the API
   * @returns Promise with departments data
   */
  getDepartments: async (): Promise<DepartmentResponse> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/department`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store', // Disable caching for fresh data
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: DepartmentResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching departments:', error);
      throw error;
    }
  },

  /**
   * Get active departments only
   * @returns Promise with filtered active departments
   */
  getActiveDepartments: async (): Promise<Department[]> => {
    try {
      const response = await departmentAPI.getDepartments();
      
      if (response.status_code === 200 && response.data) {
        return response.data.filter((dept) => dept.is_active);
      }
      
      throw new Error(response.message || 'Failed to fetch departments');
    } catch (error) {
      console.error('Error fetching active departments:', error);
      throw error;
    }
  },

  /**
   * Get a specific department by ID
   * @param departmentId - The department ID
   * @returns Promise with department data or null if not found
   */
  getDepartmentById: async (departmentId: string): Promise<Department | null> => {
    try {
      const departments = await departmentAPI.getActiveDepartments();
      return departments.find(dept => dept.id === departmentId) || null;
    } catch (error) {
      console.error('Error fetching department by ID:', error);
      throw error;
    }
  },

  /**
   * Get sub-departments for a specific department
   * @param departmentId - The department ID
   * @returns Promise with sub-departments array
   */
  getSubDepartments: async (departmentId: string): Promise<SubDepartment[]> => {
    try {
      const department = await departmentAPI.getDepartmentById(departmentId);
      return department?.sub_departments || [];
    } catch (error) {
      console.error('Error fetching sub-departments:', error);
      throw error;
    }
  },
};