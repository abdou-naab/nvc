"use client";

import { useEffect, useState } from "react";
import FileVersionsTable from "./FileVersionTable";
import { useQuery } from "@tanstack/react-query";
import { FileDTO } from "@/data/types";
import api from "@/lib/api";
import Loading from "../Loading";
import FilesSearchCombobox from "./FilesSearchCombobox";

type Props = {
  projectId: number | string;
};
function FileHistoryExplorer({ projectId }: Props) {
  const [choosedFile, setChoosedFile] = useState<FileDTO | undefined>();

  const {
    data: files,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["get-project-files", projectId],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}/files/all`);
      return response.data as FileDTO[];
    },
  });

  useEffect(() => {
    const choosedId = sessionStorage.getItem(
      "file_choosed_for_file_history_combo_box"
    );
    if (!choosedId) return;
    if (files && files.length > 0) {
      setChoosedFile(files.find((f) => f.id == Number(choosedId)));
    }
  }, [files]);

  if (isLoading) {
    return <Loading />;
  }
  if (error) {
    return (
      <div className="text-destructive">
        Error retrieving the project: {error.message}
      </div>
    );
  }

  return (
    <div className="max-w-full p-4 space-y-8">
      <div className="flex flex-col gap-4">
        <FilesSearchCombobox
          files={files || []}
          choosed={choosedFile}
          setChoosed={setChoosedFile}
        />
        <FileVersionsTable choosedFile={choosedFile} />
      </div>
    </div>
  );
}

export default FileHistoryExplorer;
