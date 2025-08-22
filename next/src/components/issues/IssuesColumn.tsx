import { Badge, PriorityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Issue, IssuePriority, IssuePriorityList, Project } from "@/data/types";
import { upCaseFirstLetterOnly } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import IssueActionsDropdown from "./IssueActionsDropdown";
import Link from "next/link";

export const IssuesColumns = (project: Project): ColumnDef<Issue>[] => {
  return [
    {
      accessorKey: "title",
      header: () => <div>Nom</div>,
      cell: ({ row }) => {
        const title = row.getValue<string>("title");
        return (
          <Link
            href={`/issues/${row.original.id}`}
            className="font-medium hover:text-sky-500"
          >
            {title}
          </Link>
        );
      },
    },

    {
      accessorKey: "status",
      header: ({ column }) => {
        return (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Statut
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const status = row.getValue<string>("status");
        return (
          <div className="text-center">
            <Badge variant="secondary">{status}</Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "priority",
      header: ({ column }) => {
        return (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Priorité
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const priority = row.getValue<string>("priority");
        return (
          <div className="text-center">
            <PriorityBadge priority={priority as any} />
          </div>
        );
      },
      sortingFn: (rowA, rowB, columnId) => {
        const order = IssuePriorityList.map((p) => upCaseFirstLetterOnly(p));
        const priorityA = rowA.getValue(columnId) as IssuePriority;
        const priorityB = rowB.getValue(columnId) as IssuePriority;
        return order.indexOf(priorityA) - order.indexOf(priorityB);
      },
    },
    {
      accessorKey: "Reporter.name",
      header: () => <div className="text-center">Rapporteur</div>,
      cell: ({ row }) => {
        return (
          <div className="mx-auto w-fit">
            <p>{row.original.reporter.username}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "Assignee.name",
      header: () => <div className="text-center">Attributaire</div>,
      cell: ({ row }) => {
        const assignee = row.original.assignee;
        if (!assignee) {
          return <div className="mx-auto w-fit">Non attribué</div>;
        }
        return (
          <div className="mx-auto w-fit">
            <p>{assignee.username}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        return (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Créé le
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        );
      },
      sortingFn: "datetime",
      cell: ({ row }) => {
        const createdTime: string = row.getValue("createdAt");
        const formatted = new Date(createdTime).toLocaleDateString();
        return <div className="text-center">{formatted}</div>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const issue = row.original;
        return <IssueActionsDropdown issue={issue} project={project} />;
      },
    },
  ];
};
