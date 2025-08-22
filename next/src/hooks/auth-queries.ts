import { useMutation, useQueryClient } from "@tanstack/react-query";
import AuthService from "@/services/AuthService";
import tokenService from "@/services/JwtService";
import { LoginRequest, RegisterRequest } from "@/data/types";
import { useRouter } from "next/navigation";

export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (credentials: LoginRequest) => AuthService.login(credentials),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      router.push("/projects");
    },
    onError: (error) => {
      tokenService.clearTokens();
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userData: RegisterRequest) => AuthService.register(userData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error) => {
      tokenService.clearTokens();
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      queryClient.clear();
      tokenService.clearTokens();
    },
  });
};
