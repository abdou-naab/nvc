import React from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { useTabState } from "@/hooks/useTabState";
import { useAuth } from "@/contexts/AuthContext";
import FileUploadPrDialog from "./rc/FileUploadPrDialog";
import { UseFormReturn } from "react-hook-form";
import { UpdateFileFormValues } from "./schemas";

interface CreateChildDirectoryDialogProps {
  projectId: string | number;
  parentId: string | number;
  parentName: string;
  onClose?: () => void;
  dialogProps: any;
  form: UseFormReturn<UpdateFileFormValues>;
}
const CreateChildDirectoryDialog: React.FC<CreateChildDirectoryDialogProps> = ({
  projectId,
  onClose,
  parentId,
  parentName,
  dialogProps,
  form,
}) => {
  const { user } = useAuth();
  const creatorMatricule = user?.matricule || "";
  const { redirectToTab } = useTabState();

  const defaultPRTitle = `Creating a new sub-directory under '${parentName}'`;

  const createChildDirectoryMutation = useMutation({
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
        `/directories/${parentId}/add-directory`,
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
    createChildDirectoryMutation.mutate({ file, prTitle, prDescription });
  };

  return (
    <FileUploadPrDialog
      title={defaultPRTitle}
      isPending={createChildDirectoryMutation.isPending}
      description="Upload a ZIP file containing the new directory contents"
      isDirectory={true}
      onSubmit={handleSubmit}
      onClose={onClose}
      dialogProps={dialogProps}
      form={form}
    />
  );
};

export default CreateChildDirectoryDialog;
