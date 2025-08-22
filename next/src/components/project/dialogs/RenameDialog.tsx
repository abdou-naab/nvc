"use client";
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
import { Input } from "../../ui/input";
import { NodeApi } from "react-arborist";
import { PrRequest, PullRequestDTO, ReactArboristNode } from "@/data/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { separateNameFromExtension } from "@/lib/utils";
import { UseFormReturn } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../../ui/form";
import api from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { AxiosError } from "axios";
import { useTabState } from "@/hooks/useTabState";
import { PrFormFields } from "../PrFormFields";
import { DialogProps } from "@radix-ui/react-dialog";
import { RenamePrFormValues } from "./schemas";

interface RenameDialogContentProps {
  node: NodeApi<ReactArboristNode>;
  onClose?: () => void;
  title?: string;
  description?: string;
  projectId: number | string;
  dialogProps: DialogProps;
  form: UseFormReturn<RenamePrFormValues>;
}
type RenameFileRequest = {
  id: number | string;
  newName: string;
  isDir: boolean;
  projectId: number | string;
} & PrRequest;

const RenamePrDialog: React.FC<RenameDialogContentProps> = ({
  node,
  onClose,
  title = "Rename",
  description = "a pull request will be created to rename this",
  projectId,
  dialogProps,
  form,
}) => {
  const fileName = node.data.name;
  const isDir = node.data.isDirectory;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { redirectToTab } = useTabState();
  const { name: _, ext: extension } = separateNameFromExtension(fileName);

  const renameMutation = useMutation({
    mutationFn: async ({
      newName,
      prTitle,
      prDescription,
    }: RenamePrFormValues) => {
      const req: RenameFileRequest = {
        id: Math.abs(Number(node.data.id)),
        isDir,
        newName,
        projectId,
        prTitle,
        prDescription,
        creatorMatricule: user?.matricule || "",
      };
      const response = await api.put("/files/rename", req);
      return response.data;
    },
    onSuccess: (data: PullRequestDTO) => {
      const featured = data.id.toString();
      queryClient.invalidateQueries({
        queryKey: ["prs", projectId.toString()],
      });
      redirectToTab("pull-requests", projectId, { featured });
      if (onClose) onClose();
    },

    onError: (error: AxiosError<{ code: string; message: string }>) => {
      const errorMessage = error.response?.data?.message;
      form.setError(
        "root",
        { type: "500", message: errorMessage },
        { shouldFocus: true }
      );
      toast.error(error.message);
    },
  });

  const handleSubmit = useCallback(
    async (values: RenamePrFormValues) => {
      const newName = values.newName.trim();
      const newFinalName = extension ? `${newName}.${extension}` : newName;
      renameMutation.mutate({
        newName: newFinalName,
        prTitle: values.prTitle,
        prDescription: values.prDescription,
      });
    },
    [renameMutation]
  );
  return (
    <Dialog {...dialogProps}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description + (isDir ? " directory" : " file")}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="newName"
              render={({ field }) => (
                <FormItem className="relative">
                  <FormControl>
                    <div className="relative">
                      <Input
                        onPointerDown={(e) => e.stopPropagation()}
                        {...field}
                        autoFocus
                        maxLength={50}
                        className="w-full pr-16"
                        onKeyDown={(e) => {
                          if (e.key === "Escape" && onClose) {
                            onClose();
                          }
                        }}
                      />
                      {extension && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground select-none">
                          .{extension}
                        </span>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <PrFormFields form={form} />
            <DialogFooter>
              <Button type="submit" disabled={renameMutation.isPending}>
                {renameMutation.isPending ? "Commiting..." : "Commit"}
              </Button>
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default RenamePrDialog;
