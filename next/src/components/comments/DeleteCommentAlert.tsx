import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertMessage } from "../AlertMessage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Comment } from "@/data/types";
import { useState } from "react";
import { XOctagon } from "lucide-react";
import { AxiosError } from "axios";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface DeleteCommentAlertProps extends React.HTMLAttributes<HTMLDivElement> {
  issueId: string;
  comment: Comment;
  showDeleteDialog: boolean;
  setShowDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>;
}

export function DeleteCommentAlert({
  issueId,
  comment,
  showDeleteDialog,
  setShowDeleteDialog,
}: DeleteCommentAlertProps) {
  const [deleteCommentError, setDeleteCommentError] = useState<
    string | undefined
  >("");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const commentMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/comments/${comment.id}`, {
        params: {
          commentatorId: user?.matricule,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [, issueId],
      });
      setShowDeleteDialog(false);
    },
    onError: (error: AxiosError<any>) =>
      setDeleteCommentError(error.response?.data.message),
  });

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    commentMutation.mutate();
  };

  return (
    <AlertDialog
      open={showDeleteDialog}
      onOpenChange={(open) => {
        setShowDeleteDialog(open);
        setDeleteCommentError("");
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <XOctagon className="text-destructive" />
          <AlertDialogTitle>
            Êtes-vous sûr de vouloir supprimer le commentaire?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Cette action est irréversible. Cela supprimera définitivement le
            commentaire.
          </AlertDialogDescription>
          {deleteCommentError && (
            <AlertMessage variant="destructive" message={deleteCommentError} />
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
