import React from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { useTabState } from "@/hooks/useTabState";
import { useAuth } from "@/contexts/AuthContext";
import { ReactArboristNode } from "@/data/types";
import FileUploadPrDialog from "./rc/FileUploadPrDialog";
import { NodeApi } from "react-arborist";
import { UseFormReturn } from "react-hook-form";
import { UpdateFileFormValues } from "./schemas";

interface CreateChildFileDialogProps {
  projectId: string | number;
  parentNode: NodeApi<ReactArboristNode>;
  onClose?: () => void;
  dialogProps: any;
  form: UseFormReturn<UpdateFileFormValues>;
  parentId: string | number;
  parentName: string;
}

const CreateChildFileDialog: React.FC<CreateChildFileDialogProps> = ({
  projectId,
  parentId,
  parentName,
  onClose,
  dialogProps,
  form,
}) => {
  const { user } = useAuth();
  const creatorMatricule = user?.matricule || "";
  const { redirectToTab } = useTabState();

  const defaultPRTitle = `Creating a new file under '${parentName}'`;

  const createChildFileMutation = useMutation({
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
      formData.append("parentId", String(parentId));
      formData.append("creatorMatricule", creatorMatricule);
      formData.append("projectId", String(projectId));
      formData.append("prTitle", prTitle);
      formData.append("prDescription", prDescription || "");
      const response = await api.post(
        `/directories/${parentId}/add-file`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return response.data;
    },
    onSuccess: (data) => {
      redirectToTab("pull-requests", projectId, {
        featured: data.id.toString(),
      });
      if (onClose) onClose();
    },
    onError: (error) => {
      console.error(error);
    },
  });

  const handleSubmit = (
    file: FileList,
    prTitle: string,
    prDescription: string
  ) => {
    createChildFileMutation.mutate({ file, prTitle, prDescription });
  };

  return (
    <FileUploadPrDialog
      isPending={createChildFileMutation.isPending}
      title={defaultPRTitle}
      description="Upload a new file to add"
      isDirectory={false}
      onSubmit={handleSubmit}
      onClose={onClose}
      dialogProps={dialogProps}
      form={form}
    />
  );
};

export default CreateChildFileDialog;
