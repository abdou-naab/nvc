import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface ProjectDownloadParams {
  projectId: string | number;
  projectName?: string;
}

export const useProjectDownload = () => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ projectId, projectName }: ProjectDownloadParams) => {
      const response = await api.get(`/projects/${projectId}/export`, {
        responseType: "blob",
        params: {
          creatorMatricule: user?.matricule,
        },
      });

      const blob = response.data;
      const downloadUrl = window.URL.createObjectURL(blob as Blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `${projectName || `project-${projectId}`}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
};
