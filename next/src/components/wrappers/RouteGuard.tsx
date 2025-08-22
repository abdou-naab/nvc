"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Loading from "../Loading";

const RouteGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const redirectPath = encodeURIComponent(
        `${pathname}${searchParams ? `?${searchParams}` : ""}`
      );
      window.location.href = `/auth/login?redirect=${redirectPath}`;
    }
  }, [isAuthenticated, isLoading, pathname, searchParams]);

  if (isLoading) return <Loading />;
  if (!isAuthenticated) return null;

  return <>{children}</>;
};

export default RouteGuard;
