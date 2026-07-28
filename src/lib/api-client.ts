import axios from "axios";
import { getAuthToken, invalidateAuthTokenCache } from "./api/auth-utils";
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

// ── Silent-refresh on 401 ──────────────────────────────────────────────────
// A 401 means the short-lived access token lapsed. We refresh once (which the
// NextAuth jwt callback performs server-side using the 7-day refresh token),
// then retry the failed request with the new token. Concurrent 401s share a
// single in-flight refresh so we never fan out N refreshes (which rotation
// would blacklist). Only if the refresh itself fails do we bounce to login.
let refreshInFlight: Promise<string | null> | null = null;

function refreshOnce(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      invalidateAuthTokenCache();
      try {
        return await getAuthToken(); // re-reads session -> server refreshes
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

// Session is truly gone: send the user to login once (never on auth pages, and
// only once even if many requests fail together).
let redirectingToLogin = false;
function goToLogin() {
  if (typeof window === "undefined" || redirectingToLogin) return;
  if (window.location.pathname.startsWith("/auth")) return;
  redirectingToLogin = true;
  window.location.href = "/auth/login";
}

apiClient.interceptors.response.use(
  (response) => response.data, // By default unwrap the response data
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Don't refresh the auth/refresh calls themselves, or retry more than once.
    const isAuthEndpoint =
      typeof original?.url === "string" &&
      (original.url.includes("/auth/") || original.url.includes("get-token"));

    if (status === 401 && original && !original._retried && !isAuthEndpoint) {
      original._retried = true;
      try {
        const token = await refreshOnce();
        if (token) {
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${token}`;
          return await apiClient.request(original); // retry with the fresh token
        }
      } catch (retryErr: any) {
        // The retry itself 401'd -> the session ended mid-flight (expired or
        // revoked). Redirect instead of surfacing a raw AxiosError.
        if (retryErr?.response?.status === 401) goToLogin();
        return Promise.reject(retryErr);
      }
      // Refresh produced no token -> the refresh token is dead. Redirect.
      goToLogin();
    }

    return Promise.reject(error);
  }
);

// Re-typed at the export boundary: the interceptor already changed the runtime
// shape, this just makes the types agree with it.
const client = apiClient as unknown as UnwrappedAxiosInstance;

export { client as apiClient };
export default client;
