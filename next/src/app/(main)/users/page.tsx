"use client";

import Loading from "@/components/Loading";
import { LightUser } from "@/data/types";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { UsersContent } from "./UsersContent";

export default function Page({}: {}) {
  const users = useQuery<LightUser[], Error>({
    queryKey: ["all_users"],
    queryFn: async () => {
      const response = await api.get<LightUser[]>("/users");
      return response.data;
    },
  });
  if (users.isLoading) return <Loading />;
  if (users.isError)
    return (
      <div className="text-destructive">
        Error retrieving the project: {users.error.message}
      </div>
    );
  return (
    <div className="flex flex-col h-full w-full p-8">
      <Suspense fallback={<Loading />}>
        <UsersContent users={users.data!} />
      </Suspense>
    </div>
  );
}
