import { Cookies } from "react-cookie";
import { jwtDecode } from "jwt-decode";

interface Tokens {
  accessToken?: string;
  refreshToken?: string;
}

const cookies = new Cookies();
const TOKEN_KEY = "auth_tokens";
const TOKEN_OPTIONS = {
  path: "/",
  httpOnly: false,
  maxAge: 6 * 24 * 60 * 60,
  secure: false,
  sameSite: "strict" as const,
};

const tokenService = {
  setTokens(tokens: Tokens): void {
    try {
      cookies.set(TOKEN_KEY, tokens, TOKEN_OPTIONS);
    } catch (error) {
      console.error("Error setting tokens:", error);
    }
  },

  getTokens(): Tokens | null {
    try {
      const tokens = cookies.get(TOKEN_KEY);
      return tokens || null;
    } catch (error) {
      console.error("Error getting tokens:", error);
      return null;
    }
  },
  clearTokens(): void {
    cookies.remove(TOKEN_KEY, { path: "/" });
  },

  getAccessToken(): string | undefined {
    const tokens = this.getTokens();
    return tokens?.accessToken;
  },

  getRefreshToken(): string | undefined {
    const tokens = this.getTokens();
    return tokens?.refreshToken;
  },

  isTokenExpired(token?: string): boolean {
    if (!token) return true;
    try {
      const decoded = jwtDecode<{ exp: number }>(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    } catch {
      return true;
    }
  },

  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    return !!token && !this.isTokenExpired(token);
  },
};

export default tokenService;
