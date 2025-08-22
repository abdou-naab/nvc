import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Contact2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { AssignIssueSheet } from "./AssignIssueSheet";
import { EditIssueSheet } from "./EditIssueSheet";
import { DeleteIssueAlert } from "./DeleteIssueAlert";
import { useState } from "react";
import { Button } from "../ui/button";
import { Issue, Project } from "@/data/types";

export default function IssueActionsDropdown({
  issue,
  project,
}: {
  issue: Issue;
  project: Project;
}) {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showAssignSheet, setShowAssignSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => setShowEditSheet(true)}>
          <Pencil className="mr-2 h-4 w-4" />
          Modifier le ticket
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => setShowAssignSheet(true)}>
          <Contact2 className="mr-2 h-4 w-4" />
          {issue.assignee
            ? "Attribuer un utilisateur à nouveau"
            : "Attribuer un utilisateur"}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setShowDeleteDialog(true)}
          className="text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Supprimer le ticket
        </DropdownMenuItem>
      </DropdownMenuContent>

      <EditIssueSheet
        projectId={project.id.toString()}
        issue={issue}
        showEditSheet={showEditSheet}
        setShowEditSheet={setShowEditSheet}
      />
      <AssignIssueSheet
        projectId={project.id.toString()}
        members={project.members}
        issue={issue}
        showAssignSheet={showAssignSheet}
        setShowAssignSheet={setShowAssignSheet}
      />

      <DeleteIssueAlert
        projectId={project.id.toString()}
        issueId={issue.id.toString()}
        showDeleteDialog={showDeleteDialog}
        setShowDeleteDialog={setShowDeleteDialog}
      />
    </DropdownMenu>
  );
}
