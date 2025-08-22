import React from "react";
import {
  useMutation,
  QueryClient,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/lib/api";
import { useTabState } from "@/hooks/useTabState";
import { useAuth } from "@/contexts/AuthContext";
import { ReactArboristNode } from "@/data/types";
import FileUploadPrDialog from "./rc/FileUploadPrDialog";
import { NodeApi } from "react-arborist";
import { UseFormReturn } from "react-hook-form";
import { UpdateFileFormValues } from "./schemas";
import { AxiosError } from "axios";
import { toast } from "sonner";

interface UpdateFileDialogProps {
  projectId: string | number;
  node: NodeApi<ReactArboristNode>;
  onClose?: () => void;
  dialogProps: any;
  form: UseFormReturn<UpdateFileFormValues>;
}

const UpdateFileDialog: React.FC<UpdateFileDialogProps> = ({
  projectId,
  node,
  onClose,
  dialogProps,
  form,
}) => {
  const { user } = useAuth();
  const creatorMatricule = user?.matricule || "";
  const { redirectToTab } = useTabState();
  const queryClient = useQueryClient();
  const isDirectory = node.data.isDirectory;
  const defaultPRTitle = isDirectory
    ? `Updating directory '${node.data.name}'`
    : `Updating file '${node.data.name}'`;

  const updateFileMutation = useMutation({
    mutationFn: async ({
      file,
      prTitle,
      prDescription,
    }: {
      file: FileList;
      prTitle: string;
      prDescription: string;
    }) => {
      const formData = new FormData();
      formData.append("file", file[0]);
      formData.append(
        "fileNode",
        JSON.stringify({
          ...node.data,
          id: String(Math.abs(Number(node.data.id))),
        })
      );
      formData.append("creatorMatricule", creatorMatricule);
      formData.append("projectId", String(projectId));
      formData.append("prTitle", prTitle);
      formData.append("prDescription", prDescription || "");
      const response = await api.put("/files/update-single", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["prs"],
        type: "all",
      });
      queryClient.invalidateQueries({
        queryKey: ["prs", projectId.toString()],
        type: "all",
      });
      redirectToTab("pull-requests", projectId, {
        featured: data.id.toString(),
      });
      if (onClose) onClose();
    },
    onError: (error: AxiosError<{ code: string; message: string }>) => {
      const errorMessage = error.response?.data?.message;
      form.setError(
        "prTitle",
        { type: "500", message: errorMessage },
        { shouldFocus: true }
      );
      toast.error(error.message);
    },
  });

  const handleSubmit = (
    file: FileList,
    prTitle: string,
    prDescription: string
  ) => {
    updateFileMutation.mutate({ file, prTitle, prDescription });
  };

  return (
    <FileUploadPrDialog
      title={defaultPRTitle}
      description="Upload a new version of this file"
      isDirectory={isDirectory}
      onSubmit={handleSubmit}
      onClose={onClose}
      dialogProps={dialogProps}
      form={form}
      isPending={updateFileMutation.isPending}
    />
  );
};

export default UpdateFileDialog;
