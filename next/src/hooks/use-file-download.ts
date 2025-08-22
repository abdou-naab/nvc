import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface DownloadParams {
  fileName: string;
  blob?: Blob;
}

export const useFileDownload = (url: string) => {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({ fileName, blob }: DownloadParams) => {
      if (!blob) {
        const response = await api.get(url, {
          responseType: "blob",
          params: {
            creatorMatricule: user?.matricule,
          },
        });
        blob = response.data;
      }
      const downloadUrl = window.URL.createObjectURL(blob as Blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
};
