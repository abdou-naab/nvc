import AuthService from "@/services/AuthService";
import tokenService from "@/services/JwtService";
import { AxiosInstance, AxiosRequestConfig } from "axios";

const MAX_RETRY_ATTEMPTS = 2;
const REFRESH_TOKEN_ERROR = "REFRESH_TOKEN_ERROR";
const NETWORK_ERROR = "NETWORK_ERROR";

interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
  _retryCount?: number;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

export const setupResponseInterceptor = (api: AxiosInstance) => {
  if (typeof window === "undefined") return;

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (!error.config) {
        console.error("Request config is undefined:", error);
        tokenService.clearTokens();
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }

      const originalRequest = error.config as ExtendedAxiosRequestConfig;

      originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
      if (originalRequest._retryCount > MAX_RETRY_ATTEMPTS) {
        tokenService.clearTokens();
        window.location.href = "/auth/login";
        return Promise.reject(new Error("Max retry attempts reached"));
      }

      if (
        (error.response?.status === 401 || error.response?.status === 403) &&
        error.response?.headers["x-token-expired"] === "true" &&
        !originalRequest._retry
      ) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => api(originalRequest))
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const response = await AuthService.refresh();
          tokenService.setTokens(response);
          console.log("↻ ↻ ↻");
          processQueue();
          return api(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError);
          tokenService.clearTokens();
          window.location.href = "/auth/login";
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
};
