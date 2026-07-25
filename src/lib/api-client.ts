import axios from "axios";
import { getAuthToken } from "./api/auth-utils";
import type { UnwrappedAxiosInstance } from "./unwrapped-axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000, 
});

// Request interceptor to attach authentication tokens if needed
apiClient.interceptors.request.use(
  async (config) => {
    // Prefix relative URLs with /api if not already present
    if (config.url && config.url.startsWith("/") && !config.url.startsWith("/api/") && !/^https?:\/\//.test(config.url)) {
      config.url = `/api${config.url}`;
    }

    if (typeof window !== "undefined") {
      const token = await getAuthToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    if (typeof FormData !== "undefined" && config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle global errors (e.g. 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response.data, // By default unwrap the response data
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized (redirect, dispatch logout event in Zustand, etc.)
      console.error("401 Unauthorized: Triggering cleanup action");
    }
    return Promise.reject(error);
  }
);

// Re-typed at the export boundary: the interceptor already changed the runtime
// shape, this just makes the types agree with it.
const client = apiClient as unknown as UnwrappedAxiosInstance;

export { client as apiClient };
export default client;
