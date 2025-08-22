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
import { useState } from "react";
import { XOctagon } from "lucide-react";
import { AxiosError } from "axios";
import api from "@/lib/api";
import { useTabState } from "@/hooks/useTabState";
import { useAuth } from "@/contexts/AuthContext";

interface DeleteIssueAlertProps extends React.HTMLAttributes<HTMLDivElement> {
  projectId?: string;
  issueId: string;
  showDeleteDialog: boolean;
  setShowDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>;
}

export function DeleteIssueAlert({
  projectId,
  issueId,
  showDeleteDialog,
  setShowDeleteDialog,
}: DeleteIssueAlertProps) {
  const [deleteIssueError, setDeleteIssueError] = useState<string | undefined>(
    ""
  );
  const { user } = useAuth();
  const { redirectToTab } = useTabState();
  const queryClient = useQueryClient();
  const issueMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/issues/${issueId}`, {
        params: { userMatricule: user?.matricule },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["issue-page", issueId.toString()],
        type: "all",
      });
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: ["issues", projectId.toString()],
          type: "all",
        });
        redirectToTab("issues", projectId);
      } else {
        queryClient.invalidateQueries({ queryKey: ["issues"] });
      }

      setShowDeleteDialog(false);
    },
    onError: (error: AxiosError<any>) =>
      setDeleteIssueError(error.response?.data.message),
  });

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    issueMutation.mutate();
  };

  return (
    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <XOctagon className="text-destructive" />
          <AlertDialogTitle>
            Êtes-vous sûr de vouloir supprimer le ticket?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Cette action est irréversible. Cela supprimera définitivement le
            ticket.
          </AlertDialogDescription>
          {deleteIssueError && (
            <AlertMessage variant="destructive" message={deleteIssueError} />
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
