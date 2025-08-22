import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { EditCommentSheet } from "./EditCommentSheet";
import { DeleteCommentAlert } from "./DeleteCommentAlert";
import { Comment } from "@/data/types";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

interface CommentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  issueId: string;
  comment: Comment;
  projectId?: string;
}
export function CommentCard({ issueId, comment }: CommentCardProps) {
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  return (
    <Card className="dark:bg-gray-900">
      <CardContent>
        <div className="flex flex-row items-center justify-between pt-4 text-sm">
          <div className="flex w-full justify-between flex-wrap">
            <p>{comment.user.email}</p>
            <span className="text-muted-foreground mr-2">
              {new Date(comment.createdAt).toLocaleString()}
            </span>
          </div>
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
              <DropdownMenuItem onSelect={() => setShowEditSheet(true)}>
                <Pencil className="mr-2 h-4 w-4" /> Modifier commentaire
              </DropdownMenuItem>

              <DropdownMenuItem
                className="text-destructive"
                onSelect={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Supprimer commentaire
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <EditCommentSheet
            issueId={issueId}
            comment={comment}
            showEditSheet={showEditSheet}
            setShowEditSheet={setShowEditSheet}
          />
          <DeleteCommentAlert
            issueId={issueId}
            comment={comment}
            showDeleteDialog={showDeleteDialog}
            setShowDeleteDialog={setShowDeleteDialog}
          />
        </div>
        <p className="pb-2 pt-4">{comment.text}</p>
      </CardContent>
    </Card>
  );
}
