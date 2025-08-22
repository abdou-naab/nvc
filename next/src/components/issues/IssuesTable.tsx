"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ColumnDef,
  flexRender,
  useReactTable,
  SortingState,
  ColumnFiltersState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCcw, RefreshCcwDot, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import TanstackPagination from "../TanstackPagination";
import { Issue, IssuePriority, IssueStatus } from "@/data/types";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { AxiosResponse } from "axios";
import Loading from "../Loading";
import { notFound } from "next/navigation";

interface IssueTableProps<TData, TValue> {
  projectId: string;
  columns: ColumnDef<Issue, TValue>[];
}

export function IssuesTable<TData, TValue>({
  columns,
  projectId,
}: IssueTableProps<TData, TValue>) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState<string>("");

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  type FilterOption = {
    value: IssuePriority | IssueStatus | "all";
    label: string;
  };

  const formatLabel = (str: string) => {
    return str
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/(?:^|\s)\S/g, (match) => match.toUpperCase());
  };

  const STATUS_OPTIONS: FilterOption[] = [
    { value: "all", label: "All" },
    ...Object.values(IssueStatus).map((status) => ({
      value: status,
      label: formatLabel(status),
    })),
  ];

  const PRIORITY_OPTIONS: FilterOption[] = [
    { value: "all", label: "All" },
    ...Object.values(IssuePriority).map((priority) => ({
      value: priority,
      label: formatLabel(priority),
    })),
  ];

  const {
    data: issues,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["issues", projectId],
    queryFn: async () => {
      const response = await api.get<any, AxiosResponse<Issue[], any>>(
        `/issues/by-project/${projectId}`
      );
      return response.data;
    },
    enabled: !!projectId,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const table = useReactTable({
    data: issues || [],
    columns,
    initialState: {
      pagination: {
        pageSize: 10,
        pageIndex: 0,
      },
    },
    state: {
      sorting,
      globalFilter,
      columnFilters,
      pagination,
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
  });

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    if (value === "all") {
      setColumnFilters((prev) => prev.filter((f) => f.id !== "status"));
    } else {
      setColumnFilters((prev) => [
        ...prev.filter((f) => f.id !== "status"),
        { id: "status", value },
      ]);
    }
  };

  const handlePriorityChange = (value: string) => {
    setPriorityFilter(value);
    if (value === "all") {
      setColumnFilters((prev) => prev.filter((f) => f.id !== "priority"));
    } else {
      setColumnFilters((prev) => [
        ...prev.filter((f) => f.id !== "priority"),
        { id: "priority", value },
      ]);
    }
  };
  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    <div className="text-destructive">
      Error retrieving the project: {error.message}
    </div>;
  }
  if (issues == undefined) {
    notFound();
  }
  return (
    <div className="max-w-full p-4 space-y-8">
      <div className="flex items-center flex-wrap gap-2">
        <div className="w-60">
          <Label htmlFor="search-issue" className="sr-only">
            Search Issues
          </Label>
          <Input
            name="search-issue"
            id="search-issue"
            placeholder="search issues..."
            value={globalFilter}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            className=" bg-zinc-100 dark:bg-background min-w-28"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="filter-status" className="font-bold">
            Statut:
          </Label>
          <Select
            onValueChange={handleStatusChange}
            name="filter-status"
            value={statusFilter}
          >
            <SelectTrigger className="w-[20ch]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="filter-status" className="font-bold">
            Priorité:
          </Label>
          <Select
            onValueChange={handlePriorityChange}
            name="filter-priority"
            value={priorityFilter}
          >
            <SelectTrigger className="w-[20ch]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_OPTIONS.map((priority) => (
                <SelectItem key={priority.value} value={priority.value}>
                  {priority.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {(statusFilter != "all" || priorityFilter != "all") && (
          <Button
            variant="link"
            onClick={() => {
              setSorting([]);
              setStatusFilter("all");
              setPriorityFilter("all");
              table.resetColumnFilters();
              table.setGlobalFilter("");
              setGlobalFilter("");
            }}
            className="w-fit px-2 font-bold lg:px-3 text-foreground text-xs"
          >
            Réinitialiser
            <RefreshCcw className="ml-0.5 h-2 w-2" />
          </Button>
        )}
      </div>

      <Table className="border">
        <TableCaption className="sr-only">
          A list of issues of the project.
        </TableCaption>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <TanstackPagination table={table} />
    </div>
  );
}
