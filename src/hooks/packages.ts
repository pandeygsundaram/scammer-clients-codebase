// API utilities for social media package management

import { PackageData } from "@/types";
import apiClient from "@/lib/api-client";

// API response types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Package API endpoints
export const packageApi = {
  // Get all packages with pagination
  async getPackages(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: string;
    platform?: string;
  }): Promise<PaginatedResponse<PackageData>> {
    const queryParams: any = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.pageSize) queryParams.pageSize = params.pageSize;
    if (params?.search) queryParams.search = params.search;
    if (params?.status) queryParams.status = params.status;
    if (params?.platform) queryParams.platform = params.platform;

    try {
      return await apiClient.get("/packages", { params: queryParams });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch packages");
    }
  },

  // Get single package by ID
  async getPackage(id: string): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.get(`/packages/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch package");
    }
  },

  // Create new package
  async createPackage(data: PackageData): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.post("/packages", data);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create package");
    }
  },

  // Update existing package
  async updatePackage(
    id: string,
    data: Partial<PackageData>
  ): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.put(`/packages/${id}`, data);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to update package");
    }
  },

  // Delete package
  async deletePackage(id: string): Promise<ApiResponse<void>> {
    try {
      return await apiClient.delete(`/packages/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to delete package");
    }
  },

  // Duplicate package
  async duplicatePackage(id: string): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.post(`/packages/${id}/duplicate`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to duplicate package");
    }
  },

  // Toggle package status (active/paused)
  async toggleStatus(id: string): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.patch(`/packages/${id}/toggle-status`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to toggle package status");
    }
  },

  // Export package as JSON
  async exportPackage(id: string): Promise<Blob> {
    try {
      const response = await apiClient.get(`/packages/${id}/export`, {
        responseType: 'blob'
      });
      return response as unknown as Blob;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to export package");
    }
  },

  // Import package from JSON
  async importPackage(file: File): Promise<ApiResponse<PackageData>> {
    const formData = new FormData();
    formData.append("file", file);

    try {
      return await apiClient.post("/packages/import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to import package");
    }
  },

  // Get package analytics
  async getPackageAnalytics(
    id: string,
    timeframe?: "7d" | "30d" | "90d" | "1y"
  ): Promise<ApiResponse<unknown>> {
    try {
      return await apiClient.get(`/packages/${id}/analytics`, {
        params: timeframe ? { timeframe } : {}
      });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch package analytics");
    }
  },
};

// Package templates API
export const templateApi = {
  // Get all templates
  async getTemplates(): Promise<ApiResponse<PackageData[]>> {
    try {
      return await apiClient.get("/templates");
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to fetch templates");
    }
  },

  // Create template from package
  async createTemplate(
    packageId: string,
    templateName: string
  ): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.post("/templates", { packageId, templateName });
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to create template");
    }
  },

  // Create package from template
  async useTemplate(templateId: string): Promise<ApiResponse<PackageData>> {
    try {
      return await apiClient.post(`/templates/${templateId}/use`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || "Failed to use template");
    }
  },
};

// Client-side utilities
export const packageUtils = {
  // Calculate total deliverables across all platforms
  calculateTotalDeliverables(pkg: PackageData): number {
    let total = 0;

    if (pkg.platforms.youtube) {
      total += parseInt(pkg.youtube.totalVideos) || 0;
      if (pkg.youtube.exclusiveInterview.enabled) {
        total += parseInt(pkg.youtube.exclusiveInterview.count) || 0;
      }
      if (pkg.youtube.lBands.enabled) {
        total += parseInt(pkg.youtube.lBands.count) || 0;
      }
      if (pkg.youtube.communityPosts.enabled) {
        total += parseInt(pkg.youtube.communityPosts.count) || 0;
      }
    }

    if (pkg.platforms.meta) {
      total += parseInt(pkg.meta.totalPosts) || 0;
      if (pkg.meta.stories.enabled) {
        total += parseInt(pkg.meta.stories.count) || 0;
      }
      if (pkg.meta.reels.enabled) {
        total += parseInt(pkg.meta.reels.count) || 0;
      }
    }

    if (pkg.platforms.twitter) {
      total += parseInt(pkg.twitter.totalTweets) || 0;
      if (pkg.twitter.threads.enabled) {
        total += parseInt(pkg.twitter.threads.count) || 0;
      }
      if (pkg.twitter.spaces.enabled) {
        total += parseInt(pkg.twitter.spaces.count) || 0;
      }
    }

    if (pkg.platforms.linkedin) {
      total += parseInt(pkg.linkedin.totalPosts) || 0;
      if (pkg.linkedin.articles.enabled) {
        total += parseInt(pkg.linkedin.articles.count) || 0;
      }
      if (pkg.linkedin.videoPosts.enabled) {
        total += parseInt(pkg.linkedin.videoPosts.count) || 0;
      }
    }

    return total;
  },

  // Validate package data
  validatePackage(pkg: Partial<PackageData>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!pkg.name || pkg.name.trim().length === 0) {
      errors.push("Package name is required");
    }

    if (!pkg.price || parseFloat(pkg.price) <= 0) {
      errors.push("Package price must be greater than 0");
    }

    if (!pkg.description || pkg.description.trim().length === 0) {
      errors.push("Package description is required");
    }

    if (
      pkg.platforms &&
      !pkg.platforms.youtube &&
      !pkg.platforms.meta &&
      !pkg.platforms.twitter &&
      !pkg.platforms.linkedin
    ) {
      errors.push("At least one platform must be selected");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  // Format price for display
  formatPrice(price: string | number): string {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    return `₹${numPrice.toLocaleString("en-IN")}`;
  },

  // Export package to JSON file
  downloadPackageJson(pkg: PackageData, filename?: string) {
    const dataStr = JSON.stringify(pkg, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || `package-${pkg.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // Import package from JSON file
  async importPackageJson(file: File): Promise<PackageData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          resolve(data as PackageData);
        } catch (error) {
          reject(new Error("Invalid JSON file"));
        }
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  },
};

// Error handling utility
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Fetch with error handling (Axios wrapper)
export async function apiFetch<T>(
  url: string,
  options?: any
): Promise<T> {
  try {
    const response = await apiClient({
      url,
      method: options?.method || 'GET',
      data: options?.body ? JSON.parse(options.body) : undefined,
      headers: options?.headers,
    });
    return response as T;
  } catch (error: any) {
    if (error.response) {
      throw new ApiError(error.response.status, error.response.data?.message || "API request failed", error.response.data);
    }
    throw new Error("Network error occurred");
  }
}
