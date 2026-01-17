// lib/api/client.ts
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosError,
} from "axios";

interface ApiError {
  message: string;
  status: number;
  data?: any;
}

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;

  constructor() {
    this.client = axios.create({
      baseURL:
        process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "http://localhost:8000",
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // ✅ REQUEST INTERCEPTOR
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("authToken")
            : null;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        console.log("📤 Request:", {
          method: config.method,
          url: config.url,
          hasToken: !!token,
        });

        return config;
      },
      (error) => Promise.reject(error)
    );

    // ✅ RESPONSE INTERCEPTOR
    this.client.interceptors.response.use(
      (response) => {
        console.log("✅ Response:", {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      async (error: AxiosError<any>) => {
        const originalRequest = error.config as any;

        // Handle 401 - Token expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (!this.isRefreshing) {
            this.isRefreshing = true;

            try {
              console.log("🔄 Refreshing token...");
              const response = await this.client.post("/api/auth/refresh/");
              const newToken = response.data?.token;

              if (newToken) {
                localStorage.setItem("authToken", newToken);
                this.isRefreshing = false;

                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return this.client(originalRequest);
              }
            } catch (refreshError) {
              this.isRefreshing = false;
              localStorage.removeItem("authToken");
              if (typeof window !== "undefined") {
                window.location.href = "/auth/login";
              }
              return Promise.reject(refreshError);
            }
          }
        }

        // Handle 403 - Forbidden
        if (error.response?.status === 403) {
          console.error("❌ Access Forbidden");
          if (typeof window !== "undefined") {
            window.location.href = "/unauthorized";
          }
        }

        const apiError: ApiError = {
          message: error.response?.data?.message || error.message,
          status: error.response?.status || 500,
          data: error.response?.data,
        };

        console.error("❌ API Error:", apiError);
        return Promise.reject(apiError);
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async patch<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient();
