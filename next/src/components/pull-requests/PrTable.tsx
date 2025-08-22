import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { PrStatus, OnlyPrsForPrTableDTO } from "@/data/types";
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  OnChangeFn,
  PaginationState,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import React, { Dispatch, SetStateAction } from "react";
import { Button } from "../ui/button";
import { scrollIntoElem } from "@/lib/utils";
import TanstackPagination from "../TanstackPagination";

type StatusOption = {
  value: PrStatus | "all";
  label: string;
};
const STATUS_OPTIONS: StatusOption[] = [
  { value: "all", label: "All" },
  ...Object.values(PrStatus).map((status) => ({
    value: status,
    label: status.charAt(0) + status.slice(1).toLowerCase(),
  })),
];

type PrTableProps = {
  data: OnlyPrsForPrTableDTO[];
  projectId?: string | number;
  sorting: {
    setter: OnChangeFn<SortingState>;
    value: SortingState;
  };
  globalFilter: {
    setter: Dispatch<SetStateAction<string>> | ((value: string) => void);
    value: string;
  };
  statusFilter: {
    value: string;
    setter: Dispatch<SetStateAction<string>> | ((value: string) => void);
  };
  memoizedColumns: ColumnDef<OnlyPrsForPrTableDTO>[];
  columnFilters: ColumnFiltersState;
  highlightId?: string | null;
  pagination: PaginationState;
  setPagination: OnChangeFn<PaginationState>;
};

function PrTable({
  data,
  sorting,
  globalFilter,
  statusFilter,
  memoizedColumns,
  columnFilters,
  highlightId,
  pagination,
  setPagination,
}: PrTableProps) {
  const table = useReactTable({
    data: data,
    columns: memoizedColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: sorting.setter,
    onPaginationChange: setPagination,
    state: {
      sorting: sorting.value,
      globalFilter: globalFilter.value,
      columnFilters: columnFilters,
      pagination,
    },
    onGlobalFilterChange: globalFilter.setter,
    filterFns: {
      statusFilter: (row, columnId, filterValue) => {
        if (filterValue === "all") return true;
        return row.getValue(columnId) === filterValue;
      },
    },
  });

  return (
    <div className="max-w-full space-y-8 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search pull requests..."
            value={globalFilter.value ?? ""}
            onChange={(event) => globalFilter.setter(event.target.value)}
            className="max-w-sm"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Status:{" "}
                {
                  STATUS_OPTIONS.find((opt) => opt.value === statusFilter.value)
                    ?.label
                }
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {STATUS_OPTIONS.map(({ value, label }) => (
                <DropdownMenuItem
                  key={value}
                  onClick={() => statusFilter.setter(value)}
                >
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  ref={scrollIntoElem(
                    row.original.id.toString() == highlightId
                  )}
                  className={
                    row.original.id.toString() == highlightId
                      ? "bg-slate-100"
                      : ""
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={memoizedColumns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <TanstackPagination table={table} />
    </div>
  );
}

export default PrTable;
