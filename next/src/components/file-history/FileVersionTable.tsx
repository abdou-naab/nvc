"use client";

import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import { GitCompare, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  OnChangeFn,
  RowSelectionState,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { file_versions_columns } from "./columns";
import { useQuery } from "@tanstack/react-query";
import { FileDTO, FileVersionDTO, PullRequestDTO } from "@/data/types";
import api from "@/lib/api";
import Loading from "../Loading";
import { SimpleTooltip } from "../SimpleTooltip";
import { useFileVersionComparison } from "./hooks/useFileVersionComparison";
import { AxiosResponse } from "axios";
import TanstackPagination from "../TanstackPagination";
import CompareVersionsDialog from "./CompareVersionsDialog";

export interface FileVersionHistoryProps {
  choosedFile: FileDTO | undefined;
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  globalFilter: {
    setter: Dispatch<SetStateAction<string>> | ((value: string) => void);
    value: string;
  };
  sorting: {
    setter: OnChangeFn<SortingState>;
    value: SortingState;
  };
}

function FvhTable<TData, TValue>({
  columns,
  data,
  globalFilter,
  rowSelection,
  sorting,
  onRowSelectionChange,
}: DataTableProps<TData, TValue> & {
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
}) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  console.log("table data", data);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onRowSelectionChange,
    onSortingChange: sorting.setter,
    onPaginationChange: setPagination,
    state: {
      sorting: sorting.value,
      rowSelection,
      globalFilter: globalFilter.value,
      pagination,
    },
    onGlobalFilterChange: globalFilter.setter,
    enableRowSelection: true,
    enableMultiRowSelection: true,
    getRowId: (row) => (row as FileVersionDTO).id.toString(),
  });

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          table.setRowSelection(() => ({}));
        }
      }}
      className="flex flex-col gap-6"
    >
      <Table className="rounded-md border">
        <TableCaption className="sr-only">
          A list of issues of file versions.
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

function FileVersionsTable({ choosedFile }: FileVersionHistoryProps) {
  const [selectedVersions, setSelectedVersions] = useState<number[]>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  type FileVersionsTableDataResponse = {
    pr: PullRequestDTO | null;
    versions: FileVersionDTO[];
  };

  const handleGlobalFilterChange = useCallback((value: string) => {
    setGlobalFilter(value);
  }, []);

  const { data, isLoading, error } = useQuery({
    queryKey: ["versions-table-data", choosedFile?.id],
    queryFn: async () => {
      const response = await api.get<
        any,
        AxiosResponse<FileVersionsTableDataResponse, any>
      >(`/files/${choosedFile?.id}/versions-table-data`);
      console.log(response.data);
      return response.data;
    },
    enabled: !!choosedFile,
  });

  const versions = data?.versions;
  const pullRequest = data?.pr ? data.pr : undefined;

  const versionA = versions?.find((v) => v.id === selectedVersions[0]);
  const versionB = versions?.find((v) => v.id === selectedVersions[1]);

  const handleRowSelectionChange = (
    updater: (prev: RowSelectionState) => RowSelectionState
  ) => {
    setRowSelection((prev) => {
      const newSel = updater(prev);

      const selectionSequence = [
        ...Object.keys(prev).filter((id) => newSel[id]),
        ...Object.keys(newSel).filter((id) => !prev[id]),
      ].filter((v, i, a) => a.indexOf(v) === i);

      const lastTwo = selectionSequence.slice(-2);
      setSelectedVersions(lastTwo.map((id) => Number(id)));
      const trimmed: RowSelectionState = {};
      lastTwo.forEach((id) => {
        trimmed[id] = true;
      });
      return trimmed;
    });
  };

  const {
    compareVersions,
    versionAContent,
    versionBContent,
    isLoading: isDiffLoading,
    error: diffError,
  } = useFileVersionComparison(choosedFile?.id);

  const handleCompare = async () => {
    if (selectedVersions.length === 2) {
      await compareVersions(selectedVersions[0], selectedVersions[1]);
      setShowDiffModal(true);
    }
  };
  const handleSortingChange = useCallback(
    (updaterOrValue: SortingState | ((old: SortingState) => SortingState)) => {
      setSorting(updaterOrValue);
    },
    []
  );

  if (!choosedFile) return null;
  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    return (
      <div className="text-destructive">
        Error retrieving the project: {error.message}
      </div>
    );
  }

  return (
    <div className="container flex-1">
      <div className="flex flex-wrap gap-2 justify-between w-full md:w-auto">
        <div className="relative w-full md:w-auto flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search version"
            className="pl-9 w-full"
            value={globalFilter ?? ""}
            onChange={(e) => handleGlobalFilterChange(e.target.value)}
          />
        </div>
        {selectedVersions.length === 2 && (
          <SimpleTooltip content="Compare selected versions">
            <Button onClick={handleCompare} variant={"outline"} size="sm">
              <GitCompare className="h-4 w-4 mr-2" />
              Compare
            </Button>
          </SimpleTooltip>
        )}
      </div>
      <div className="py-10">
        <FvhTable
          columns={file_versions_columns(pullRequest) || []}
          data={versions || []}
          globalFilter={{
            setter: handleGlobalFilterChange,
            value: globalFilter,
          }}
          rowSelection={rowSelection}
          onRowSelectionChange={
            handleRowSelectionChange as OnChangeFn<RowSelectionState>
          }
          sorting={{ setter: handleSortingChange, value: sorting }}
        />
      </div>

      <CompareVersionsDialog
        setShowDiffModal={setShowDiffModal}
        showDiffModal={showDiffModal}
        versionAContent={versionAContent}
        versionBContent={versionBContent}
        versionA={versionA}
        versionB={versionB}
        isDiffLoading={isDiffLoading}
        diffError={diffError}
      />
    </div>
  );
}

export default FileVersionsTable;

/*
      <Dialog open={showDiffModal} onOpenChange={setShowDiffModal}>
        <DialogContent className="flex flex-col min-w-[60vw] max-w-[85vw]  h-[91vh] max-h-[95vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitCompare className="h-5 w-5" />
              Compare Versions
            </DialogTitle>
            <DialogDescription>
              {selectedVersions.length === 2 && (
                <>
                  Comparing changes between{" "}
                  <span className="font-medium">
                    v{versions?.find((v) => v.id === selectedVersions[0])?.hash}
                  </span>{" "}
                  and{" "}
                  <span className="font-medium">
                    v{versions?.find((v) => v.id === selectedVersions[1])?.hash}
                  </span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 h-full overflow-hidden border rounded-md">
            {isDiffLoading ? (
              <Loading />
            ) : diffError ? (
              <div className="text-destructive p-4">
                Failed to fetch version content
              </div>
            ) : (
              <DiffViewer
                v1={versionAContent || ""}
                v2={versionBContent || ""}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
*/
