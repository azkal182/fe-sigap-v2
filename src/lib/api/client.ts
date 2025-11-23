import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";

import { getApiBaseUrl, unwrapEnvelope } from "@/lib/utils";
import {
  getAccessToken,
  handleUnauthorized,
  requestAccessTokenRefresh,
} from "./token-manager";
import type { ApiEnvelope } from "./types";

const DEFAULT_TIMEOUT_MS = 15000;

export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
const pendingQueue: Array<(token: string | null) => void> = [];

const processQueue = (token: string | null) => {
  while (pendingQueue.length > 0) {
    const resolve = pendingQueue.shift();
    resolve?.(token);
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      handleUnauthorized();
      return Promise.reject(error);
    }

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const newToken = await requestAccessTokenRefresh();
        processQueue(newToken);
        if (!newToken) {
          handleUnauthorized();
          return Promise.reject(error);
        }
      } catch (refreshError) {
        processQueue(null);
        handleUnauthorized();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    originalRequest._retry = true;

    return new Promise((resolve, reject) => {
      pendingQueue.push((token) => {
        if (!token) {
          reject(error);
          return;
        }

        originalRequest.headers = {
          ...(originalRequest.headers ?? {}),
          Authorization: `Bearer ${token}`,
        };

        resolve(apiClient(originalRequest));
      });
    });
  },
);

type RequestConfig = AxiosRequestConfig & {
  /**
   * Some endpoints (file downloads, etc.) may not return the standard envelope.
   * Set this flag to bypass envelope unwrapping.
   */
  rawResponse?: boolean;
};

export const apiRequest = async <TData = unknown>(
  config: RequestConfig,
): Promise<TData> => {
  const { rawResponse, ...axiosConfig } = config;
  const response: AxiosResponse<ApiEnvelope<TData> | TData> =
    await apiClient.request<ApiEnvelope<TData>>({
      ...axiosConfig,
      url: axiosConfig.url ?? config.url,
    });

  if (rawResponse) {
    return response.data as TData;
  }

  return unwrapEnvelope<TData>(response.data);
};

export const api = {
  get: <TData = unknown>(url: string, config?: RequestConfig) =>
    apiRequest<TData>({ ...config, method: "GET", url }),
  post: <TData = unknown>(url: string, data?: unknown, config?: RequestConfig) =>
    apiRequest<TData>({ ...config, method: "POST", url, data }),
  put: <TData = unknown>(url: string, data?: unknown, config?: RequestConfig) =>
    apiRequest<TData>({ ...config, method: "PUT", url, data }),
  patch: <TData = unknown>(
    url: string,
    data?: unknown,
    config?: RequestConfig,
  ) => apiRequest<TData>({ ...config, method: "PATCH", url, data }),
  delete: <TData = unknown>(url: string, config?: RequestConfig) =>
    apiRequest<TData>({ ...config, method: "DELETE", url }),
};
