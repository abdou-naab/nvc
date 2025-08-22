"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { LightUser } from "@/data/types";
import Loading from "@/components/Loading";
import { EditPasswordForm } from "@/components/users/EditPasswordForm";

export default function UserPage() {
  const { matricule } = useParams();
  const { data: user, isLoading } = useQuery({
    queryKey: ["user", matricule],
    queryFn: () =>
      api.get<LightUser>(`/users/${matricule}`).then((res) => res.data),
  });

  if (isLoading) return <Loading />;

  return (
    <div className="p-8 max-w-2xl w-full mx-auto">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">{user?.username}</h1>

        <div className="space-y-2">
          <p>Email: {user?.email}</p>
          <p>Rôle: {user?.role}</p>
          <p>Matricule: {user?.matricule}</p>
        </div>

        <EditPasswordForm user={user} />
      </div>
    </div>
  );
}
