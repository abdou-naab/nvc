"use client";

import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";
import { PrRequest, PullRequestDTO } from "@/data/types";
import { useTabState } from "@/hooks/useTabState";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RenamePrFormValues } from "./schemas";
import { AxiosError } from "axios";
import { UseFormReturn } from "react-hook-form";
import api from "@/lib/api";

type RenameFileRequest = {
  id: number | string;
  newName: string;
  isDir: boolean;
  projectId: number | string;
} & PrRequest;

export const useRenameMutation = (
  fileId: number | string,
  projectId: number | string,
  form: UseFormReturn<RenamePrFormValues>,
  isDir: boolean,
  onClose?: () => void
) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { redirectToTab } = useTabState();

  return useMutation({
    mutationFn: async ({
      newName,
      prTitle,
      prDescription,
    }: RenamePrFormValues) => {
      const req: RenameFileRequest = {
        id: Math.abs(Number(fileId)),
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
      queryClient.invalidateQueries({ queryKey: ["prs", projectId] });
      redirectToTab("pull-requests", projectId, { featured });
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
};
