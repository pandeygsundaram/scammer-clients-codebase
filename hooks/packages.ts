// API utilities for social media package management

import { PackageData } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "/api";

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
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());
    if (params?.search) queryParams.append("search", params.search);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.platform) queryParams.append("platform", params.platform);

    const response = await fetch(`${API_BASE_URL}/packages?${queryParams}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch packages");
    }

    return response.json();
  },

  // Get single package by ID
  async getPackage(id: string): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch package");
    }

    return response.json();
  },

  // Create new package
  async createPackage(data: PackageData): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/packages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Failed to create package");
    }

    return response.json();
  },

  // Update existing package
  async updatePackage(
    id: string,
    data: Partial<PackageData>
  ): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Failed to update package");
    }

    return response.json();
  },

  // Delete package
  async deletePackage(id: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to delete package");
    }

    return response.json();
  },

  // Duplicate package
  async duplicatePackage(id: string): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}/duplicate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to duplicate package");
    }

    return response.json();
  },

  // Toggle package status (active/paused)
  async toggleStatus(id: string): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}/toggle-status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to toggle package status");
    }

    return response.json();
  },

  // Export package as JSON
  async exportPackage(id: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/packages/${id}/export`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to export package");
    }

    return response.blob();
  },

  // Import package from JSON
  async importPackage(file: File): Promise<ApiResponse<PackageData>> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/packages/import`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to import package");
    }

    return response.json();
  },

  // Get package analytics
  async getPackageAnalytics(
    id: string,
    timeframe?: "7d" | "30d" | "90d" | "1y"
  ): Promise<ApiResponse<unknown>> {
    const queryParams = timeframe ? `?timeframe=${timeframe}` : "";
    const response = await fetch(
      `${API_BASE_URL}/packages/${id}/analytics${queryParams}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch package analytics");
    }

    return response.json();
  },
};

// Package templates API
export const templateApi = {
  // Get all templates
  async getTemplates(): Promise<ApiResponse<PackageData[]>> {
    const response = await fetch(`${API_BASE_URL}/templates`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch templates");
    }

    return response.json();
  },

  // Create template from package
  async createTemplate(
    packageId: string,
    templateName: string
  ): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/templates`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ packageId, templateName }),
    });

    if (!response.ok) {
      throw new Error("Failed to create template");
    }

    return response.json();
  },

  // Create package from template
  async useTemplate(templateId: string): Promise<ApiResponse<PackageData>> {
    const response = await fetch(`${API_BASE_URL}/templates/${templateId}/use`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to use template");
    }

    return response.json();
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

// Fetch with error handling
export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorData.message || "API request failed", errorData);
    }

    return response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new Error("Network error occurred");
  }
}