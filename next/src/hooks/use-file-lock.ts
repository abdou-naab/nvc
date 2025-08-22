import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export const useFileLock = (projectId: string | number) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const lockMutation = useMutation({
    mutationFn: async (fileId: number) => {
      const response = await api.put(`/files/${fileId}/lock-file`, null, {
        params: { creatorMatricule: user?.matricule },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["directoryTree", projectId] });
      toast.success("File locked successfully");
    },
    onError: () => toast.error("Failed to lock file"),
  });

  const unlockMutation = useMutation({
    mutationFn: async (fileId: number) => {
      const response = await api.put(`/files/${fileId}/unlock-file`, null, {
        params: { creatorMatricule: user?.matricule },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["directoryTree", projectId] });
      toast.success("File unlocked successfully");
    },
    onError: () => toast.error("Failed to unlock file"),
  });

  return { lockMutation, unlockMutation };
};
