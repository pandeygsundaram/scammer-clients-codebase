import type { AxiosInstance, AxiosRequestConfig } from "axios";

/**
 * Both axios instances in this app install a response interceptor that returns
 * `response.data`, so every call resolves with the API envelope - NOT an
 * `AxiosResponse`. Axios' own types cannot express an unwrapping interceptor,
 * so the instances are re-typed with this at their export boundary.
 *
 * Pass a type argument to get a checked result: `apiClient.get<Envelope>(url)`.
 */
type RequestMethod = "get" | "delete" | "head" | "options";
type BodyMethod = "post" | "put" | "patch";

export type UnwrappedAxiosInstance = Omit<
  AxiosInstance,
  RequestMethod | BodyMethod | "request"
> & {
  <T = any>(config: AxiosRequestConfig): Promise<T>;
  request<T = any>(config: AxiosRequestConfig): Promise<T>;
} & {
  [M in RequestMethod]: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<T>;
} & {
  [M in BodyMethod]: <T = any>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ) => Promise<T>;
};
