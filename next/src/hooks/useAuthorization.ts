import { Role } from "@/data/types";
import { useAuth } from "@/contexts/AuthContext";

export const useAuthorization = () => {
  const { user } = useAuth();

  const isNormalUser = !!user && user.role == Role.USER;

  const hasRole = (roles: Role | Role[]) => {
    if (!user) return false;

    const userRole = user.role as Role;
    if (Array.isArray(roles)) {
      return roles.includes(userRole);
    }
    return roles === userRole;
  };

  const isAdmin = () => hasRole([Role.ADMIN, Role.SUPER_ADMIN]);
  const isDeveloper = () => hasRole(Role.DEVELOPER);
  const isSuperAdmin = () => hasRole(Role.SUPER_ADMIN);

  return {
    hasRole,
    isAdmin,
    isNormalUser,
    isDeveloper,
    isSuperAdmin,
  };
};
