"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "../ui/button";
import {
  ArrowUpDown,
  ChartNoAxesGantt,
  Clock,
  GitMerge,
  MoreHorizontal,
  X,
} from "lucide-react";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Checkbox } from "../ui/checkbox";
import { SimpleTooltip } from "../SimpleTooltip";
import { FileVersionDTO, PullRequestDTO } from "@/data/types";
import { useDialog } from "@/hooks/use-dialog";
import ViewVersionDialog from "./ViewVersionDialog";
import FileContentDialog from "../project/dialogs/FileContentDialog";

export const file_versions_columns = (
  pullRequest: PullRequestDTO | undefined | null
): ColumnDef<FileVersionDTO>[] => {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <div className="w-fit">
          {table.getIsSomePageRowsSelected() ? (
            <SimpleTooltip content="Clear selection">
              <Button
                onClick={() => table.setRowSelection(() => ({}))}
                variant={"destructive"}
                className="p-0.5 h-fit w-fit"
              >
                {<X className="h-0.5 w-0.5" />}
              </Button>
            </SimpleTooltip>
          ) : (
            <div
              aria-label="Select Versions"
              role="button"
              className="p-2.5 h-2 max-w-2 w-2 invisible"
            >
              Select Versions
            </div>
          )}
        </div>
      ),

      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={`Select version ${row.original.versionNumber}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: () => <div className="ml-3">Id</div>,
      cell: ({ row }) => {
        return (
          <Badge variant={"outline"}>
            <>{row.getValue("id")}</>
          </Badge>
        );
      },
    },
    {
      accessorKey: "versionNumber",
      header: () => <div className="ml-3">Version n°</div>,
      cell: ({ row }) => {
        return (
          <Badge variant={"outline"}>
            <>{row.original.versionNumber}</>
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
        return row.original.creator.email;
      },
    },

    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        return (
          <div>
            <Button
              variant={"ghost"}
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Created at
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const createdAt = new Date(row.getValue("createdAt")).toLocaleString();
        return (
          <div className="flex items-center gap-2 text-sm text-muted-foreground ml-4">
            <Clock className="h-2.5 w-2.5" />
            <div>{createdAt}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "",
      header: " ",
      cell: ({ row }) => {
        return (
          <div className="flex ml-3 flex-col gap-1.5 w-max">
            {row.original.isDelta && (
              <Badge
                variant={"outline"}
                className="bg-purple-400/40 hover:bg-purple-400/55 justify-center border-purple-400"
              >
                delta
              </Badge>
            )}
            {row.original.isDeleted && (
              <Badge
                variant={"outline"}
                className="bg-red-400/40 hover:bg-red-400/55 justify-center border-red-400"
              >
                deleted
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const prContentDialog = useDialog();
        const contentDialog = useDialog();
        const version = row.original;

        return (
          <>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button variant={"ghost"} className="h-8 w-8 p-0">
                  <span className="sr-only">Open version menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {pullRequest && (
                  <DropdownMenuItem {...prContentDialog.triggerProps}>
                    <ChartNoAxesGantt className="h-4 w-4 mr-2" />
                    View
                  </DropdownMenuItem>
                )}
                {!pullRequest && (
                  <DropdownMenuItem {...contentDialog.triggerProps}>
                    <ChartNoAxesGantt className="h-4 w-4 mr-2" />
                    View
                  </DropdownMenuItem>
                )}
                {pullRequest && <DropdownMenuSeparator />}
                {pullRequest && (
                  <DropdownMenuItem>
                    <GitMerge className="h-4 w-4 mr-2" />
                    Revert to this version
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {pullRequest && (
              <ViewVersionDialog
                dialogProps={prContentDialog.dialogProps}
                version={version}
                pullRequest={pullRequest}
              />
            )}
            {!pullRequest && (
              <FileContentDialog
                key={`content-${version.id}`}
                dialogProps={contentDialog.dialogProps}
                fileId={version.fileId}
                fileName={version.hash}
                url={`/files/${version.fileId}/content`}
              />
            )}
          </>
        );
      },
    },
  ];
};
