import React, { useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { NodeApi } from "react-arborist";
import { PrRequest, PullRequestDTO, ReactArboristNode } from "@/data/types";
import { AlertTriangle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { useTabState } from "@/hooks/useTabState";
import { useAuth } from "@/contexts/AuthContext";
import { UseFormReturn } from "react-hook-form";
import { Form } from "../../ui/form";
import { PrFormFields } from "../PrFormFields";
import { DialogProps } from "@radix-ui/react-dialog";
import { DeletePrFormValues } from "./schemas";

interface DeletePrDialogProps {
  node: NodeApi<ReactArboristNode>;
  onClose?: () => void;
  projectId: string | number;
  dialogProps: DialogProps;
  form: UseFormReturn<DeletePrFormValues>;
}

type DeleteFileRequest = {
  id?: number | string;
  isDir: boolean;
} & PrRequest;

const DeletePrDialog: React.FC<DeletePrDialogProps> = ({
  node,
  onClose,
  projectId,
  dialogProps,
  form,
}) => {
  const isDir = node.data.isDirectory;
  const { redirectToTab } = useTabState();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async ({
      prTitle,
      prDescription,
    }: Omit<DeleteFileRequest, "isDir" | "projectId" | "creatorMatricule">) => {
      const id = Math.abs(parseInt(String(node.data.id)));
      const creatorMatricule = user?.matricule || "";
      const params: DeleteFileRequest = {
        isDir,
        creatorMatricule,
        projectId,
        prTitle,
        prDescription,
      };

      const response = await api.delete(`/files/${id}`, { params });
      return response.data;
    },

    onSuccess: (data: PullRequestDTO) => {
      queryClient.invalidateQueries({
        queryKey: ["prs", projectId.toString()],
      });

      redirectToTab("pull-requests", projectId, {
        featured: data.id.toString(),
      });
      if (onClose) onClose();
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast.error(
        `Failed to delete ${isDir ? "directory" : "file"}. Please try again.`
      );
    },
  });

  const handleDelete = useCallback(
    async (values: DeletePrFormValues) => {
      deleteMutation.mutate({
        prTitle: values.prTitle,
        prDescription: values.prDescription,
      });
    },
    [deleteMutation]
  );

  return (
    <Dialog {...dialogProps}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete {isDir ? "Directory" : "File"}
          </DialogTitle>
          <DialogDescription className="pt-3">
            {isDir ? (
              <>
                Are you sure you want to delete{" "}
                <strong>{node.data.name}</strong> and all its contents? This
                action cannot be undone.
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <strong>{node.data.name}</strong>? This action cannot be undone.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            onSubmit={form.handleSubmit(handleDelete)}
            className="space-y-6"
          >
            <PrFormFields form={form} />

            <DialogFooter>
              <Button variant="destructive" disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? "Commiting..." : "Commit"}
              </Button>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default DeletePrDialog;
