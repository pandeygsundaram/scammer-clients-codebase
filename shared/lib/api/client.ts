import { getAuthToken } from "@/lib/api/config";

// Custom error class
export class ApiError extends Error {
  constructor(
    public status: number,
    public data: any,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Type definitions
export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: any;
  skipAuth?: boolean; // For public endpoints
  skipContentType?: boolean; // For FormData, etc
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Main API client
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_URL || "/api") {
    this.baseUrl = baseUrl;
  }

  /**
   * Make an authenticated API request
   * Automatically handles token, headers, and error handling
   */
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

  /**
   * Process response and extract data
   */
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

    // Return data from response
    // Handle both { data: T } and direct T responses
    return data?.data !== undefined ? data.data : data;
  }

  /**
   * Handle errors
   */
  private handleError<T>(error: any): never {
    if (error instanceof ApiError) {
      throw error;
    }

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

  /**
   * GET request
   */
  async get<T>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  /**
   * POST request
   */
  async post<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "POST", body });
  }

  /**
   * PUT request
   */
  async put<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "PUT", body });
  }

  /**
   * PATCH request
   */
  async patch<T>(
    endpoint: string,
    body?: any,
    options?: ApiRequestOptions,
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "PATCH", body });
  }

  /**
   * DELETE request
   */
  async delete<T>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  /**
   * Upload file (FormData)
   */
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
      skipContentType: true, // VERY IMPORTANT
    });
  }

  /**
   * GET request with query parameters
   */
  async getWithParams<T>(
    endpoint: string,
    params?: Record<string, any>,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const url = this.buildUrlWithParams(endpoint, params);
    return this.get<T>(url, options);
  }

  /**
   * Build URL with query parameters
   */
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
  get: (endpoint: string, options?: ApiRequestOptions) =>
    apiClient.get(endpoint, options),
  post: (endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiClient.post(endpoint, body, options),
  put: (endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiClient.put(endpoint, body, options),
  patch: (endpoint: string, body?: any, options?: ApiRequestOptions) =>
    apiClient.patch(endpoint, body, options),
  delete: (endpoint: string, options?: ApiRequestOptions) =>
    apiClient.delete(endpoint, options),
  uploadFile: (
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ) => apiClient.uploadFile(endpoint, formData, options),
  uploadPatch: (
    endpoint: string,
    formData: FormData,
    options?: ApiRequestOptions,
  ) => apiClient.uploadPatch(endpoint, formData, options),
  getWithParams: (
    endpoint: string,
    params?: Record<string, any>,
    options?: ApiRequestOptions,
  ) => apiClient.getWithParams(endpoint, params, options),
};
