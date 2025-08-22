"use client";

import Loading from "@/components/Loading";
import { CommentCard } from "@/components/comments/CommentCard";
import { CommentSheet } from "@/components/comments/CommentSheet";
import { AssignIssueSheet } from "@/components/issues/AssignIssueSheet";
import { DeleteIssueAlert } from "@/components/issues/DeleteIssueAlert";
import { EditIssueSheet } from "@/components/issues/EditIssueSheet";
import { Badge, PriorityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Comment, Issue, Project } from "@/data/types";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { Contact2, Pencil, Trash2 } from "lucide-react";
import { notFound, useParams } from "next/navigation";
import { useState } from "react";

export default function IssuePage() {
  const { id } = useParams();
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showAssignSheet, setShowAssignSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  type ResponseType = { issue: Issue; project?: Project; comments: Comment[] };

  const { data, error, isLoading } = useQuery({
    queryKey: ["issue-page", id!.toString()],
    queryFn: async () => {
      const response: AxiosResponse = await api.get<ResponseType>(
        `/issues/issue-page/${id}`
      );
      return response.data as ResponseType;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    <div className="text-destructive">
      Error retrieving the project: {error.message}
    </div>;
  }
  if (!data) {
    notFound();
  }

  const { issue, project, comments } = data;

  return (
    <div className="w-full p-8 lg:grid lg:grid-cols-12 lg:gap-8 lg:p-0">
      <div className="h-fit rounded-lg border bg-white p-6 dark:bg-gray-900 lg:col-span-6 lg:my-8 lg:ml-8">
        <div className="relative">
          <div className="space-y-2">
            <div className="relative space-x-2">
              <Badge variant={"secondary"}>{issue.status}</Badge>
              <PriorityBadge priority={issue.priority} />
            </div>
            <h2 className="text-3xl font-bold leading-relaxed tracking-tight">
              {issue.title}
            </h2>
            <p className="mt-2 dark:text-secondary-foreground">
              {issue.description}
            </p>

            <div className="pt-5 text-sm">
              <p className="text-muted-foreground">
                Created at: {new Date(issue.createdAt).toLocaleString()}
              </p>
              <div className="flex gap-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  Reporter: {issue.reporter.email}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  Assignee:{" "}
                  {issue.assignee ? (
                    <span>{issue.assignee.email}</span>
                  ) : (
                    <span>Unassigned</span>
                  )}
                </div>
              </div>
              <div className="flex  gap-2 pt-6">
                <Button
                  variant="default"
                  onClick={() => setShowEditSheet(true)}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
                <Button
                  variant="secondary"
                  className="border bg-white dark:bg-secondary"
                  onClick={() => setShowAssignSheet(true)}
                >
                  <Contact2 className="mr-2 h-4 w-4" />
                  {issue.assignee ? "Re-attribuer" : "Attribuer"}
                </Button>

                <Button
                  variant="outline-desctructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer
                </Button>

                <EditIssueSheet
                  issue={issue}
                  showEditSheet={showEditSheet}
                  setShowEditSheet={setShowEditSheet}
                />
                <AssignIssueSheet
                  projectId={project?.id.toString()}
                  issue={issue}
                  showAssignSheet={showAssignSheet}
                  setShowAssignSheet={setShowAssignSheet}
                  members={project?.members}
                />
                <DeleteIssueAlert
                  projectId={project?.id.toString()}
                  issueId={issue.id.toString()}
                  showDeleteDialog={showDeleteDialog}
                  setShowDeleteDialog={setShowDeleteDialog}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-6 lg:col-span-6 lg:flex lg:h-screen lg:flex-col lg:py-8 lg:pr-8">
        <div className="mb-3 flex flex-grow-0 items-center justify-between">
          <h3 className="text-xl font-bold tracking-tight">Comments</h3>
          <ScrollArea className="space-x-2">
            <CommentSheet issueId={issue.id.toString()} />
          </ScrollArea>
        </div>
        {comments && (
          <ScrollArea>
            <div className="flex-1 space-y-5">
              {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  There are no comments yet.
                </p>
              ) : (
                comments.map((comment) => (
                  <CommentCard
                    key={comment.id}
                    comment={comment}
                    issueId={issue.id.toString()}
                    projectId={project?.id.toString()}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}
