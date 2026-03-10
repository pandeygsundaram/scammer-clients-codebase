import { getAuthToken } from "@/lib/api/config";
export class ApiError extends Error {
  constructor(
    public status: number,
    public data: any,
    message: string,
  ) {
    super(data);
    this.name = "ApiError";
  }
}
export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: any;
  skipAuth?: boolean;
  skipContentType?: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
export class ApiClient {
  private baseUrl: string;

  constructor(
    baseUrl: string = process.env.NEXT_PUBLIC_DJANGO_BASE_URL
      ? `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api`
      : "/api",
  ) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: ApiRequestOptions = {},
  ): Promise<T> {
    const {
      method = "GET",
      body,
      headers: customHeaders = {},
      skipAuth = false,
      skipContentType = false,
      ...restOptions
    } = options;

    try {
      // Build headers
      const headers: Record<string, string> = {
        ...(customHeaders as Record<string, string>),
      };

      // Add content type if not skipped and body exists
      if (body && !skipContentType) {
        headers["Content-Type"] = "application/json";
      }

      // Add authorization header
      if (!skipAuth) {
        const token = await getAuthToken();

        if (!token) {
          throw new ApiError(
            401,
            null,
            "Authentication required. Please log in.",
          );
        }

        headers["Authorization"] = `Bearer ${token}`;
      }

      // Build full URL
      const url = endpoint.startsWith("http")
        ? endpoint
        : `${this.baseUrl}${endpoint}`;

      // Make request
      const response = await fetch(url, {
        method,
        headers,
        body:
          body instanceof FormData
            ? body
            : body
              ? JSON.stringify(body)
              : undefined,
        ...restOptions,
      });

      // Handle response
      return await this.handleResponse<T>(response);
    } catch (error) {
      return this.handleError<T>(error);
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");

    let data: any;
    try {
      data = isJson ? await response.json() : await response.text();
    } catch {
      data = null;
    }

    // Check if response is OK
    if (!response.ok) {
      throw new ApiError(
        response.status,
        data,
        data?.message || data?.error || `HTTP ${response.status}`,
      );
    }
    return data;
    // return data?.data !== undefined ? data.data : data;
  }

  private handleError<T>(error: any): never {
    if (error instanceof ApiError) {
      throw error;
    }

    console.log("EROR", error)

    if (error instanceof TypeError) {
      throw new ApiError(
        0,
        null,
        "Network error. Please check your connection.",
      );
    }

    throw new ApiError(
      500,
      null,
      error instanceof Error ? error.message : "Unknown error occurred",
    );
  }
  async get<T>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "POST", body });
  }

  async put<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "PUT", body });
  }

  async patch<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "PATCH", body });
  }

  async delete<T>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  async uploadFile<T>(
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: formData,
      skipContentType: true, // Browser sets Content-Type for FormData
    });
  }

  async uploadPatch<T>(
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: formData,
      skipContentType: true,
    });
  }

  async getWithParams<T>(
    endpoint: string,
    params?: Record<string, any>,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const url = this.buildUrlWithParams(endpoint, params);
    return this.get<T>(url, options);
  }

  private buildUrlWithParams(
    endpoint: string,
    params?: Record<string, any>,
  ): string {
    if (!params || Object.keys(params).length === 0) {
      return endpoint;
    }

    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });

    return `${endpoint}?${queryParams.toString()}`;
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// For backward compatibility, also export individual methods
export const api = {
  get: async (endpoint: string, options?: ApiRequestOptions) => {
    const res = await apiClient.get<any>(endpoint, options);
    return res?.data ?? res?.results ?? res;
  },

  post: async (endpoint: string, body?: any, options?: ApiRequestOptions) => {
    const res = await apiClient.post<any>(endpoint, body, options);
    return res?.data ?? res?.results ?? res;
  },

  put: async (endpoint: string, body?: any, options?: ApiRequestOptions) => {
    const res = await apiClient.put<any>(endpoint, body, options);
    return res?.data ?? res?.results ?? res;
  },

  patch: async (endpoint: string, body?: any, options?: ApiRequestOptions) => {
    const res = await apiClient.patch<any>(endpoint, body, options);
    return res?.data ?? res?.results ?? res;
  },

  delete: async (endpoint: string, options?: ApiRequestOptions) => {
    const res = await apiClient.delete<any>(endpoint, options);
    return res?.data ?? res?.results ?? res;
  },

  uploadFile: async (
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ) => {
    const res = await apiClient.uploadFile<any>(endpoint, formData, options);
    return res?.data ?? res?.results ?? res;
  },

  uploadPatch: async (
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ) => {
    const res = await apiClient.uploadPatch<any>(endpoint, formData, options);
    return res?.data ?? res?.results ?? res;
  },

  getWithParams: async (
    endpoint: string,
    params?: Record<string, any>,
    options?: ApiRequestOptions,
  ) => {
    const res = await apiClient.getWithParams<any>(endpoint, params, options);
    return res?.data ?? res?.results ?? res;
  },
};
