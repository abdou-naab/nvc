"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useFileDownload } from "@/hooks/use-file-download";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

interface UseFileContentOptions {
  fileId: number;
  url: string;
  enabled: boolean;
}

export const useFileContent = ({
  fileId,
  url,
  enabled,
}: UseFileContentOptions) => {
  const { user } = useAuth();
  const [fileContent, setFileContent] = useState<string>("");

  const query = useQuery({
    queryKey: ["fileContent", fileId],
    queryFn: async () => {
      const response = await api.get(url, {
        responseType: "blob",
        params: {
          creatorMatricule: user?.matricule,
        },
      });
      return response.data;
    },
    enabled,
  });

  const downloadMutation = useFileDownload(url);

  useEffect(() => {
    if (query.data && query.data.type.startsWith("text")) {
      (query.data as Blob).text().then((text: string) => setFileContent(text));
    } else {
      setFileContent("");
    }
  }, [query.data]);

  const handleDownload = (fileName: string) => {
    if (query.data) {
      downloadMutation.mutate({ fileName, blob: query.data });
    }
  };

  return {
    isLoading: query.isLoading || downloadMutation.isPending,
    error: query.error,
    fileContent,
    fileData: query.data,
    handleDownload,
    isTextContent: query.data?.type?.startsWith("text") ?? false,
  };
};
