"use client";

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge, PriorityBadge } from "@/components/ui/badge";
import { Issue } from "@/data/types";
import Link from "next/link";
import { useTabState } from "@/hooks/useTabState";

interface IssuesListProps {
  issues: Issue[];
}

export default function IssuesList({ issues }: IssuesListProps) {
  const { buildTabUrl } = useTabState();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={issue.id} className="hover:bg-gray-50">
            <TableCell>
              <Link
                href={`/issues/${issue.id}`}
                className="text-blue-600 hover:underline"
              >
                {issue.title}
              </Link>
            </TableCell>
            <TableCell>
              <Badge variant="secondary">{issue.status}</Badge>
            </TableCell>
            <TableCell>
              <PriorityBadge priority={issue.priority} />
            </TableCell>
            <TableCell>
              {issue.project ? (
                <Link
                  href={buildTabUrl("issues", `/projects/${issue.project?.id}`)}
                  className="text-blue-600 hover:underline"
                >
                  {issue.project.name}
                </Link>
              ) : (
                "—"
              )}
            </TableCell>

            <TableCell>{new Date(issue.createdAt).toLocaleString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
