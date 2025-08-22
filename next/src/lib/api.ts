import tokenService from "@/services/JwtService";
import axios from "axios";
import { setupResponseInterceptor } from "./api-res-interceptor";
import { sanitizeData } from "./sanitizer";
export const publicPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/api/auth",
  "/_error",
];

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    // "Content-Type": "application/json",
    "x-api-key": process.env.NEXT_PUBLIC_API_KEY,
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = tokenService.getAccessToken();
    // sanitize , maybe
    const url = config.url || "";
    if (token && !publicPaths.some((path) => url.includes(path))) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error(error);
    return Promise.reject(error);
  }
);

// refresh token interceptor
setupResponseInterceptor(api);

export default api;
