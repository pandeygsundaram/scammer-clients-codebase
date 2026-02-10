import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import { apiClient } from "@/shared/lib/api/client";
import { ApiError } from "@/shared/lib/api/client";

/**
 * RTK Query baseQuery that uses the shared ApiClient.
 * Use this in createApi() so all requests go through the same auth and error handling.
 */
export const apiClientBaseQuery =
  (): BaseQueryFn<
    { url: string; method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: any; params?: Record<string, string | number | undefined> },
    unknown,
    unknown
  > =>
  async ({ url, method = "GET", body, params }) => {
    try {
      let finalUrl = url;
      if (params && Object.keys(params).length > 0) {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null) search.append(k, String(v));
        });
        finalUrl = `${url}${url.includes("?") ? "&" : "?"}${search.toString()}`;
      }
      if (method === "GET") {
        const data = await apiClient.get(finalUrl);
        return { data };
      }
      if (method === "PATCH") {
        const data = await apiClient.patch(finalUrl, body);
        return { data };
      }
      if (method === "POST") {
        const data = await apiClient.post(finalUrl, body);
        return { data };
      }
      if (method === "PUT") {
        const data = await apiClient.put(finalUrl, body);
        return { data };
      }
      if (method === "DELETE") {
        const data = await apiClient.delete(finalUrl);
        return { data };
      }
      return { data: await apiClient.get(finalUrl) };
    } catch (err) {
      if (err instanceof ApiError) {
        return {
          error: {
            status: err.status,
            data: err.data,
            error: err.message,
          },
        };
      }
      return {
        error: {
          status: 500,
          data: null,
          error: err instanceof Error ? err.message : "Unknown error",
        },
      };
    }
  };
