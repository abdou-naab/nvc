"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Page, Project } from "@/data/types";
import ProjectNavigation from "./ProjectNavigation";
import ProjectsList from "./ProjectsList";
import { TabsPagination } from "@/components/TabsPagination";
import Loading from "../Loading";
import { Suspense } from "react";

interface ProjectsClientProps {
  page: number;
  search: string;
  size: number;
}

export default function ProjectsClient({
  page,
  search,
  size,
}: ProjectsClientProps) {
  const {
    data: projectsPageable,
    isLoading,
    error,
  } = useQuery<Page<Project>, Error>({
    queryKey: ["projects", { page, size, search }],
    queryFn: async () => {
      const response = await api.get<Page<Project>>(`/projects/pageable`, {
        params: { page, size, search },
      });
      return response.data;
    },
  });

  if (isLoading) return <Loading />;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <>
      <Suspense fallback={<div>Loading ...</div>}>
        <ProjectNavigation />
      </Suspense>

      <ProjectsList projects={projectsPageable?.content || []} />
      <TabsPagination
        totalElements={projectsPageable?.totalElements || 0}
        totalPages={projectsPageable?.totalPages || 0}
      />
    </>
  );
}
