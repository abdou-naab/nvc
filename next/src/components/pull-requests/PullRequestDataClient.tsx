"use client";

import { useCallback, useMemo, useState } from "react";
import { LightUser, OnlyPrsForPrTableDTO, Page, PrStatus } from "@/data/types";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Loading from "../Loading";
import PrTable from "./PrTable";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
} from "@tanstack/react-table";
import { Button } from "../ui/button";
import { ArrowUpDown } from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";

export const statusColors: {
  [key in PrStatus]: string;
} = {
  OPEN: "bg-blue-500 hover:bg-blue-600/80",
  APPROVED: "bg-green-400 hover:bg-green-500/80",
  REJECTED: "bg-amber-500 hover:bg-amber-600/80",
  DELETED: "bg-red-500 hover:bg-red-600/80",
};

const columns = (projectId: string): ColumnDef<OnlyPrsForPrTableDTO>[] => {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Title
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <Link
          href={`/projects/${projectId}/pull-requests/${row.original.id}`}
          className="text-blue-600 hover:underline"
        >
          {row.getValue("title")}
        </Link>
      ),
    },
    {
      accessorKey: "changesMade",
      header: () => <div className="max-w-[15ch]">Number of Changes Made</div>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as PrStatus;
        return (
          <Badge className={cn("cursor-default", statusColors[status])}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "creator",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Created By
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const user = row.getValue("creator") as LightUser;
        return user.email;
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Created At
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        return new Date(row.getValue("createdAt")).toLocaleString();
      },
    },
  ];
};

export function PullRequestDataClient({
  projectId,
  highlightId,
}: {
  projectId: string;
  highlightId?: string | null;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const memoizedColumns = useMemo(
    () => columns(String(projectId)),
    [projectId]
  );
  const { data, isLoading, error } = useQuery<
    Page<OnlyPrsForPrTableDTO>,
    Error
  >({
    queryKey: ["prs", projectId.toString()],
    queryFn: async () => {
      const response = await api.get<Page<OnlyPrsForPrTableDTO>>(
        `/prs/project/${projectId}/pageable`
      );
      return response.data;
    },
  });

  const handleGlobalFilterChange = useCallback((value: string) => {
    setGlobalFilter(value);
  }, []);

  const handleStatusFilterChange = useCallback((value: string) => {
    setStatusFilter(value);
  }, []);

  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((old: SortingState) => SortingState)) => {
      setSorting(updaterOrValue);
    },
    []
  );
  const columnFilters = useMemo(() => {
    return statusFilter !== "all"
      ? [{ id: "status", value: statusFilter }]
      : [];
  }, [statusFilter]) as ColumnFiltersState;

  if (isLoading) return <Loading />;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <PrTable
      data={data?.content || []}
      globalFilter={{ setter: handleGlobalFilterChange, value: globalFilter }}
      sorting={{ setter: handleSortingChange, value: sorting }}
      statusFilter={{ value: statusFilter, setter: handleStatusFilterChange }}
      memoizedColumns={memoizedColumns}
      columnFilters={columnFilters}
      highlightId={highlightId}
      pagination={pagination}
      setPagination={setPagination}
    />
  );
}
export default PullRequestDataClient;
