"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const { user } = useAuth();

  const isAuthenticated = !!user;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h2 className="text-2xl font-bold">Something went wrong!</h2>
      <p className="text-muted-foreground">
        {error.message || "An unexpected error occurred"}
      </p>
      <div className="flex gap-2">
        <Button onClick={() => reset()}>Try Again</Button>
        <Button
          variant="outline"
          onClick={() => router.push(isAuthenticated ? "/projects" : "/")}
        >
          Go to {isAuthenticated ? "Projects" : "Home"}
        </Button>
      </div>
    </div>
  );
}
