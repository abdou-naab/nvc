"use client";

import { Role } from "@/data/types";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthorization } from "@/hooks/useAuthorization";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Loading from "@/components/Loading";

interface ProtectedComponentProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedComponent({
  children,
  allowedRoles,
}: ProtectedComponentProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { hasRole } = useAuthorization();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }

    if (!isLoading && isAuthenticated && allowedRoles) {
      if (!hasRole(allowedRoles)) {
        router.push("/unauthorized");
      }
    }
  }, [isLoading, isAuthenticated, router, allowedRoles, hasRole]);

  if (isLoading) {
    return <Loading size={4} text="Loading..." />;
  }

  if (!isAuthenticated) {
    return null;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return null;
  }

  return <>{children}</>;
}
