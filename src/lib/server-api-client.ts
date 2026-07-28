import axios from "axios";
import { auth } from "./auth/authConfig";
import type { UnwrappedAxiosInstance } from "./unwrapped-axios";

const serverApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_DJANGO_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000,
});

// Request interceptor to attach authentication tokens on the server
serverApiClient.interceptors.request.use(
  async (config) => {
    // Prefix relative URLs with /api if not already present
    if (config.url && config.url.startsWith("/") && !config.url.startsWith("/api/") && !/^https?:\/\//.test(config.url)) {
      config.url = `/api${config.url}`;
    }

    try {
      const session = await auth();
      const token = (session as any)?.accessToken;
      
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error getting session in server-api-client:", error);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to unwrap data and handle common errors
serverApiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // You can handle server-side specific error logging here
    return Promise.reject(error);
  }
);

// Re-typed at the export boundary: the interceptor above already changed the
// runtime shape to the unwrapped body, this makes the types agree with it.
export default serverApiClient as unknown as UnwrappedAxiosInstance;
