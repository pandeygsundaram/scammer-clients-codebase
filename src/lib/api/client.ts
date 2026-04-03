import apiClient from "../api-client";
import axios, { AxiosRequestConfig } from "axios";

export interface ApiRequestOptions extends AxiosRequestConfig {}

export const api = {
  get: async (url: string, config?: ApiRequestOptions) => {
    return apiClient.get(url, config);
  },
  getWithParams: async (url: string, params: any, config?: ApiRequestOptions) => {
    return apiClient.get(url, { ...config, params });
  },
  post: async (url: string, data?: any, config?: ApiRequestOptions) => {
    return apiClient.post(url, data, config);
  },
  put: async (url: string, data?: any, config?: ApiRequestOptions) => {
    return apiClient.put(url, data, config);
  },
  patch: async (url: string, data?: any, config?: ApiRequestOptions) => {
    return apiClient.patch(url, data, config);
  },
  delete: async (url: string, config?: ApiRequestOptions) => {
    return apiClient.delete(url, config);
  },
  uploadFile: async (url: string, data: FormData, config?: ApiRequestOptions) => {
    return apiClient.post(url, data, {
      ...config,
      headers: { ...config?.headers, "Content-Type": "multipart/form-data" },
    });
  },
  uploadPatch: async (url: string, data: FormData, config?: ApiRequestOptions) => {
    return apiClient.patch(url, data, {
      ...config,
      headers: { ...config?.headers, "Content-Type": "multipart/form-data" },
    });
  },
};

export { apiClient };
