import api from "@/lib/api";
import tokenService from "./JwtService";
import { AuthResponse, LoginRequest, RegisterRequest } from "@/data/types";

const AuthService = {
  async login(credentials: LoginRequest): Promise<void> {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials);
    tokenService.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
  },

  async register(userData: RegisterRequest): Promise<void> {
    const { data } = await api.post<AuthResponse>("/auth/register", userData);
    tokenService.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
  },

  async logout(): Promise<void> {
    const refreshToken = tokenService.getRefreshToken();
    await api.post("/auth/logout", { refreshToken });
    tokenService.clearTokens();
  },

  async refresh(): Promise<AuthResponse> {
    const refreshToken = tokenService.getRefreshToken();
    const { data } = await api.post<AuthResponse>("/auth/refresh", {
      refreshToken,
    });
    tokenService.setTokens(data);
    return data;
  },
};

export default AuthService;
