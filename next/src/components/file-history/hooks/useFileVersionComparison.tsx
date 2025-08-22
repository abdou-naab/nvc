import api from "@/lib/api";
import { useCallback, useState } from "react";

export function useFileVersionComparison(fileId?: number) {
  const [versionAContent, setVersionAContent] = useState<string | null>(null);
  const [versionBContent, setVersionBContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const compareVersions = useCallback(
    async (v1: number | string, v2: number | string) => {
      if (!fileId) return;
      setIsLoading(true);
      setError(null);
      try {
        const [res1, res2] = await Promise.all([
          api.get(`/file-versions/${v1}/content`),
          api.get(`/file-versions/${v2}/content`),
        ]);
        setVersionAContent(res1.data);
        setVersionBContent(res2.data);
      } catch (err: any) {
        setError(err);
      } finally {
        setIsLoading(false);
      }
    },
    [fileId]
  );

  return {
    compareVersions,
    versionAContent,
    versionBContent,
    isLoading,
    error,
  };
}
