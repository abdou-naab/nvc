"use client";

import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Page, Issue } from "@/data/types";
import { TabsPagination } from "@/components/TabsPagination";
import Loading from "../Loading";
import IssueFilters from "./IssueFilters";
import IssuesList from "./IssuesList";

interface IssuesClientProps {
  page: number;
  size: number;
  search: string;
  projectId: string;
}

export default function IssuesClient({
  page,
  size,
  search,
  projectId,
}: IssuesClientProps) {
  const [params, setParams] = useState({ page, size, search, projectId });

  const { data, isLoading, error } = useQuery<Page<Issue>>({
    queryKey: [
      "issues",
      params.page,
      params.projectId,
      params.search,
      params.size,
    ],
    queryFn: () =>
      api
        .get<Page<Issue>>("/issues/pageable", {
          params: {
            page: params.page,
            size: params.size,
            search: params.search,
            projectId: params.projectId === "any" ? "" : params.projectId,
          },
        })
        .then((res) => res.data),
  });

  const { data: projectNames } = useQuery({
    queryKey: ["project-names"],
    queryFn: () =>
      api
        .get<{ id: number; name: string }[]>("/projects/project-names")
        .then((res) => res.data),
  });

  const handleFilterChange = (newParams: {
    search?: string;
    projectId?: string;
  }) => {
    setParams((prev) => ({
      ...prev,
      ...newParams,
      page: 0,
    }));
  };

  if (isLoading) return <Loading />;
  if (error) return <div className="text-red-600">Error loading issues</div>;

  return (
    <div className="flex flex-col gap-0.5 h-full">
      <IssueFilters
        onCreate={() => {}}
        projects={projectNames || []}
        projectId={params.projectId}
        search={params.search}
        onChange={handleFilterChange}
      />

      <IssuesList issues={data?.content || []} />

      <div className="mt-auto mb-4">
        <TabsPagination
          totalElements={data?.totalElements || 0}
          totalPages={data?.totalPages || 0}
        />
      </div>
    </div>
  );
}
