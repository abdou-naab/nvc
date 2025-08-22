"use client";

import { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LightUser } from "@/data/types";

interface AuthorizationWrapperProps {
  children: ReactNode;
  allowedRoles?: string[];
  requiredPermissions?: string[];
  customCondition?: (user: LightUser | null) => boolean;
  fallback?: ReactNode;
  hideIfUnauthorized?: boolean;
  disableIfUnauthorized?: boolean;
}

export const AuthorizationWrapper = ({
  children,
  allowedRoles = [],
  customCondition,
  fallback = null,
  hideIfUnauthorized = false,
  disableIfUnauthorized = false,
}: AuthorizationWrapperProps) => {
  const { user } = useAuth();

  const hasRequiredRole =
    allowedRoles.length === 0 ||
    (user?.role && allowedRoles.includes(user.role));

  const meetsCustomCondition = customCondition ? customCondition(user) : true;

  const isAuthorized = hasRequiredRole && meetsCustomCondition;

  if (!isAuthorized) {
    if (hideIfUnauthorized) return null;
    if (disableIfUnauthorized) {
      return (
        <div className="relative opacity-50 cursor-not-allowed">
          <div className="pointer-events-none">{children}</div>
        </div>
      );
    }
    return <>{fallback}</>;
  }
  return <>{children}</>;
};
