import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor to attach authentication tokens if needed
apiClient.interceptors.request.use(
  (config) => {
    // We can add logic here later if NextAuth or Zustand needs to pass a specific bearer token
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

export default apiClient;
