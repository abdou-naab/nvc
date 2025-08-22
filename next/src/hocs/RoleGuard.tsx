"use client";

import { Role } from "@/data/types";
import { useAuthorization } from "@/hooks/useAuthorization";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role | Role[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { hasRole } = useAuthorization();

  if (!hasRole(allowedRoles)) {
    return null;
  }

  return <>{children}</>;
}
